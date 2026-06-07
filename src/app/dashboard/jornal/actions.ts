"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuditLog } from "@/lib/audits";
import {
  canManageNews,
  canOverrideContent,
  type Role,
} from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

const newsSchema = z.object({
  title: z.string().min(1, "Título muito curto."),
  subtitle: z.string().optional(),
  summary: z.string().optional(),
  slug: z.string().min(1, "Slug muito curto."),
  content: z.string().min(1, "Conteúdo obrigatório."),
  category: z.string().min(1, "Categoria obrigatória."),
  status: z.enum(["rascunho", "publicado", "arquivado"]),
  featured: z.boolean(),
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
  let slug = baseSlug || "materia";
  let counter = 2;

  while (true) {
    let query = supabase.from("news").select("id").eq("slug", slug);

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

async function uploadCoverIfExists(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: FormDataEntryValue | null
) {
  if (!(file instanceof File) || file.size === 0) {
    return null;
  }

  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("A capa deve ser PNG, JPG ou WEBP.");
  }

  const maxSize = 10 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error("A imagem de capa deve ter no máximo 10MB.");
  }

  const safeFileName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-");

  const filePath = `covers/news/${Date.now()}-${safeFileName}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from("documents").getPublicUrl(filePath);

  return data.publicUrl;
}

export async function createNews(formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageNews(profile.role)) {
    throw new Error("Você não tem permissão para criar matérias.");
  }

  const rawTitle = String(formData.get("title") || "");
  const finalSlug = await generateUniqueSlug(supabase, slugify(rawTitle));

  const coverImage = await uploadCoverIfExists(
    supabase,
    formData.get("cover_image")
  );

  const parsed = newsSchema.safeParse({
    title: rawTitle,
    subtitle: String(formData.get("subtitle") || ""),
    summary: String(formData.get("summary") || ""),
    slug: finalSlug,
    content: String(formData.get("content") || "").trim(),
    category: String(formData.get("category") || "Outros"),
    status: formData.get("status"),
    featured: formData.has("featured"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { data: createdNews, error } = await supabase
    .from("news")
    .insert({
      ...parsed.data,
      cover_image: coverImage,
      tags: [],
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
    entityType: "news",
    entityId: createdNews.id,
    entityTitle: parsed.data.title,
    metadata: {
      status: parsed.data.status,
      category: parsed.data.category,
      featured: parsed.data.featured,
    },
  });

  revalidatePath("/dashboard/jornal");
  revalidatePath("/jornal");

  redirect("/dashboard/jornal");
}

export async function updateNews(id: string, formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageNews(profile.role)) {
    throw new Error("Você não tem permissão para editar matérias.");
  }

  const { data: current, error: currentError } = await supabase
    .from("news")
    .select("author_id, title, slug, published_at, cover_image, status, category, featured")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Matéria não encontrada.");
  }

  const isOwner = current.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode editar matérias criadas por você.");
  }

  const rawTitle = String(formData.get("title") || "");
  const rawSlug = String(formData.get("slug") || "");
  const baseSlug = rawSlug ? slugify(rawSlug) : slugify(rawTitle);

  const finalSlug =
    baseSlug === current.slug
      ? current.slug
      : await generateUniqueSlug(supabase, baseSlug, id);

  let coverImage = current.cover_image || null;

  if (formData.get("remove_cover") === "true") {
    coverImage = null;
  }

  const newCover = await uploadCoverIfExists(
    supabase,
    formData.get("cover_image")
  );

  if (newCover) {
    coverImage = newCover;
  }

  const status = String(formData.get("status"));
  const shouldSetPublishedAt = status === "publicado" && !current.published_at;

  const parsed = newsSchema.safeParse({
    title: rawTitle,
    subtitle: String(formData.get("subtitle") || ""),
    summary: String(formData.get("summary") || ""),
    slug: finalSlug,
    content: String(formData.get("content") || "").trim(),
    category: String(formData.get("category") || "Outros"),
    status,
    featured: formData.has("featured"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { error } = await supabase
    .from("news")
    .update({
      ...parsed.data,
      cover_image: coverImage,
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
    entityType: "news",
    entityId: id,
    entityTitle: parsed.data.title,
    metadata: {
      before: {
        title: current.title,
        status: current.status,
        category: current.category,
        featured: current.featured,
      },
      after: {
        title: parsed.data.title,
        status: parsed.data.status,
        category: parsed.data.category,
        featured: parsed.data.featured,
      },
    },
  });

  revalidatePath("/dashboard/jornal");
  revalidatePath("/jornal");
  revalidatePath(`/jornal/${finalSlug}`);

  redirect("/dashboard/jornal");
}

export async function softDeleteNews(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageNews(profile.role)) {
    throw new Error("Você não tem permissão para remover matérias.");
  }

  const { data: current, error: currentError } = await supabase
    .from("news")
    .select("author_id, title, status")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Matéria não encontrada.");
  }

  const isOwner = current.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode remover matérias criadas por você.");
  }

  const { error } = await supabase
    .from("news")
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
    entityType: "news",
    entityId: id,
    entityTitle: current.title,
    metadata: {
      previous_status: current.status,
    },
  });

  revalidatePath("/dashboard/jornal");
  revalidatePath("/jornal");
}