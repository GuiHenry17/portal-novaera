import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  Megaphone,
  Pin,
  Shield,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PublicAnnouncementPage({ params }: PageProps) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: announcement, error } = await supabase
    .from("announcements")
    .select(
      `
      id,
      title,
      slug,
      content,
      pinned,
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
    .eq("status", "publicado")
    .is("deleted_at", null)
    .single();

  if (error || !announcement) notFound();

  const author = Array.isArray(announcement.profiles)
    ? announcement.profiles[0]
    : announcement.profiles;

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900">
      <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
                <Megaphone className="h-6 w-6 text-[#d6c071]" />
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
              <Link href="/documentos" className="hover:text-[#d6c071]">
                Documentos
              </Link>
              <Link href="/decretos" className="hover:text-[#d6c071]">
                Decretos
              </Link>
              <Link href="/comunicados" className="text-[#d6c071]">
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
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link
            href="/comunicados"
            className="text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] hover:underline"
          >
            ← Voltar para comunicados
          </Link>

          <div className="mt-8 max-w-5xl">
            <div className="mb-4 flex flex-wrap gap-3">
              {announcement.pinned && (
                <span className="inline-flex items-center gap-2 border border-[#8a6f1f]/30 bg-[#f4ecd0] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#7a5f11]">
                  <Pin className="h-3.5 w-3.5" />
                  Fixado
                </span>
              )}

              <span className="inline-flex items-center gap-2 border border-stone-300 bg-stone-100 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-stone-600">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(
                  announcement.published_at || announcement.created_at
                ).toLocaleDateString("pt-BR")}
              </span>
            </div>

            <p className="text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
              Comunicado oficial
            </p>

            <h2 className="mt-3 max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
              {announcement.title}
            </h2>

            <div className="mt-5 h-1 w-28 bg-[#526534]" />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_320px]">
        <article className="border border-stone-300 bg-white shadow-sm">
          <div className="border-b border-stone-300 bg-stone-50 px-6 py-4">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
              Conteúdo do comunicado
            </p>
          </div>

          <div className="p-6 md:p-9">
            <div className="prose max-w-none prose-stone prose-p:leading-8 prose-headings:uppercase prose-headings:text-stone-900 prose-strong:text-stone-900">
              <div dangerouslySetInnerHTML={{ __html: announcement.content }} />
            </div>
          </div>
        </article>

        <aside className="space-y-5">
          <div className="border border-stone-300 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#526534]/40 bg-[#eef0e7]">
              <UserRound className="h-6 w-6 text-[#3f4f24]" />
            </div>

            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526534]">
              Publicado por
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
              Registro institucional
            </p>

            <p className="mt-3 text-sm leading-7 text-stone-600">
              Comunicado publicado no portal oficial para consulta pública.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}