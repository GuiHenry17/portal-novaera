import Link from "next/link";
import { BookOpen, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function PublicLegislationPage() {
  const supabase = await createClient();

  const { data: page, error } = await supabase
    .from("site_pages")
    .select("title, content, updated_at")
    .eq("slug", "legislacao-oficial")
    .single();

  if (error) throw new Error(error.message);

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900">
      <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
              <BookOpen className="h-6 w-6 text-[#d6c071]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d6c071]">
                Exército Brasileiro Nova Era
              </p>
              <h1 className="text-lg font-black uppercase">Portal Institucional</h1>
            </div>
          </Link>
        </div>
      </header>

      <section className="border-b border-stone-300 bg-[#e8e2d2]">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-[#526534]">
            Norma geral
          </p>

          <h2 className="mt-3 max-w-4xl text-4xl font-black uppercase leading-tight md:text-5xl">
            {page.title}
          </h2>

          <div className="mt-5 h-1 w-28 bg-[#526534]" />

          <p className="mt-6 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-stone-600">
            <CalendarDays className="h-4 w-4" />
            Atualizado em {new Date(page.updated_at).toLocaleDateString("pt-BR")}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <article className="border border-stone-300 bg-white p-6 shadow-sm md:p-10">
          <div className="prose max-w-none prose-stone prose-p:leading-8 prose-headings:uppercase prose-headings:text-stone-900">
            <div dangerouslySetInnerHTML={{ __html: page.content }} />
          </div>
        </article>
      </section>
    </main>
  );
}