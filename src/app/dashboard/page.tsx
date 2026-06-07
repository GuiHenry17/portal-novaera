import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  BookOpen,
  FileText,
  Gavel,
  Megaphone,
  Newspaper,
  Scale,
  ScrollText,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const roleLabels: Record<string, string> = {
  oficiais_intermediarios: "Oficiais Intermediários",
  oficiais_superiores: "Oficiais Superiores",
  oficiais_generais: "Oficiais Generais",
  estado_maior: "Estado Maior do Exército",
  alto_comando: "Alto Comando",
  jornal: "Jornal",
  stm: "Superior Tribunal Militar",
  governo_federal: "Governo Federal",
  administrador: "Administrador",
  usuario: "Usuário",
};

const modules = [
  {
    title: "Documentos",
    description: "Gerencie regimentos, manuais e materiais institucionais.",
    href: "/dashboard/documentos",
    icon: FileText,
    allowed: [
      "oficiais_intermediarios",
      "oficiais_superiores",
      "oficiais_generais",
      "estado_maior",
      "alto_comando",
      "governo_federal",
      "administrador",
    ],
  },
  {
    title: "Decretos",
    description: "Crie e administre publicações normativas.",
    href: "/dashboard/decretos",
    icon: ScrollText,
    allowed: [
      "oficiais_intermediarios",
      "oficiais_superiores",
      "oficiais_generais",
      "estado_maior",
      "alto_comando",
      "governo_federal",
      "administrador",
    ],
  },
  {
    title: "Comunicados",
    description: "Publique avisos oficiais para a comunidade.",
    href: "/dashboard/comunicados",
    icon: Megaphone,
    allowed: [
      "oficiais_intermediarios",
      "oficiais_superiores",
      "oficiais_generais",
      "estado_maior",
      "alto_comando",
      "governo_federal",
      "administrador",
    ],
  },
  {
    title: "Jornal",
    description: "Controle matérias, notícias e publicações jornalísticas.",
    href: "/dashboard/jornal",
    icon: Newspaper,
    allowed: ["jornal", "governo_federal", "administrador"],
  },
  {
    title: "Veredictos",
    description: "Gerencie decisões do Superior Tribunal Militar.",
    href: "/dashboard/veredictos",
    icon: Gavel,
    allowed: ["stm", "governo_federal", "administrador"],
  },
  {
    title: "Legislação",
    description: "Edite o texto completo da Legislação Oficial.",
    href: "/dashboard/legislacao",
    icon: BookOpen,
    allowed: ["governo_federal", "administrador"],
  },
  {
    title: "Código Penal Militar",
    description: "Edite o texto completo do Código Penal Militar.",
    href: "/dashboard/cpm",
    icon: Scale,
    allowed: ["governo_federal", "administrador"],
  },
  {
    title: "Lixeira Global",
    description:
      "Restaure documentos, decretos, comunicados, matérias e veredictos removidos.",
    href: "/dashboard/lixeira",
    icon: Trash2,
    allowed: ["governo_federal", "administrador"],
  },
  {
    title: "Usuários",
    description: "Gerencie contas, cargos, setores e permissões.",
    href: "/dashboard/usuarios",
    icon: Users,
    allowed: ["administrador"],
  },
  {
    title: "Logs",
    description: "Acompanhe acessos, alterações e ações sensíveis.",
    href: "/dashboard/logs",
    icon: Activity,
    allowed: ["administrador"],
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("name, username, email, role, rank, department, status")
    .eq("id", user.id)
    .single();

  if (error || !profile || profile.status !== "ativo") {
    redirect("/login");
  }

  const visibleModules = modules.filter((module) =>
    module.allowed.includes(profile.role)
  );

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
                <Shield className="h-7 w-7 text-green-400" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
                Centro Administrativo
              </p>

              <h1 className="mt-3 text-3xl font-black md:text-5xl">
                Bem-vindo, {profile.name}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                Este painel concentra apenas os módulos liberados para sua
                função. A permissão visual aqui não substitui a proteção do
                banco de dados, mas evita que áreas indevidas apareçam para
                cargos errados.
              </p>
            </div>

            <LogoutButton />
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Cargo
              </p>

              <p className="mt-2 font-bold text-zinc-100">
                {profile.rank || "Não informado"}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Setor
              </p>

              <p className="mt-2 font-bold text-zinc-100">
                {profile.department || "Não informado"}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Permissão
              </p>

              <p className="mt-2 font-bold text-green-400">
                {roleLabels[profile.role] || profile.role}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black">Módulos disponíveis</h2>

            <p className="mt-2 text-sm text-zinc-400">
              Acesse somente as áreas liberadas para sua função.
            </p>
          </div>

          <Link
            href="/"
            className="hidden rounded-xl border border-zinc-800 px-4 py-2 text-sm font-bold text-zinc-300 transition hover:border-green-700 hover:text-green-300 md:inline-block"
          >
            Ver portal público
          </Link>
        </div>

        {visibleModules.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleModules.map((module) => {
              const Icon = module.icon;

              return (
                <Link
                  key={module.href}
                  href={module.href}
                  className="group rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-xl shadow-black/10 transition hover:-translate-y-1 hover:border-green-700 hover:bg-zinc-900"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-green-800/60 bg-green-950/40 transition group-hover:border-green-600">
                    <Icon className="h-6 w-6 text-green-400" />
                  </div>

                  <h3 className="text-xl font-black">{module.title}</h3>

                  <p className="mt-3 text-sm leading-6 text-zinc-400">
                    {module.description}
                  </p>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-8 text-center">
            <p className="font-bold text-zinc-300">
              Nenhum módulo disponível para sua função.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}