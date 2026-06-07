"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuditLog } from "@/lib/audits";
import {
  canManageOfficialContent,
  canOverrideContent,
  type Role,
} from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

const announcementSchema = z.object({
  title: z.string().min(1, "Informe um título."),
  slug: z.string().min(1, "Slug inválido."),
  content: z.string().min(1, "Conteúdo obrigatório."),
  pinned: z.boolean(),
  status: z.enum(["rascunho", "publicado", "arquivado"]),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

async function generateUniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  baseSlug: string,
  ignoreId?: string
) {
  let slug = baseSlug || "comunicado";
  let counter = 2;

  while (true) {
    let query = supabase.from("announcements").select("id").eq("slug", slug);

    if (ignoreId) query = query.neq("id", ignoreId);

    const { data } = await query.maybeSingle();

    if (!data) return slug;

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

async function getCurrentUserAndProfile() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (error || !profile || profile.status !== "ativo") {
    redirect("/login");
  }

  return {
    supabase,
    user,
    profile: {
      ...profile,
      role: profile.role as Role,
    },
  };
}

function canDeleteOfficial(role?: Role) {
  return [
    "estado_maior",
    "alto_comando",
    "governo_federal",
    "administrador",
  ].includes(role ?? "");
}

export async function createAnnouncement(formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageOfficialContent(profile.role)) {
    throw new Error("Você não tem permissão para criar comunicados.");
  }

  const rawTitle = String(formData.get("title") || "");
  const finalSlug = await generateUniqueSlug(supabase, slugify(rawTitle));

  const parsed = announcementSchema.safeParse({
    title: rawTitle,
    slug: finalSlug,
    content: String(formData.get("content") || "").trim(),
    pinned: formData.has("pinned"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { data: createdAnnouncement, error } = await supabase
    .from("announcements")
    .insert({
      ...parsed.data,
      author_id: user.id,
      published_at:
        parsed.data.status === "publicado" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  await createAuditLog({
    userId: user.id,
    action: "create",
    entityType: "announcement",
    entityId: createdAnnouncement.id,
    entityTitle: parsed.data.title,
    metadata: {
      status: parsed.data.status,
      pinned: parsed.data.pinned,
    },
  });

  revalidatePath("/dashboard/comunicados");
  revalidatePath("/comunicados");

  redirect("/dashboard/comunicados");
}

export async function updateAnnouncement(id: string, formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageOfficialContent(profile.role)) {
    throw new Error("Você não tem permissão para editar comunicados.");
  }

  const { data: current, error: currentError } = await supabase
    .from("announcements")
    .select("author_id, title, slug, published_at, status, pinned")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Comunicado não encontrado.");
  }

  const isOwner = current.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode editar comunicados criados por você.");
  }

  const rawTitle = String(formData.get("title") || "");
  const baseSlug = slugify(rawTitle);

  const finalSlug =
    baseSlug === current.slug
      ? current.slug
      : await generateUniqueSlug(supabase, baseSlug, id);

  const status = String(formData.get("status"));
  const shouldSetPublishedAt = status === "publicado" && !current.published_at;

  const parsed = announcementSchema.safeParse({
    title: rawTitle,
    slug: finalSlug,
    content: String(formData.get("content") || "").trim(),
    pinned: formData.has("pinned"),
    status,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { error } = await supabase
    .from("announcements")
    .update({
      ...parsed.data,
      published_at: shouldSetPublishedAt
        ? new Date().toISOString()
        : current.published_at,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  await createAuditLog({
    userId: user.id,
    action: "update",
    entityType: "announcement",
    entityId: id,
    entityTitle: parsed.data.title,
    metadata: {
      before: {
        title: current.title,
        status: current.status,
        pinned: current.pinned,
      },
      after: {
        title: parsed.data.title,
        status: parsed.data.status,
        pinned: parsed.data.pinned,
      },
    },
  });

  revalidatePath("/dashboard/comunicados");
  revalidatePath("/comunicados");
  revalidatePath(`/comunicados/${finalSlug}`);

  redirect("/dashboard/comunicados");
}

export async function softDeleteAnnouncement(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canDeleteOfficial(profile.role)) {
    throw new Error("Você não tem permissão para remover comunicados.");
  }

  const { data: current, error: currentError } = await supabase
    .from("announcements")
    .select("title, status")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Comunicado não encontrado.");
  }

  const { error } = await supabase
    .from("announcements")
    .update({
      status: "removido",
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  await createAuditLog({
    userId: user.id,
    action: "delete",
    entityType: "announcement",
    entityId: id,
    entityTitle: current.title,
    metadata: {
      previous_status: current.status,
    },
  });

  revalidatePath("/dashboard/comunicados");
  revalidatePath("/comunicados");
}

export async function restoreAnnouncement(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canOverrideContent(profile.role)) {
    throw new Error("Somente Governo Federal ou Administrador pode restaurar.");
  }

  const { data: current, error: currentError } = await supabase
    .from("announcements")
    .select("title")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Comunicado não encontrado.");
  }

  const { error } = await supabase
    .from("announcements")
    .update({
      status: "rascunho",
      deleted_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  await createAuditLog({
    userId: user.id,
    action: "restore",
    entityType: "announcement",
    entityId: id,
    entityTitle: current.title,
  });

  revalidatePath("/dashboard/comunicados");
  revalidatePath("/comunicados");
}