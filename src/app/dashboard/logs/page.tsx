import { ShieldCheck } from "lucide-react";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import { canViewAuditLogs } from "@/lib/permissions";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function AuditLogsPage() {
  const { supabase } = await requireDashboardPermission(canViewAuditLogs);

  const { data: logs, error } = await supabase
    .from("audit_logs")
    .select(`
      *,
      profiles (
        username,
        rank
      )
    `)
    .order("created_at", {
      ascending: false,
    })
    .limit(500);

  if (error) {
    throw new Error(error.message);
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex items-center gap-4">
          <ShieldCheck className="h-10 w-10 text-green-400" />

          <div>
            <h1 className="text-4xl font-black">
              Auditoria
            </h1>

            <p className="text-zinc-400">
              Registro de atividades do sistema
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-zinc-800">
          <table className="w-full">
            <thead className="bg-zinc-900">
              <tr>
                <th className="p-4 text-left">Data</th>
                <th className="p-4 text-left">Usuário</th>
                <th className="p-4 text-left">Ação</th>
                <th className="p-4 text-left">Tipo</th>
                <th className="p-4 text-left">Título</th>
              </tr>
            </thead>

            <tbody>
              {logs?.length ? (
                logs.map((log) => (
                  <tr
                    key={log.id}
                    className="border-t border-zinc-800"
                  >
                    <td className="p-4">
                      {new Date(log.created_at).toLocaleString("pt-BR")}
                    </td>

                    <td className="p-4">
                      {log.profiles?.username || "-"}
                    </td>

                    <td className="p-4">
                      {log.action}
                    </td>

                    <td className="p-4">
                      {log.entity_type}
                    </td>

                    <td className="p-4">
                      {log.entity_title || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="border-t border-zinc-800">
                  <td
                    colSpan={5}
                    className="p-8 text-center text-zinc-400"
                  >
                    Nenhum registro de auditoria encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}