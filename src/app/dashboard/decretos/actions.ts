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

const decreeSchema = z.object({
  number: z.string().min(1, "Informe o número do decreto."),
  title: z.string().min(1, "Informe um título."),
  slug: z.string().min(1, "Slug inválido."),
  content: z.string().optional(),
  effective_date: z.string().optional().nullable(),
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
  let slug = baseSlug || "decreto";
  let counter = 2;

  while (true) {
    let query = supabase.from("decrees").select("id").eq("slug", slug);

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

async function uploadAttachmentIfExists(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: FormDataEntryValue | null,
  userId: string
) {
  if (!(file instanceof File) || file.size === 0) return null;

  const allowedTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("O anexo deve ser PDF, PNG, JPG ou WEBP.");
  }

  const maxSize = 30 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error("O anexo deve ter no máximo 30MB.");
  }

  const safeFileName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-");

  const filePath = `attachments/decrees/${userId}/${Date.now()}-${safeFileName}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage.from("documents").getPublicUrl(filePath);

  return data.publicUrl;
}

export async function createDecree(formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageOfficialContent(profile.role)) {
    throw new Error("Você não tem permissão para criar decretos.");
  }

  const rawTitle = String(formData.get("title") || "");
  const content = String(formData.get("content") || "").trim();

  const attachmentUrl = await uploadAttachmentIfExists(
    supabase,
    formData.get("attachment"),
    user.id
  );

  if (!content && !attachmentUrl) {
    throw new Error("Informe o conteúdo do decreto ou anexe um arquivo.");
  }

  const finalSlug = await generateUniqueSlug(supabase, slugify(rawTitle));

  const parsed = decreeSchema.safeParse({
    number: String(formData.get("number") || ""),
    title: rawTitle,
    slug: finalSlug,
    content,
    effective_date: String(formData.get("effective_date") || "") || null,
    status: formData.get("status"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { data: createdDecree, error } = await supabase
    .from("decrees")
    .insert({
      ...parsed.data,
      attachment_url: attachmentUrl,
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
    entityType: "decree",
    entityId: createdDecree.id,
    entityTitle: parsed.data.title,
    metadata: {
      number: parsed.data.number,
      status: parsed.data.status,
      effective_date: parsed.data.effective_date,
      has_attachment: Boolean(attachmentUrl),
    },
  });

  revalidatePath("/dashboard/decretos");
  revalidatePath("/decretos");

  redirect("/dashboard/decretos");
}

export async function updateDecree(id: string, formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageOfficialContent(profile.role)) {
    throw new Error("Você não tem permissão para editar decretos.");
  }

  const { data: currentDecree, error: currentError } = await supabase
    .from("decrees")
    .select("author_id, number, title, attachment_url, slug, published_at, status")
    .eq("id", id)
    .single();

  if (currentError || !currentDecree) {
    throw new Error("Decreto não encontrado.");
  }

  const isOwner = currentDecree.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode editar decretos criados por você.");
  }

  const rawTitle = String(formData.get("title") || "");
  const content = String(formData.get("content") || "").trim();

  let attachmentUrl = currentDecree.attachment_url || null;

  if (formData.get("remove_attachment") === "true") {
    attachmentUrl = null;
  }

  const newAttachmentUrl = await uploadAttachmentIfExists(
    supabase,
    formData.get("attachment"),
    user.id
  );

  if (newAttachmentUrl) {
    attachmentUrl = newAttachmentUrl;
  }

  if (!content && !attachmentUrl) {
    throw new Error("O decreto precisa ter conteúdo textual ou arquivo anexado.");
  }

  const baseSlug = slugify(rawTitle);

  const finalSlug =
    baseSlug === currentDecree.slug
      ? currentDecree.slug
      : await generateUniqueSlug(supabase, baseSlug, id);

  const status = String(formData.get("status"));
  const shouldSetPublishedAt =
    status === "publicado" && !currentDecree.published_at;

  const parsed = decreeSchema.safeParse({
    number: String(formData.get("number") || ""),
    title: rawTitle,
    slug: finalSlug,
    content,
    effective_date: String(formData.get("effective_date") || "") || null,
    status,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { error } = await supabase
    .from("decrees")
    .update({
      ...parsed.data,
      attachment_url: attachmentUrl,
      published_at: shouldSetPublishedAt
        ? new Date().toISOString()
        : currentDecree.published_at,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  await createAuditLog({
    userId: user.id,
    action: "update",
    entityType: "decree",
    entityId: id,
    entityTitle: parsed.data.title,
    metadata: {
      before: {
        number: currentDecree.number,
        title: currentDecree.title,
        status: currentDecree.status,
        has_attachment: Boolean(currentDecree.attachment_url),
      },
      after: {
        number: parsed.data.number,
        title: parsed.data.title,
        status: parsed.data.status,
        has_attachment: Boolean(attachmentUrl),
      },
    },
  });

  revalidatePath("/dashboard/decretos");
  revalidatePath("/decretos");
  revalidatePath(`/decretos/${finalSlug}`);

  redirect("/dashboard/decretos");
}

export async function softDeleteDecree(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canDeleteOfficial(profile.role)) {
    throw new Error("Você não tem permissão para remover decretos.");
  }

  const { data: current, error: currentError } = await supabase
    .from("decrees")
    .select("title, status")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Decreto não encontrado.");
  }

  const { error } = await supabase
    .from("decrees")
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
    entityType: "decree",
    entityId: id,
    entityTitle: current.title,
    metadata: {
      previous_status: current.status,
    },
  });

  revalidatePath("/dashboard/decretos");
  revalidatePath("/decretos");
}

export async function restoreDecree(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canOverrideContent(profile.role)) {
    throw new Error("Somente Governo Federal ou Administrador pode restaurar.");
  }

  const { data: current, error: currentError } = await supabase
    .from("decrees")
    .select("title")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Decreto não encontrado.");
  }

  const { error } = await supabase
    .from("decrees")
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
    entityType: "decree",
    entityId: id,
    entityTitle: current.title,
  });

  revalidatePath("/dashboard/decretos");
  revalidatePath("/decretos");
}