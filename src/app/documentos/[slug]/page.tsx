import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  Download,
  ExternalLink,
  FileText,
  Shield,
  Tag,
  UserRound,
  Paperclip,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ReactElement, JSXElementConstructor, ReactNode, ReactPortal, Key } from "react";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function PublicDocumentPage({ params }: PageProps) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: document, error } = await supabase
    .from("documents")
    .select(
      `
      id,
      title,
      slug,
      summary,
      content,
      category,
      attachment_url,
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

  if (error || !document) {
    notFound();
  }

  const author = Array.isArray(document.profiles)
    ? document.profiles[0]
    : document.profiles;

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
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link
            href="/documentos"
            className="text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] hover:underline"
          >
            ← Voltar para documentos
          </Link>

          <div className="mt-8 max-w-5xl">
            <div className="mb-4 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                <Tag className="h-3.5 w-3.5" />
                {document.category}
              </span>

              <span className="inline-flex items-center gap-2 border border-stone-300 bg-stone-100 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-stone-600">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(
                  document.published_at || document.created_at
                ).toLocaleDateString("pt-BR")}
              </span>
            </div>

            <p className="text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
              Documento oficial
            </p>

            <h2 className="mt-3 max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
              {document.title}
            </h2>

            <div className="mt-5 h-1 w-28 bg-[#526534]" />

            {document.summary && (
              <p className="mt-6 max-w-4xl text-base leading-8 text-stone-700">
                {document.summary}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_320px]">
        <article className="border border-stone-300 bg-white shadow-sm">
          <div className="border-b border-stone-300 bg-stone-50 px-6 py-4">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
              Corpo do documento
            </p>
          </div>

          <div className="p-6 md:p-9">
            {document.content ? (
              <div className="prose max-w-none prose-stone prose-p:leading-8 prose-headings:uppercase prose-headings:text-stone-900 prose-strong:text-stone-900">
                <div dangerouslySetInnerHTML={{ __html: document.content }} />
              </div>
            ) : (
              <div className="border border-stone-300 bg-stone-50 p-6 text-center">
                <p className="font-black uppercase text-stone-800">
                  Documento disponível em PDF
                </p>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  Esta publicação não possui corpo textual no portal. Consulte o
                  arquivo oficial anexado abaixo.
                </p>
              </div>
            )}

            {document.attachment_url && (
              <div className="mt-10 border border-[#526534]/40 bg-[#f3f4ed]">
                <div className="border-b border-[#526534]/30 px-5 py-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center border border-[#526534]/40 bg-white">
                        <Paperclip className="h-5 w-5 text-[#3f4f24]" />
                      </div>

                      <div>
                        <h3 className="font-black uppercase text-[#2f3d20]">
                          Anexo oficial
                        </h3>
                        <p className="mt-1 text-sm text-stone-600">
                          Este documento possui um arquivo PDF vinculado.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={document.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 border border-[#3f4f24] bg-white px-4 py-2 text-sm font-black uppercase tracking-[0.12em] text-[#3f4f24] transition hover:bg-[#eef0e7]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Abrir
                      </a>

                      <a
                        href={document.attachment_url}
                        download
                        className="inline-flex items-center gap-2 bg-[#3f4f24] px-4 py-2 text-sm font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#526534]"
                      >
                        <Download className="h-4 w-4" />
                        Baixar
                      </a>
                    </div>
                  </div>
                </div>

                <div className="bg-stone-200 p-3">
                  <iframe
                    src={document.attachment_url}
                    className="h-[620px] w-full border border-stone-300 bg-white"
                    title={`PDF - ${document.title}`}
                  />
                </div>
              </div>
            )}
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

            <h3 className="mt-3 text-lg font-black uppercase text-stone-900">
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
              Publicação disponibilizada para consulta pública no portal oficial
              do Exército Brasileiro Nova Era.
            </p>
          </div>

          {document.attachment_url && (
            <div className="border border-[#526534]/40 bg-[#eef0e7] p-5">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526534]">
                Arquivo vinculado
              </p>

              <a
                href={document.attachment_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 bg-[#3f4f24] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white transition hover:bg-[#526534]"
              >
                <ExternalLink className="h-4 w-4" />
                Consultar PDF
              </a>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}