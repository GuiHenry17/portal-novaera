import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Gavel,
  Search,
  Shield,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function PublicSTMPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let canManageVerdicts = false;

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    canManageVerdicts =
      profile?.status === "ativo" &&
      ["stm", "governo_federal", "administrador"].includes(profile.role);
  }

  let request = supabase
    .from("verdicts")
    .select(
      "id, case_number, slug, accused, accused_rank, status, published_at, created_at"
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (canManageVerdicts) {
    request = request.in("status", ["publicado", "rascunho", "arquivado"]);
  } else {
    request = request.eq("status", "publicado");
  }

  if (query) {
    request = request.or(
      `case_number.ilike.%${query}%,accused.ilike.%${query}%,accused_rank.ilike.%${query}%`
    );
  }

  const { data: verdicts, error } = await request;

  if (error) throw new Error(error.message);

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900">
      <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
                <Gavel className="h-6 w-6 text-[#d6c071]" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d6c071]">
                  Exército Brasileiro Nova Era
                </p>
                <h1 className="text-lg font-black uppercase">
                  Portal de Veredictos
                </h1>
              </div>
            </Link>

            <nav className="flex flex-wrap gap-4 text-sm font-semibold text-stone-300">
              <Link href="/documentos" className="hover:text-[#d6c071]">
                Documentos
              </Link>
              <Link href="/decretos" className="hover:text-[#d6c071]">
                Decretos
              </Link>
              <Link href="/comunicados" className="hover:text-[#d6c071]">
                Comunicados
              </Link>
              <Link href="/jornal" className="hover:text-[#d6c071]">
                Jornal
              </Link>
              <Link href="/veredictos" className="text-[#d6c071]">
                Veredictos
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <section className="border-b border-stone-300 bg-[#e8e2d2]">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
            Jurisdição militar
          </p>

          <h2 className="max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
            Veredictos do Exército
          </h2>

          <div className="mt-5 h-1 w-28 bg-[#526534]" />

          <p className="mt-6 max-w-3xl text-base leading-8 text-stone-700">
            Consulte decisões, reavaliações probatórias e deliberações
            publicadas pelos membros da comunidade militar.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <form className="mb-8 border border-stone-300 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-black uppercase tracking-[0.18em] text-[#3f4f24]">
            Pesquisa processual
          </label>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="flex flex-1 items-center gap-3 border border-stone-300 bg-stone-50 px-4 py-3">
              <Search className="h-5 w-5 text-stone-500" />
              <input
                name="q"
                defaultValue={query}
                placeholder="Pesquisar por caso, réu ou patente..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-stone-500"
              />
            </div>

            <button className="bg-[#3f4f24] px-6 py-3 text-sm font-black uppercase tracking-[0.15em] text-white transition hover:bg-[#526534]">
              Pesquisar
            </button>
          </div>
        </form>

        <div className="mb-5 flex flex-col gap-2 border-b border-stone-300 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
              Resultado
            </p>
            <h3 className="mt-1 text-2xl font-black uppercase">
              {query ? `Busca por "${query}"` : "Veredictos publicados"}
            </h3>
          </div>

          <p className="text-sm font-semibold text-stone-600">
            {verdicts?.length || 0} veredicto(s)
          </p>
        </div>

        <div className="grid gap-5">
          {verdicts?.length ? (
            verdicts.map((verdict) => (
              <Link
                key={verdict.id}
                href={`/veredictos/${verdict.slug}`}
                className="group border border-stone-300 bg-white p-6 shadow-sm transition hover:border-[#526534] hover:shadow-md"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="mb-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-2 border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                        <Gavel className="h-3.5 w-3.5" />
                        {verdict.case_number}
                      </span>

                      {canManageVerdicts && verdict.status !== "publicado" && (
                        <span className="inline-block border border-[#8a6f1f]/30 bg-[#f4ecd0] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#7a5f11]">
                          {verdict.status}
                        </span>
                      )}
                    </div>

                    <h4 className="text-xl font-black uppercase leading-7">
                      {verdict.accused || "Réu não informado"}
                    </h4>

                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                      <UserRound className="h-4 w-4" />
                      {verdict.accused_rank || "Patente não informada"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-5 md:min-w-[260px]">
                    <div className="text-xs font-bold uppercase tracking-[0.12em] text-stone-500">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4" />
                        {new Date(
                          verdict.published_at || verdict.created_at
                        ).toLocaleDateString("pt-BR")}
                      </div>
                    </div>

                    <ArrowRight className="h-5 w-5 text-stone-400 transition group-hover:translate-x-1 group-hover:text-[#3f4f24]" />
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="border border-stone-300 bg-white px-6 py-16 text-center shadow-sm">
              <p className="text-lg font-black uppercase text-stone-800">
                Nenhum veredicto encontrado
              </p>
              <p className="mt-2 text-sm text-stone-600">
                Tente pesquisar outro termo ou volte mais tarde.
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 border border-stone-300 bg-[#eef0e7] p-5">
          <div className="flex gap-3">
            <Shield className="mt-1 h-5 w-5 text-[#3f4f24]" />
            <p className="text-sm leading-7 text-stone-700">
              Rascunhos e veredictos arquivados só aparecem publicamente para
              usuários autenticados com permissão de STM, Governo Federal ou
              Administrador.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}