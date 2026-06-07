"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAuditLog } from "@/lib/audits";
import {
  canManageVerdicts,
  canOverrideContent,
  type Role,
} from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

const verdictSchema = z.object({
  case_number: z.string().min(1, "Informe o número do caso."),
  accused: z.string().optional(),
  accused_rank: z.string().optional(),
  content: z.string().min(1, "Informe o conteúdo do veredicto."),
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
  let slug = baseSlug || "veredicto";
  let counter = 2;

  while (true) {
    let query = supabase.from("verdicts").select("id").eq("slug", slug);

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

export async function createVerdict(formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageVerdicts(profile.role)) {
    throw new Error("Você não tem permissão para criar veredictos.");
  }

  const caseNumber = String(
    "CASO DE TRANSPARÊNCIA Nº " + (formData.get("case_number") || "")
  );

  const accused = String(formData.get("accused") || "");
  const baseSlug = slugify(`${caseNumber} ${accused || "veredicto"}`);
  const finalSlug = await generateUniqueSlug(supabase, baseSlug);

  const parsed = verdictSchema.safeParse({
    case_number: caseNumber,
    accused,
    accused_rank: String(formData.get("accused_rank") || ""),
    content: String(formData.get("content") || "").trim(),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { data: createdVerdict, error } = await supabase
    .from("verdicts")
    .insert({
      ...parsed.data,
      slug: finalSlug,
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
    entityType: "verdict",
    entityId: createdVerdict.id,
    entityTitle: parsed.data.case_number,
    metadata: {
      accused: parsed.data.accused,
      accused_rank: parsed.data.accused_rank,
      status: parsed.data.status,
    },
  });

  revalidatePath("/dashboard/veredictos");
  revalidatePath("/stm");

  redirect("/dashboard/veredictos");
}

export async function updateVerdict(id: string, formData: FormData) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageVerdicts(profile.role)) {
    throw new Error("Você não tem permissão para editar veredictos.");
  }

  const { data: current, error: currentError } = await supabase
    .from("verdicts")
    .select("author_id, case_number, accused, accused_rank, slug, published_at, status")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Veredicto não encontrado.");
  }

  const isOwner = current.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode editar veredictos criados por você.");
  }

  const caseNumber = String(formData.get("case_number") || "");
  const accused = String(formData.get("accused") || "");
  const baseSlug = slugify(`${caseNumber} ${accused || "veredicto"}`);

  const finalSlug =
    baseSlug === current.slug
      ? current.slug
      : await generateUniqueSlug(supabase, baseSlug, id);

  const status = String(formData.get("status"));
  const shouldSetPublishedAt = status === "publicado" && !current.published_at;

  const parsed = verdictSchema.safeParse({
    case_number: caseNumber,
    accused,
    accused_rank: String(formData.get("accused_rank") || ""),
    content: String(formData.get("content") || "").trim(),
    status,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados inválidos.");
  }

  const { error } = await supabase
    .from("verdicts")
    .update({
      ...parsed.data,
      slug: finalSlug,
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
    entityType: "verdict",
    entityId: id,
    entityTitle: parsed.data.case_number,
    metadata: {
      before: {
        case_number: current.case_number,
        accused: current.accused,
        accused_rank: current.accused_rank,
        status: current.status,
      },
      after: {
        case_number: parsed.data.case_number,
        accused: parsed.data.accused,
        accused_rank: parsed.data.accused_rank,
        status: parsed.data.status,
      },
    },
  });

  revalidatePath("/dashboard/veredictos");
  revalidatePath("/stm");
  revalidatePath(`/stm/${finalSlug}`);

  redirect("/dashboard/veredictos");
}

export async function softDeleteVerdict(id: string) {
  const { supabase, user, profile } = await getCurrentUserAndProfile();

  if (!canManageVerdicts(profile.role)) {
    throw new Error("Você não tem permissão para remover veredictos.");
  }

  const { data: current, error: currentError } = await supabase
    .from("verdicts")
    .select("author_id, case_number, status")
    .eq("id", id)
    .single();

  if (currentError || !current) {
    throw new Error("Veredicto não encontrado.");
  }

  const isOwner = current.author_id === user.id;
  const isGovOrAdmin = canOverrideContent(profile.role);

  if (!isOwner && !isGovOrAdmin) {
    throw new Error("Você só pode remover veredictos criados por você.");
  }

  const { error } = await supabase
    .from("verdicts")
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
    entityType: "verdict",
    entityId: id,
    entityTitle: current.case_number,
    metadata: {
      previous_status: current.status,
    },
  });

  revalidatePath("/dashboard/veredictos");
  revalidatePath("/stm");
}