"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuditLog } from "@/lib/audits";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_ROLES = [
  "administrador",
  "governo_federal",
  "alto_comando",
  "estado_maior",
  "oficiais_generais",
  "oficiais_superiores",
  "oficiais_intermediarios",
  "stm",
  "jornal",
  "usuario",
];

const ALLOWED_STATUS = ["ativo", "afastado", "suspenso"];

function normalizeText(value: FormDataEntryValue | null) {
  return String(value || "").trim();
}

async function getAdminContext() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: me, error } = await supabase
    .from("profiles")
    .select("id, role, status")
    .eq("id", user.id)
    .single();

  if (error || !me) {
    redirect("/login");
  }

  if (me.status !== "ativo") {
    redirect("/login");
  }

  if (me.role !== "administrador") {
    throw new Error("Acesso negado.");
  }

  return {
    supabase,
    user,
    me,
  };
}

export async function updateUserProfile(id: string, formData: FormData) {
  const { supabase, user } = await getAdminContext();

  const newRank = normalizeText(formData.get("rank"));
  const newDepartment = normalizeText(formData.get("department"));
  const newRole = normalizeText(formData.get("role"));
  const newStatus = normalizeText(formData.get("status"));

  if (!ALLOWED_ROLES.includes(newRole)) {
    throw new Error("Cargo inválido.");
  }

  if (!ALLOWED_STATUS.includes(newStatus)) {
    throw new Error("Status inválido.");
  }

  const { data: targetProfile, error: targetError } = await supabase
    .from("profiles")
    .select("id, username, name, role, status, rank, department")
    .eq("id", id)
    .single();

  if (targetError || !targetProfile) {
    throw new Error("Usuário não encontrado.");
  }

  if (id === user.id && newRole !== "administrador") {
    throw new Error(
      "Você não pode remover sua própria permissão de administrador."
    );
  }

  if (id === user.id && newStatus !== "ativo") {
    throw new Error("Você não pode suspender ou afastar seu próprio usuário.");
  }

  const { count: activeAdminCount, error: countError } = await supabase
    .from("profiles")
    .select("id", {
      count: "exact",
      head: true,
    })
    .eq("role", "administrador")
    .eq("status", "ativo");

  if (countError) {
    throw new Error("Não foi possível validar administradores ativos.");
  }

  const isTargetActiveAdmin =
    targetProfile.role === "administrador" && targetProfile.status === "ativo";

  const wouldStopBeingActiveAdmin =
    newRole !== "administrador" || newStatus !== "ativo";

  if (
    isTargetActiveAdmin &&
    activeAdminCount === 1 &&
    wouldStopBeingActiveAdmin
  ) {
    throw new Error("O último administrador ativo não pode ser removido.");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      rank: newRank,
      department: newDepartment,
      role: newRole,
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  await createAuditLog({
    userId: user.id,
    action: "update_user",
    entityType: "profile",
    entityId: id,
    entityTitle: targetProfile.username || targetProfile.name || "Usuário",
    metadata: {
      before: {
        role: targetProfile.role,
        status: targetProfile.status,
        rank: targetProfile.rank,
        department: targetProfile.department,
      },
      after: {
        role: newRole,
        status: newStatus,
        rank: newRank,
        department: newDepartment,
      },
    },
  });

  revalidatePath("/dashboard/usuarios");
  revalidatePath(`/dashboard/usuarios/${id}`);

  redirect("/dashboard/usuarios");
}