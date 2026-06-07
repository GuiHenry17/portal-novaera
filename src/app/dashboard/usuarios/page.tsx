import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import { canManageUsers } from "@/lib/permissions";

const roleLabels: Record<string, string> = {
  administrador: "Administrador",
  governo_federal: "Governo Federal",
  alto_comando: "Alto Comando",
  estado_maior: "Estado Maior",
  oficiais_generais: "Oficiais Generais",
  oficiais_superiores: "Oficiais Superiores",
  oficiais_intermediarios: "Oficiais Intermediários",
  stm: "Superior Tribunal Militar",
  jornal: "Jornal",
  usuario: "Usuário",
};

const statusLabels: Record<string, string> = {
  ativo: "Ativo",
  afastado: "Afastado",
  suspenso: "Suspenso",
};

function statusClass(status: string) {
  if (status === "ativo") {
    return "border-green-800/60 bg-green-950/40 text-green-300";
  }

  if (status === "suspenso") {
    return "border-red-800/60 bg-red-950/40 text-red-300";
  }

  return "border-yellow-800/60 bg-yellow-950/40 text-yellow-300";
}

export default async function UsersPage() {
  const { supabase } = await requireDashboardPermission(canManageUsers);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: me } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (!me || me.status !== "ativo") {
    redirect("/login");
  }

  if (me.role !== "administrador") {
    redirect("/dashboard");
  }

  const { data: users, error } = await supabase
    .from("profiles")
    .select(
      "id, name, username, email, role, rank, department, status, created_at, updated_at, last_login"
    )
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  const activeUsers = users?.filter((item) => item.status === "ativo").length || 0;
  const suspendedUsers =
    users?.filter((item) => item.status === "suspenso").length || 0;
  const adminUsers =
    users?.filter((item) => item.role === "administrador").length || 0;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-bold text-green-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao dashboard
          </Link>

          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
                <Users className="h-7 w-7 text-green-400" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
                Administração do sistema
              </p>

              <h1 className="mt-3 text-4xl font-black">Usuários</h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                Gerencie cargos, setores, permissões e status das contas com
                acesso administrativo ao portal.
              </p>
            </div>

            <div className="rounded-2xl border border-yellow-900/50 bg-yellow-950/20 p-4">
              <div className="flex gap-3">
                <ShieldCheck className="mt-1 h-5 w-5 text-yellow-400" />
                <p className="max-w-md text-sm leading-6 text-yellow-100/80">
                  Apenas administradores podem acessar esta área. Alterações de
                  cargo e status têm efeito imediato.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Usuários ativos
              </p>
              <p className="mt-2 text-2xl font-black text-green-400">
                {activeUsers}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Administradores
              </p>
              <p className="mt-2 text-2xl font-black text-zinc-100">
                {adminUsers}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Suspensos
              </p>
              <p className="mt-2 text-2xl font-black text-red-300">
                {suspendedUsers}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70">
          <div className="grid grid-cols-12 border-b border-zinc-800 px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
            <div className="col-span-3">Usuário</div>
            <div className="col-span-2">Patente</div>
            <div className="col-span-2">Setor</div>
            <div className="col-span-2">Permissão</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1 text-right">Ações</div>
          </div>

          {users?.length ? (
            users.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 items-center border-b border-zinc-800/70 px-5 py-5 last:border-b-0 hover:bg-zinc-900"
              >
                <div className="col-span-3">
                  <h2 className="font-bold text-zinc-100">
                    {item.name || item.username}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500">{item.email}</p>
                </div>

                <div className="col-span-2 text-sm font-semibold text-zinc-300">
                  {item.rank || "Não informado"}
                </div>

                <div className="col-span-2 text-sm text-zinc-400">
                  {item.department || "Não informado"}
                </div>

                <div className="col-span-2">
                  <span className="rounded-full border border-green-800/60 bg-green-950/40 px-3 py-1 text-xs font-bold text-green-300">
                    {roleLabels[item.role] || item.role}
                  </span>
                </div>

                <div className="col-span-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${statusClass(
                      item.status
                    )}`}
                  >
                    {statusLabels[item.status] || item.status}
                  </span>
                </div>

                <div className="col-span-1 flex justify-end">
                  <Link
                    href={`/dashboard/usuarios/${item.id}`}
                    className="inline-flex items-center justify-center rounded-xl border border-zinc-800 p-2 text-zinc-500 transition hover:border-blue-800 hover:bg-blue-950/30 hover:text-blue-300"
                    title="Editar usuário"
                  >
                    <UserCog className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-16 text-center">
              <p className="font-bold text-zinc-300">
                Nenhum usuário encontrado.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}