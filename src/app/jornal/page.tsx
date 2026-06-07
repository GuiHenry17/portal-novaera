import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    Newspaper,
    Search,
    Star,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { FeaturedNewsCarousel } from "@/components/public/FeaturedNewsCarrousel";

type PageProps = {
    searchParams: Promise<{
        q?: string;
    }>;
};

export default async function PublicNewsPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const query = params.q?.trim() || "";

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

    let request = supabase
        .from("news")
        .select(
            "id, title, subtitle, summary, slug, category, cover_image, featured, published_at, created_at"
        )
        .in("status", canManageNews ? ["publicado", "rascunho", "arquivado"] : ["publicado"])
        .is("deleted_at", null)
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

    if (query) {
        request = request.or(
            `title.ilike.%${query}%,subtitle.ilike.%${query}%,summary.ilike.%${query}%,category.ilike.%${query}%`
        );
    }

    const { data: news, error } = await request;

    if (error) throw new Error(error.message);

    const featuredItems = news?.filter((item) => item.featured).slice(0, 5) || [];
    const otherNews = news || [];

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
                                <h1 className="text-lg font-black uppercase">
                                    Jornal Oficial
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
                            <Link href="/jornal" className="text-[#d6c071]">
                                Jornal
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            <section className="border-b border-stone-300 bg-[#e8e2d2]">
                <div className="mx-auto max-w-7xl px-6 py-12">
                    <p className="mb-3 text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
                        Imprensa oficial
                    </p>

                    <h2 className="max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
                        Jornal do Exército Brasileiro Nova Era
                    </h2>

                    <div className="mt-5 h-1 w-28 bg-[#526534]" />

                    <p className="mt-6 max-w-3xl text-base leading-8 text-stone-700">
                        Notícias, matérias, registros institucionais, eventos, operações e
                        publicações informativas da comunidade.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-6 py-10">
                <form className="mb-8 border border-stone-300 bg-white p-5 shadow-sm">
                    <label className="mb-2 block text-sm font-black uppercase tracking-[0.18em] text-[#3f4f24]">
                        Pesquisa jornalística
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

                <FeaturedNewsCarousel items={featuredItems} />

                <div className="mb-5 flex flex-col gap-2 border-b border-stone-300 pb-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
                            Publicações
                        </p>
                        <h3 className="mt-1 text-2xl font-black uppercase">
                            {query ? `Busca por "${query}"` : "Matérias recentes"}
                        </h3>
                    </div>

                    <p className="text-sm font-semibold text-stone-600">
                        {news?.length || 0} matéria(s)
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {otherNews.length ? (
                        otherNews.map((item) => (
                            <Link
                                key={item.id}
                                href={`/jornal/${item.slug}`}
                                className="group overflow-hidden border border-stone-300 bg-white shadow-sm transition hover:border-[#526534] hover:shadow-md"
                            >
                                <div className="h-48 bg-stone-300">
                                    {item.cover_image ? (
                                        <img
                                            src={item.cover_image}
                                            alt={item.title}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center bg-[#d8d0bd]">
                                            <Newspaper className="h-10 w-10 text-[#3f4f24]" />
                                        </div>
                                    )}
                                </div>

                                <div className="p-5">
                                    <span className="inline-block border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#3f4f24]">
                                        {item.category}
                                    </span>

                                    <h4 className="mt-4 line-clamp-2 text-lg font-black uppercase leading-7">
                                        {item.title}
                                    </h4>

                                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
                                        {item.summary || item.subtitle || "Matéria oficial disponível."}
                                    </p>

                                    <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-4">
                                        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-stone-500">
                                            <CalendarDays className="h-4 w-4" />
                                            {new Date(
                                                item.published_at || item.created_at
                                            ).toLocaleDateString("pt-BR")}
                                        </span>

                                        <ArrowRight className="h-5 w-5 text-stone-400 transition group-hover:translate-x-1 group-hover:text-[#3f4f24]" />
                                    </div>
                                </div>
                            </Link>
                        ))
                    ) : !news?.length ? (
                        <div className="col-span-full border border-stone-300 bg-white px-6 py-16 text-center shadow-sm">
                            <p className="text-lg font-black uppercase text-stone-800">
                                Nenhuma matéria encontrada
                            </p>
                            <p className="mt-2 text-sm text-stone-600">
                                Tente pesquisar outro termo ou volte mais tarde.
                            </p>
                        </div>
                    ) : null}
                </div>
            </section>
        </main>
    );
}