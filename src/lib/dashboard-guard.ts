import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/permissions";

type GuardProfile = {
  id: string;
  role: Role;
  status: string;
};

export async function requireDashboardPermission(
  canAccess: (role?: Role) => boolean
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role, status")
    .eq("id", user.id)
    .single<GuardProfile>();

  if (error || !profile || profile.status !== "ativo") {
    redirect("/login");
  }

  if (!canAccess(profile.role)) {
    redirect("/dashboard");
  }

  return {
    supabase,
    user,
    profile,
  };
}