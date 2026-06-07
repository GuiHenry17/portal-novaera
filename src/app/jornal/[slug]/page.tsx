import Link from "next/link";
import { notFound } from "next/navigation";
import {
    CalendarDays,
    Newspaper,
    Shield,
    Star,
    UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
    params: Promise<{
        slug: string;
    }>;
};

export default async function PublicNewsArticlePage({ params }: PageProps) {
    const { slug } = await params;

    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    let canManageNews = false;

    if (user) {
        const { data: profile } = await supabase
            .from("profiles")
            .select("role, status")
            .eq("id", user.id)
            .single();

        canManageNews =
            profile?.status === "ativo" &&
            ["jornal", "governo_federal", "administrador"].includes(profile.role);
    }

    const { data: article, error } = await supabase
        .from("news")
        .select(
            `
      id,
      title,
      subtitle,
      summary,
      slug,
      content,
      category,
      cover_image,
      featured,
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
        .in("status", canManageNews ? ["publicado", "rascunho", "arquivado"] : ["publicado"])
        .is("deleted_at", null)
        .single();

    if (error || !article) notFound();

    const author = Array.isArray(article.profiles)
        ? article.profiles[0]
        : article.profiles;

    return (
        <main className="min-h-screen bg-stone-100 text-stone-900">
            <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
                <div className="mx-auto max-w-7xl px-6 py-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
                                <Newspaper className="h-6 w-6 text-[#d6c071]" />
                            </div>

                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d6c071]">
                                    Exército Brasileiro Nova Era
                                </p>
                                <h1 className="text-lg font-black uppercase">Jornal Oficial</h1>
                            </div>
                        </Link>

                        <nav className="flex flex-wrap gap-4 text-sm font-semibold text-stone-300">
                            <Link href="/documentos" className="hover:text-[#d6c071]">Documentos</Link>
                            <Link href="/decretos" className="hover:text-[#d6c071]">Decretos</Link>
                            <Link href="/comunicados" className="hover:text-[#d6c071]">Comunicados</Link>
                            <Link href="/jornal" className="text-[#d6c071]">Jornal</Link>
                        </nav>
                    </div>
                </div>
            </header>

            <section className="bg-[#e8e2d2]">
                <div className="mx-auto max-w-7xl px-6 py-8">
                    <Link
                        href="/jornal"
                        className="text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] hover:underline"
                    >
                        ← Voltar para o jornal
                    </Link>
                </div>

                <div className="mx-auto grid max-w-7xl gap-0 border-y border-stone-300 bg-white lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="h-[360px] bg-stone-300 lg:h-[560px]">
                        {article.cover_image ? (
                            <img
                                src={article.cover_image}
                                alt={article.title}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#d8d0bd]">
                                <Newspaper className="h-20 w-20 text-[#3f4f24]" />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col justify-center p-6 md:p-10">
                        <div className="mb-4 flex flex-wrap gap-3">
                            {article.featured && (
                                <span className="inline-flex items-center gap-2 border border-[#8a6f1f]/30 bg-[#f4ecd0] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#7a5f11]">
                                    <Star className="h-3.5 w-3.5" />
                                    Destaque
                                </span>
                            )}

                            <span className="inline-block border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-[#3f4f24]">
                                {article.category}
                            </span>
                        </div>

                        <p className="text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
                            Matéria jornalística
                        </p>

                        <h2 className="mt-3 text-4xl font-black uppercase leading-tight md:text-5xl">
                            {article.title}
                        </h2>

                        <div className="mt-5 h-1 w-28 bg-[#526534]" />

                        {article.subtitle && (
                            <p className="mt-6 text-lg font-semibold leading-8 text-stone-700">
                                {article.subtitle}
                            </p>
                        )}

                        <div className="mt-7 flex flex-wrap gap-4 border-t border-stone-200 pt-5 text-xs font-bold uppercase tracking-[0.12em] text-stone-500">
                            <span className="flex items-center gap-2">
                                <CalendarDays className="h-4 w-4" />
                                {new Date(article.published_at || article.created_at).toLocaleDateString("pt-BR")}
                            </span>

                            <span>
                                Por {author?.name || "Jornal Oficial"}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
                <article className="border border-stone-300 bg-white shadow-sm">
                    <div className="border-b border-stone-300 bg-stone-50 px-6 py-4">
                        <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
                            Desenvolvimento da matéria
                        </p>
                    </div>

                    <div className="p-6 md:p-10">
                        {article.summary && (
                            <div className="mb-8 border-l-4 border-[#3f4f24] bg-[#eef0e7] p-5">
                                <p className="text-base font-semibold leading-8 text-stone-700">
                                    {article.summary}
                                </p>
                            </div>
                        )}

                        <div className="prose max-w-none prose-stone prose-p:leading-8 prose-headings:uppercase prose-headings:text-stone-900 prose-strong:text-stone-900">
                            <div dangerouslySetInnerHTML={{ __html: article.content }} />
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
                            <p className="mt-1 text-sm text-stone-600">{author.department}</p>
                        )}
                    </div>

                    <div className="border border-stone-300 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center border border-[#526534]/40 bg-[#eef0e7]">
                            <Shield className="h-6 w-6 text-[#3f4f24]" />
                        </div>

                        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526534]">
                            Registro jornalístico
                        </p>

                        <p className="mt-3 text-sm leading-7 text-stone-600">
                            Matéria publicada pelo Jornal Oficial do Exército Brasileiro Nova Era.
                        </p>
                    </div>
                </aside>
            </section>
        </main>
    );
}