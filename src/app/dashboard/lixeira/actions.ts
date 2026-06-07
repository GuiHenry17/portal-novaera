"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuditLog } from "@/lib/audits";
import { createClient } from "@/lib/supabase/server";

type TrashEntityType =
  | "document"
  | "decree"
  | "announcement"
  | "news"
  | "verdict";

const ENTITY_CONFIG = {
  document: {
    table: "documents",
    titleColumn: "title",
    dashboardPath: "/dashboard/documentos",
    publicPath: "/documentos",
    label: "Documento",
  },
  decree: {
    table: "decrees",
    titleColumn: "title",
    dashboardPath: "/dashboard/decretos",
    publicPath: "/decretos",
    label: "Decreto",
  },
  announcement: {
    table: "announcements",
    titleColumn: "title",
    dashboardPath: "/dashboard/comunicados",
    publicPath: "/comunicados",
    label: "Comunicado",
  },
  news: {
    table: "news",
    titleColumn: "title",
    dashboardPath: "/dashboard/jornal",
    publicPath: "/jornal",
    label: "Matéria",
  },
  verdict: {
    table: "verdicts",
    titleColumn: "case_number",
    dashboardPath: "/dashboard/veredictos",
    publicPath: "/stm",
    label: "Veredicto",
  },
} as const;

function isValidEntityType(value: string): value is TrashEntityType {
  return Object.keys(ENTITY_CONFIG).includes(value);
}

async function getTrashManagerContext() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (error || !profile || profile.status !== "ativo") {
    redirect("/login");
  }

  if (!["governo_federal", "administrador"].includes(profile.role)) {
    throw new Error("Você não tem permissão para acessar a lixeira.");
  }

  return {
    supabase,
    user,
  };
}

export async function restoreTrashItem(entityType: TrashEntityType, id: string) {
  const { supabase, user } = await getTrashManagerContext();

  if (!isValidEntityType(entityType)) {
    throw new Error("Tipo de conteúdo inválido.");
  }

  const config = ENTITY_CONFIG[entityType];

  const { data: currentItem, error: currentError } = await supabase
    .from(config.table)
    .select(`id, ${config.titleColumn}, deleted_at`)
    .eq("id", id)
    .single();

  if (currentError || !currentItem) {
    throw new Error("Item não encontrado.");
  }

  if (!currentItem.deleted_at) {
    throw new Error("Este item não está na lixeira.");
  }

  const { error } = await supabase
    .from(config.table)
    .update({
      status: "rascunho",
      deleted_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  const titleValue =
    currentItem[config.titleColumn as keyof typeof currentItem];

  const entityTitle =
    typeof titleValue === "string" && titleValue.trim()
      ? titleValue
      : config.label;

  await createAuditLog({
    userId: user.id,
    action: "restore",
    entityType,
    entityId: id,
    entityTitle,
    metadata: {
      restored_from: "global_trash",
      label: config.label,
    },
  });

  revalidatePath("/dashboard/lixeira");
  revalidatePath(config.dashboardPath);
  revalidatePath(config.publicPath);
}

export const restoreTrashItems = restoreTrashItem;