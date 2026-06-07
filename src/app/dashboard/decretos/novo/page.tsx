import Link from "next/link";
import { ScrollText } from "lucide-react";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import { canManageOfficialContent } from "@/lib/permissions";
import { createDecree } from "../actions";
import { DecreeForm } from "@/components/forms/DecreeForm";

export default async function NewDecreePage() {
  await requireDashboardPermission(canManageOfficialContent);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Link
            href="/dashboard/decretos"
            className="text-sm font-bold text-green-400"
          >
            ← Voltar para decretos
          </Link>

          <div className="mt-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
              <ScrollText className="h-7 w-7 text-green-400" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
              Novo registro
            </p>

            <h1 className="mt-3 text-4xl font-black">Criar decreto</h1>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <DecreeForm action={createDecree} />
      </section>
    </main>
  );
}