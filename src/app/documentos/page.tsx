import Link from "next/link";
import { FileText, Search, ArrowRight, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function PublicDocumentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";

  const supabase = await createClient();

  let request = supabase
    .from("documents")
    .select("id, title, slug, summary, category, published_at, created_at")
    .eq("status", "publicado")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (query) {
    request = request.or(
      `title.ilike.%${query}%,summary.ilike.%${query}%,category.ilike.%${query}%`
    );
  }

  const { data: documents, error } = await request;

  if (error) {
    throw new Error(error.message);
  }

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900">
      <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
                <FileText className="h-6 w-6 text-[#d6c071]" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d6c071]">
                  Exército Brasileiro Nova Era
                </p>
                <h1 className="text-lg font-black uppercase">
                  Portal Institucional
                </h1>
              </div>
            </Link>

            <nav className="flex flex-wrap gap-4 text-sm font-semibold text-stone-300">
              <Link href="/documentos" className="text-[#d6c071]">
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
            </nav>
          </div>
        </div>
      </header>

      <section className="border-b border-stone-300 bg-[#e8e2d2]">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="max-w-4xl">
            <p className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
              Acervo oficial
            </p>

            <h2 className="max-w-3xl text-4xl font-black uppercase leading-tight md:text-5xl">
              Documentos Institucionais
            </h2>

            <div className="mt-5 h-1 w-28 bg-[#526534]" />

            <p className="mt-6 max-w-3xl text-base leading-8 text-stone-700">
              Consulte documentos, regimentos, manuais, protocolos
              administrativos, orientações e materiais oficiais publicados pelo
              Exército Brasileiro Nova Era.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <form className="mb-8 border border-stone-300 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-black uppercase tracking-[0.18em] text-[#3f4f24]">
            Pesquisa documental
          </label>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="flex flex-1 items-center gap-3 border border-stone-300 bg-stone-50 px-4 py-3">
              <Search className="h-5 w-5 text-stone-500" />
              <input
                name="q"
                defaultValue={query}
                placeholder="Pesquisar por título, resumo ou categoria..."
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
              {query ? `Busca por "${query}"` : "Publicações disponíveis"}
            </h3>
          </div>

          <p className="text-sm font-semibold text-stone-600">
            {documents?.length || 0} documento(s) encontrado(s)
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {documents?.length ? (
            documents.map((document) => (
              <Link
                key={document.id}
                href={`/documentos/${document.slug}`}
                className="group border border-stone-300 bg-white p-6 shadow-sm transition hover:border-[#526534] hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                      {document.category}
                    </span>
                  </div>

                  <ArrowRight className="h-5 w-5 text-stone-400 transition group-hover:translate-x-1 group-hover:text-[#3f4f24]" />
                </div>

                <h4 className="text-xl font-black uppercase leading-7 text-stone-900">
                  {document.title}
                </h4>

                <p className="mt-3 line-clamp-3 text-sm leading-7 text-stone-600">
                  {document.summary ||
                    "Documento oficial disponível para consulta pública."}
                </p>

                <div className="mt-5 flex items-center gap-2 border-t border-stone-200 pt-4 text-xs font-bold uppercase tracking-[0.14em] text-stone-500">
                  <CalendarDays className="h-4 w-4" />
                  Publicado em{" "}
                  {new Date(
                    document.published_at || document.created_at
                  ).toLocaleDateString("pt-BR")}
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full border border-stone-300 bg-white px-6 py-16 text-center shadow-sm">
              <p className="text-lg font-black uppercase text-stone-800">
                Nenhum documento encontrado
              </p>
              <p className="mt-2 text-sm text-stone-600">
                Tente pesquisar outro termo ou volte mais tarde.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}