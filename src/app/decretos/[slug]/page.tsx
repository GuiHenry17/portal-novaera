import Link from "next/link";
import { notFound } from "next/navigation";
import {
    CalendarDays,
    Download,
    ExternalLink,
    FileText,
    Paperclip,
    ScrollText,
    Shield,
    UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
    params: Promise<{
        slug: string;
    }>;
};

export default async function PublicDecreePage({ params }: PageProps) {
    const { slug } = await params;

    const supabase = await createClient();

    const { data: decree, error } = await supabase
        .from("decrees")
        .select(
            `
      id,
      number,
      title,
      slug,
      content,
      attachment_url,
      effective_date,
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

    if (error || !decree) notFound();

    const author = Array.isArray(decree.profiles)
        ? decree.profiles[0]
        : decree.profiles;

    return (
        <main className="min-h-screen bg-stone-100 text-stone-900">
            <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
                <div className="mx-auto max-w-7xl px-6 py-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
                                <ScrollText className="h-6 w-6 text-[#d6c071]" />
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
                            <Link href="/decretos" className="text-[#d6c071]">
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
                        href="/decretos"
                        className="text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] hover:underline"
                    >
                        ← Voltar para decretos
                    </Link>

                    <div className="mt-8 max-w-5xl">
                        <div className="mb-4 flex flex-wrap gap-3">
                            <span className="inline-flex items-center gap-2 border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                                Decreto nº {decree.number}
                            </span>

                            <span className="inline-flex items-center gap-2 border border-stone-300 bg-stone-100 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-stone-600">
                                <CalendarDays className="h-3.5 w-3.5" />
                                {new Date(
                                    decree.published_at || decree.created_at
                                ).toLocaleDateString("pt-BR")}
                            </span>
                        </div>

                        <p className="text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
                            Ato normativo oficial
                        </p>

                        <h2 className="mt-3 max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
                            {decree.title}
                        </h2>

                        <div className="mt-5 h-1 w-28 bg-[#526534]" />

                        <p className="mt-6 max-w-4xl text-base leading-8 text-stone-700">
                            Vigência:{" "}
                            <strong>
                                {decree.effective_date
                                    ? new Date(decree.effective_date).toLocaleDateString("pt-BR")
                                    : "não informada"}
                            </strong>
                        </p>
                    </div>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_320px]">
                <article className="border border-stone-300 bg-white shadow-sm">
                    <div className="border-b border-stone-300 bg-stone-50 px-6 py-4">
                        <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
                            Conteúdo do decreto
                        </p>
                    </div>

                    <div className="p-6 md:p-9">
                        {decree.content ? (
                            <div className="prose max-w-none prose-stone prose-p:leading-8 prose-headings:uppercase prose-headings:text-stone-900 prose-strong:text-stone-900">
                                <div dangerouslySetInnerHTML={{ __html: decree.content }} />
                            </div>
                        ) : (
                            <div className="border border-stone-300 bg-stone-50 p-6 text-center">
                                <p className="font-black uppercase text-stone-800">
                                    Decreto disponível em PDF
                                </p>
                                <p className="mt-2 text-sm leading-6 text-stone-600">
                                    Consulte o arquivo oficial anexado abaixo.
                                </p>
                            </div>
                        )}

                        {decree.attachment_url && (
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
                                                    Este decreto possui um PDF vinculado.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <a
                                                href={decree.attachment_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-2 border border-[#3f4f24] bg-white px-4 py-2 text-sm font-black uppercase tracking-[0.12em] text-[#3f4f24] transition hover:bg-[#eef0e7]"
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                                Abrir
                                            </a>

                                            <a
                                                href={decree.attachment_url}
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
                                    {decree.attachment_url.match(/\.(png|jpg|jpeg|webp)$/i) ? (
                                        <img
                                            src={decree.attachment_url}
                                            alt={`Anexo - ${decree.title}`}
                                            className="max-h-[700px] w-full object-contain border border-stone-300 bg-white"
                                        />
                                    ) : (
                                        <iframe
                                            src={decree.attachment_url}
                                            className="h-[620px] w-full border border-stone-300 bg-white"
                                            title={`Anexo - ${decree.title}`}
                                        />
                                    )}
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

                        <h3 className="mt-3 text-lg font-black uppercase">
                            {author?.name || "Autor institucional"}
                        </h3>

                        <p className="mt-1 text-sm font-semibold text-stone-700">
                            {author?.rank || "Cargo não informado"}
                        </p>

                        {author?.department && (
                            <p className="mt-1 text-sm text-stone-600">{author.department}</p>
                        )}
                    </div>

                    <div className="border border-stone-300 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#526534]/40 bg-[#eef0e7]">
                            <Shield className="h-6 w-6 text-[#3f4f24]" />
                        </div>

                        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526534]">
                            Validade institucional
                        </p>

                        <p className="mt-3 text-sm leading-7 text-stone-600">
                            Decreto publicado no portal oficial para consulta pública.
                        </p>
                    </div>
                </aside>
            </section>
        </main>
    );
}