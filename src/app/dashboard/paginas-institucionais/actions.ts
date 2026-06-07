"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuditLog } from "@/lib/audits";
import { createClient } from "@/lib/supabase/server";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import { canManageInstitutionalPages } from "@/lib/permissions";

const ALLOWED_SITE_PAGES = [
  "legislacao-oficial",
  "codigo-penal-militar",
];

function getRedirectPath(slug: string) {
  if (slug === "legislacao-oficial") {
    return "/dashboard/legislacao";
  }

  if (slug === "codigo-penal-militar") {
    return "/dashboard/cpm";
  }

  return "/dashboard";
}

export async function updateSitePage(slug: string, formData: FormData) {
  if (!ALLOWED_SITE_PAGES.includes(slug)) {
    throw new Error("Página institucional inválida.");
  }

  const { supabase } = await requireDashboardPermission(canManageInstitutionalPages);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (!profile || profile.status !== "ativo") {
    redirect("/login");
  }

  if (!["governo_federal", "administrador"].includes(profile.role)) {
    throw new Error("Você não tem permissão para editar esta página.");
  }

  const content = String(formData.get("content") || "").trim();

  const { data: pageBefore, error: beforeError } = await supabase
    .from("site_pages")
    .select("id, title, slug")
    .eq("slug", slug)
    .single();

  if (beforeError || !pageBefore) {
    throw new Error("Página institucional não encontrada.");
  }

  const { error } = await supabase
    .from("site_pages")
    .update({
      content,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
      published_at: new Date().toISOString(),
    })
    .eq("slug", slug);

  if (error) {
    throw new Error(error.message);
  }

  await createAuditLog({
    userId: user.id,
    action: "update",
    entityType: "site_page",
    entityId: pageBefore.id,
    entityTitle: pageBefore.title,
    metadata: {
      slug,
    },
  });

  revalidatePath("/dashboard/legislacao");
  revalidatePath("/dashboard/cpm");
  revalidatePath("/legislacao");
  revalidatePath("/cpm");

  redirect(getRedirectPath(slug));
}