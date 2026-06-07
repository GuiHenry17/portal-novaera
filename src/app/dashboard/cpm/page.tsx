import Link from "next/link";
import { redirect } from "next/navigation";
import { Scale } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SitePageForm } from "@/components/forms/SitePageForm";
import { updateSitePage } from "../paginas-institucionais/actions";

export default async function DashboardPenalCodePage() {
  const supabase = await createClient();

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
    redirect("/dashboard");
  }

  const { data: page, error } = await supabase
    .from("site_pages")
    .select("content, updated_at")
    .eq("slug", "codigo-penal-militar")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Link href="/dashboard" className="text-sm font-bold text-green-400">
            ← Voltar ao dashboard
          </Link>

          <div className="mt-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
              <Scale className="h-7 w-7 text-green-400" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
              Governo Federal
            </p>

            <h1 className="mt-3 text-4xl font-black">
              Código Penal Militar
            </h1>

            <p className="mt-4 text-sm text-zinc-400">
              Última atualização:{" "}
              {new Date(page.updated_at).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <SitePageForm
          action={updateSitePage.bind(null, "codigo-penal-militar")}
          defaultValue={page.content}
          submitLabel="Salvar Código Penal Militar"
        />
      </section>
    </main>
  );
}