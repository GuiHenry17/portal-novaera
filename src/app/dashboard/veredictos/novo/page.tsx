import Link from "next/link";
import { Gavel } from "lucide-react";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import { canManageVerdicts } from "@/lib/permissions";
import { createVerdict } from "../actions";
import { VerdictForm } from "@/components/forms/VerdictForm";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function NewVerdictPage() {
  await requireDashboardPermission(canManageVerdicts);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Link
            href="/dashboard/veredictos"
            className="text-sm font-bold text-green-400"
          >
            ← Voltar para veredictos
          </Link>

          <div className="mt-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
              <Gavel className="h-7 w-7 text-green-400" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
              Novo registro
            </p>

            <h1 className="mt-3 text-4xl font-black">Criar veredicto</h1>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <VerdictForm action={createVerdict} />
      </section>
    </main>
  );
}