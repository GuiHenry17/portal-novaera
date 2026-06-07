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

const documentSchema = z.object({
  title: z.string().min(1, "Informe um título."),
  slug: z.string().min(1, "Slug inválido."),
  summary: z.string().optional(),
  category: z.string().min(1, "Informe a categoria."),
  content: z.string().optional(),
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
  let slug = baseSlug || "documento";
  let counter = 2;

  while (true) {
    let query = supabase.from("documents").select("id").eq("slug", slug);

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

async function uploadPdfIfExists(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: FormDataEntryValue | null,
  userId: string
) {
  if (!(file instanceof File) || file.size === 0) return null;

  if (file.type !== "application/pdf") {
    throw new Error("O anexo deve ser um arquivo PDF.");
  }

  const maxSize = 30 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error("O PDF deve ter no máximo 30MB.");
  }

  const safeFileName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-");

  const filePath = `pdfs/${userId}/${Date.now()}-${safeFileName}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(filePath, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data } = supabase.storage.from("documents").getPublicUrl(filePath);

  return data.publicUrl;
}

export async function createDocument(formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageOfficialContent(profile.role)) {
    throw new Error("Você não tem permissão para criar documentos.");
  }

  const rawTitle = String(formData.get("title") || "");
  const content = String(formData.get("content") || "").trim();

  const attachmentUrl = await uploadPdfIfExists(
    supabase,
    formData.get("attachment"),
    user.id
  );

  if (!content && !attachmentUrl) {
    throw new Error("Informe o conteúdo do documento ou anexe um PDF.");
  }

  const finalSlug = await generateUniqueSlug(supabase, slugify(rawTitle));

  const parsed = documentSchema.safeParse({
    title: rawTitle,
    slug: finalSlug,
    summary: String(formData.get("summary") || ""),
    category: String(formData.get("category") || "Outros"),
    content,
    status: formData.get("status"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { data: createdDocument, error } = await supabase
    .from("documents")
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
    entityType: "document",
    entityId: createdDocument.id,
    entityTitle: parsed.data.title,
    metadata: {
      status: parsed.data.status,
      category: parsed.data.category,
      has_attachment: Boolean(attachmentUrl),
    },
  });

  revalidatePath("/dashboard/documentos");
  revalidatePath("/documentos");

  redirect("/dashboard/documentos");
}

export async function updateDocument(id: string, formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageOfficialContent(profile.role)) {
    throw new Error("Você não tem permissão para editar documentos.");
  }

  const { data: currentDocument, error: currentError } = await supabase
    .from("documents")
    .select("author_id, title, category, attachment_url, slug, published_at, status")
    .eq("id", id)
    .single();

  if (currentError || !currentDocument) {
    throw new Error("Documento não encontrado.");
  }

  const isOwner = currentDocument.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode editar documentos criados por você.");
  }

  const rawTitle = String(formData.get("title") || "");
  const content = String(formData.get("content") || "").trim();
  const removeAttachment = formData.get("remove_attachment") === "true";

  let attachmentUrl = currentDocument.attachment_url || null;

  if (removeAttachment) {
    attachmentUrl = null;
  }

  const newAttachmentUrl = await uploadPdfIfExists(
    supabase,
    formData.get("attachment"),
    user.id
  );

  if (newAttachmentUrl) {
    attachmentUrl = newAttachmentUrl;
  }

  if (!content && !attachmentUrl) {
    throw new Error("O documento precisa ter conteúdo textual ou PDF anexado.");
  }

  const baseSlug = slugify(rawTitle);

  const finalSlug =
    baseSlug === currentDocument.slug
      ? currentDocument.slug
      : await generateUniqueSlug(supabase, baseSlug, id);

  const status = String(formData.get("status"));
  const shouldSetPublishedAt =
    status === "publicado" && !currentDocument.published_at;

  const parsed = documentSchema.safeParse({
    title: rawTitle,
    slug: finalSlug,
    summary: String(formData.get("summary") || ""),
    category: String(formData.get("category") || "Outros"),
    content,
    status,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { error } = await supabase
    .from("documents")
    .update({
      ...parsed.data,
      attachment_url: attachmentUrl,
      published_at: shouldSetPublishedAt
        ? new Date().toISOString()
        : currentDocument.published_at,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  await createAuditLog({
    userId: user.id,
    action: "update",
    entityType: "document",
    entityId: id,
    entityTitle: parsed.data.title,
    metadata: {
      before: {
        title: currentDocument.title,
        category: currentDocument.category,
        status: currentDocument.status,
        has_attachment: Boolean(currentDocument.attachment_url),
      },
      after: {
        title: parsed.data.title,
        category: parsed.data.category,
        status: parsed.data.status,
        has_attachment: Boolean(attachmentUrl),
      },
    },
  });

  revalidatePath("/dashboard/documentos");
  revalidatePath("/documentos");
  revalidatePath(`/documentos/${finalSlug}`);

  redirect("/dashboard/documentos");
}

export async function softDeleteDocument(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canDeleteOfficial(profile.role)) {
    throw new Error("Você não tem permissão para remover documentos.");
  }

  const { data: current, error: currentError } = await supabase
    .from("documents")
    .select("title, status")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Documento não encontrado.");
  }

  const { error } = await supabase
    .from("documents")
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
    entityType: "document",
    entityId: id,
    entityTitle: current.title,
    metadata: {
      previous_status: current.status,
    },
  });

  revalidatePath("/dashboard/documentos");
  revalidatePath("/documentos");
}

export async function restoreDocument(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canOverrideContent(profile.role)) {
    throw new Error("Somente Governo Federal ou Administrador pode restaurar.");
  }

  const { data: current, error: currentError } = await supabase
    .from("documents")
    .select("title")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Documento não encontrado.");
  }

  const { error } = await supabase
    .from("documents")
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
    entityType: "document",
    entityId: id,
    entityTitle: current.title,
  });

  revalidatePath("/dashboard/documentos");
  revalidatePath("/documentos");
}