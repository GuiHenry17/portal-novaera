import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  Gavel,
  Shield,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PublicVerdictPage({ params }: PageProps) {
  const { slug } = await params;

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
      `
      id,
      case_number,
      slug,
      accused,
      accused_rank,
      content,
      status,
      published_at,
      created_at,
      profiles (
        name,
        rank,
        department
      )
    `
    )
    .eq("slug", slug)
    .is("deleted_at", null);

  if (canManageVerdicts) {
    request = request.in("status", ["publicado", "rascunho", "arquivado"]);
  } else {
    request = request.eq("status", "publicado");
  }

  const { data: verdict, error } = await request.single();

  if (error || !verdict) notFound();

  const author = Array.isArray(verdict.profiles)
    ? verdict.profiles[0]
    : verdict.profiles;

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
                  Superior Tribunal Militar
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
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link
            href="/veredictos"
            className="text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] hover:underline"
          >
            ← Voltar para Veredictos
          </Link>

          <div className="mt-8 max-w-5xl">
            <div className="mb-4 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                <Gavel className="h-3.5 w-3.5" />
                {verdict.case_number}
              </span>

              {canManageVerdicts && verdict.status !== "publicado" && (
                <span className="inline-block border border-[#8a6f1f]/30 bg-[#f4ecd0] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#7a5f11]">
                  {verdict.status}
                </span>
              )}

              <span className="inline-flex items-center gap-2 border border-stone-300 bg-stone-100 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-stone-600">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(
                  verdict.published_at || verdict.created_at
                ).toLocaleDateString("pt-BR")}
              </span>
            </div>

            <p className="text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
              Veredicto oficial
            </p>

            <h2 className="mt-3 max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
              {verdict.case_number}
            </h2>

            <div className="mt-5 h-1 w-28 bg-[#526534]" />

            <div className="mt-6 grid gap-3 text-sm font-semibold text-stone-700 md:grid-cols-2">
              <p>
                Réu/envolvido:{" "}
                <strong>{verdict.accused || "não informado"}</strong>
              </p>

              <p>
                Patente:{" "}
                <strong>{verdict.accused_rank || "não informada"}</strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_320px]">
        <article className="border border-stone-300 bg-white shadow-sm">
          <div className="border-b border-stone-300 bg-stone-50 px-6 py-4">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
              Fundamentação e decisão
            </p>
          </div>

          <div className="p-6 md:p-9">
            <div className="prose max-w-none prose-stone prose-p:leading-8 prose-headings:uppercase prose-headings:text-stone-900 prose-strong:text-stone-900">
              <div dangerouslySetInnerHTML={{ __html: verdict.content }} />
            </div>
          </div>
        </article>

        <aside className="space-y-5">
          <div className="border border-stone-300 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#526534]/40 bg-[#eef0e7]">
              <UserRound className="h-6 w-6 text-[#3f4f24]" />
            </div>

            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526534]">
              Registrado por
            </p>

            <h3 className="mt-3 text-lg font-black uppercase">
              {author?.name || "Autor institucional"}
            </h3>

            <p className="mt-1 text-sm font-semibold text-stone-700">
              {author?.rank || "Cargo não informado"}
            </p>

            {author?.department && (
              <p className="mt-1 text-sm text-stone-600">
                {author.department}
              </p>
            )}
          </div>

          <div className="border border-stone-300 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#526534]/40 bg-[#eef0e7]">
              <Shield className="h-6 w-6 text-[#3f4f24]" />
            </div>

            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526534]">
              Registro judicial
            </p>

            <p className="mt-3 text-sm leading-7 text-stone-600">
              Veredicto publicado pelo Superior Tribunal Militar para consulta
              pública no portal oficial.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}