import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  Gavel,
  Landmark,
  Megaphone,
  Newspaper,
  Scale,
  ScrollText,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const quickAccess = [
  {
    title: "Documentos",
    href: "/documentos",
    description: "Regimentos, manuais, protocolos e materiais institucionais.",
    icon: FileText,
  },
  {
    title: "Decretos",
    href: "/decretos",
    description: "Atos oficiais publicados pela administração da comunidade.",
    icon: ScrollText,
  },
  {
    title: "Comunicados",
    href: "/comunicados",
    description: "Avisos públicos e informes institucionais.",
    icon: Megaphone,
  },
  {
    title: "Legislação Oficial",
    href: "/legislacao",
    description: "Normas gerais em vigor no Exército Brasileiro Nova Era.",
    icon: BookOpen,
  },
  {
    title: "Código Penal Militar",
    href: "/cpm",
    description: "Base disciplinar e penal aplicada à organização.",
    icon: Scale,
  },
  {
    title: "Jornal",
    href: "/jornal",
    description: "Matérias, registros jornalísticos e publicações informativas.",
    icon: Newspaper,
  },
];

export default async function HomePage() {
  const supabase = await createClient();

  const { data: documents } = await supabase
    .from("documents")
    .select("id, title, slug, category, summary, published_at, created_at")
    .eq("status", "publicado")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(3);

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900">
      <header className="border-b-4 border-[#3f4f24] bg-[#1f2a16] text-stone-100">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center border-2 border-[#b6a15b] bg-[#2f3d20]">
                <Shield className="h-6 w-6 text-[#d6c071]" />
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
              <Link href="/comunicados" className="hover:text-[#d6c071]">
                Comunicados
              </Link>
              <Link href="/jornal" className="hover:text-[#d6c071]">
                Jornal
              </Link>
              <Link href="/login" className="text-[#d6c071]">
                Área Restrita
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <section className="border-b border-stone-300 bg-[#e8e2d2]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.32em] text-[#526534]">
              Comando • Disciplina • Organização
            </p>

            <h2 className="mt-4 max-w-4xl text-4xl font-black uppercase leading-tight md:text-6xl">
              Exército Brasileiro Nova Era
            </h2>

            <div className="mt-6 h-1 w-32 bg-[#526534]" />

            <p className="mt-7 max-w-3xl text-base leading-8 text-stone-700">
              Portal público destinado à consulta de documentos, decretos,
              comunicados, legislação, veredictos e publicações oficiais da
              comunidade.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/documentos"
                className="inline-flex items-center justify-center gap-2 bg-[#3f4f24] px-6 py-3 text-sm font-black uppercase tracking-[0.14em] text-white transition hover:bg-[#526534]"
              >
                Consultar acervo
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/cpm"
                className="inline-flex items-center justify-center border border-[#3f4f24] bg-stone-100 px-6 py-3 text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] transition hover:bg-[#eef0e7]"
              >
                Código Penal Militar
              </Link>
            </div>
          </div>

          <div className="border border-stone-300 bg-stone-50 p-6 shadow-sm">
            <div className="border-b border-stone-300 pb-4">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
                Registro institucional
              </p>
              <h3 className="mt-2 text-2xl font-black uppercase">
                Portal Oficial
              </h3>
            </div>

            <div className="grid gap-4 py-5 sm:grid-cols-2">
              <div className="border border-stone-300 bg-white p-4">
                <Landmark className="h-7 w-7 text-[#3f4f24]" />
                <p className="mt-3 text-sm font-black uppercase">
                  Governo Federal
                </p>
                <p className="mt-1 text-xs leading-5 text-stone-600">
                  Publicações administrativas e normativas.
                </p>
              </div>

              <div className="border border-stone-300 bg-white p-4">
                <Gavel className="h-7 w-7 text-[#3f4f24]" />
                <p className="mt-3 text-sm font-black uppercase">
                  Tribunal Militar
                </p>
                <p className="mt-1 text-xs leading-5 text-stone-600">
                  Veredictos e registros oficiais.
                </p>
              </div>
            </div>

            <p className="border-t border-stone-300 pt-4 text-sm leading-7 text-stone-600">
              As informações publicadas neste portal são disponibilizadas para
              consulta pública e organização institucional da comunidade.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 border-b border-stone-300 pb-4">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
            Acesso rápido
          </p>
          <h3 className="mt-1 text-2xl font-black uppercase">
            Áreas do portal
          </h3>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {quickAccess.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group border border-stone-300 bg-white p-6 shadow-sm transition hover:border-[#526534] hover:shadow-md"
              >
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center border border-[#526534]/40 bg-[#eef0e7]">
                    <Icon className="h-6 w-6 text-[#3f4f24]" />
                  </div>

                  <ArrowRight className="h-5 w-5 text-stone-400 transition group-hover:translate-x-1 group-hover:text-[#3f4f24]" />
                </div>

                <h4 className="text-lg font-black uppercase">{item.title}</h4>

                <p className="mt-3 text-sm leading-7 text-stone-600">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-stone-300 bg-[#e8e2d2]">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="mb-6 flex flex-col gap-3 border-b border-stone-300 pb-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#526534]">
                Últimas publicações
              </p>
              <h3 className="mt-1 text-2xl font-black uppercase">
                Documentos recentes
              </h3>
            </div>

            <Link
              href="/documentos"
              className="text-sm font-black uppercase tracking-[0.14em] text-[#3f4f24] hover:underline"
            >
              Ver todos →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {documents?.length ? (
              documents.map((document) => (
                <Link
                  key={document.id}
                  href={`/documentos/${document.slug}`}
                  className="border border-stone-300 bg-white p-5 shadow-sm transition hover:border-[#526534] hover:shadow-md"
                >
                  <span className="inline-block border border-[#526534]/30 bg-[#eef0e7] px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#3f4f24]">
                    {document.category}
                  </span>

                  <h4 className="mt-4 line-clamp-2 text-lg font-black uppercase leading-7">
                    {document.title}
                  </h4>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
                    {document.summary ||
                      "Documento oficial disponível para consulta pública."}
                  </p>

                  <div className="mt-5 flex items-center gap-2 border-t border-stone-200 pt-4 text-xs font-bold uppercase tracking-[0.12em] text-stone-500">
                    <CalendarDays className="h-4 w-4" />
                    {new Date(
                      document.published_at || document.created_at
                    ).toLocaleDateString("pt-BR")}
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full border border-stone-300 bg-white p-8 text-center">
                <p className="font-black uppercase text-stone-800">
                  Nenhum documento publicado ainda
                </p>
                <p className="mt-2 text-sm text-stone-600">
                  As publicações recentes aparecerão aqui.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-[#1f2a16] text-stone-300">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex flex-col gap-4 border-b border-[#3f4f24] pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-[#d6c071]">
                Exército Brasileiro Nova Era
              </p>
              <p className="mt-2 text-sm text-stone-400">
                Portal institucional público da comunidade.
              </p>
            </div>

            <Link
              href="/login"
              className="text-sm font-black uppercase tracking-[0.14em] text-[#d6c071] hover:underline"
            >
              Área administrativa
            </Link>
          </div>

          <p className="pt-6 text-xs leading-6 text-stone-500">
            Este portal é destinado ao roleplay Exército Brasileiro Nova Era no
            Roblox e organiza publicações oficiais da comunidade. Desvinculado de qualquer entidade real, é um ambiente ficcional para fins de entretenimento e imersão dos membros. As informações aqui contidas são parte do universo roleplay e não possuem validade ou relação com instituições reais. Consulte os documentos oficiais para informações precisas sobre as normas e regulamentos oficiais.
          </p><br>
          </br>
          <p className="pt-6 text-xs leading-6 text-stone-500">
            Exército Nova Era © {new Date().getFullYear()}. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </main>
  );
}