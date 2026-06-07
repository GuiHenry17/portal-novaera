import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-zinc-100">
      <section className="w-full max-w-xl rounded-3xl border border-zinc-800 bg-zinc-900/70 p-8 text-center shadow-2xl shadow-black/30">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl border border-red-800/60 bg-red-950/40">
          <ShieldAlert className="h-8 w-8 text-red-300" />
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.35em] text-red-300">
          Página não encontrada
        </p>

        <h1 className="mt-4 text-4xl font-black">
          Erro 404
        </h1>

        <p className="mt-4 text-sm leading-6 text-zinc-400">
          O endereço acessado não existe, foi removido ou não está disponível
          neste portal.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-2xl bg-green-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-500"
          >
            Voltar ao portal público
          </Link>

          <Link
            href="/dashboard"
            className="rounded-2xl border border-zinc-700 px-5 py-3 text-sm font-bold text-zinc-300 transition hover:border-green-700 hover:text-green-300"
          >
            Ir ao dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}