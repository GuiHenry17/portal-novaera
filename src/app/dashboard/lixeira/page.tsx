import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Gavel,
  Megaphone,
  Newspaper,
  RefreshCcw,
  ScrollText,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { restoreTrashItem } from "./actions";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import { canAccessTrash } from "@/lib/permissions";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

type TrashItem = {
  id: string;
  type: "document" | "decree" | "announcement" | "news" | "verdict";
  title: string;
  subtitle?: string;
  deletedAt: string;
  createdAt: string;
  status: string;
};

const typeStyles: Record<
  TrashItem["type"],
  {
    icon: typeof FileText;
    label: string;
    className: string;
  }
> = {
  document: {
    icon: FileText,
    label: "Documento",
    className: "border-blue-800/60 bg-blue-950/40 text-blue-300",
  },
  decree: {
    icon: ScrollText,
    label: "Decreto",
    className: "border-purple-800/60 bg-purple-950/40 text-purple-300",
  },
  announcement: {
    icon: Megaphone,
    label: "Comunicado",
    className: "border-yellow-800/60 bg-yellow-950/40 text-yellow-300",
  },
  news: {
    icon: Newspaper,
    label: "Jornal",
    className: "border-green-800/60 bg-green-950/40 text-green-300",
  },
  verdict: {
    icon: Gavel,
    label: "STM",
    className: "border-red-800/60 bg-red-950/40 text-red-300",
  },
};

function sortTrashItems(items: TrashItem[]) {
  return items.sort((a, b) => {
    return new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime();
  });
}

export default async function TrashPage() {
  const { supabase } = await requireDashboardPermission(canAccessTrash);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.status !== "ativo") {
    redirect("/login");
  }

  if (!["governo_federal", "administrador"].includes(profile.role)) {
    redirect("/dashboard");
  }

  const [
    documentsResult,
    decreesResult,
    announcementsResult,
    newsResult,
    verdictsResult,
  ] = await Promise.all([
    supabase
      .from("documents")
      .select("id, title, category, status, deleted_at, created_at")
      .not("deleted_at", "is", null)
      .order("deleted_at", { ascending: false }),

    supabase
      .from("decrees")
      .select("id, number, title, status, deleted_at, created_at")
      .not("deleted_at", "is", null)
      .order("deleted_at", { ascending: false }),

    supabase
      .from("announcements")
      .select("id, title, status, deleted_at, created_at")
      .not("deleted_at", "is", null)
      .order("deleted_at", { ascending: false }),

    supabase
      .from("news")
      .select("id, title, category, status, deleted_at, created_at")
      .not("deleted_at", "is", null)
      .order("deleted_at", { ascending: false }),

    supabase
      .from("verdicts")
      .select(
        "id, case_number, accused, accused_rank, status, deleted_at, created_at"
      )
      .not("deleted_at", "is", null)
      .order("deleted_at", { ascending: false }),
  ]);

  if (documentsResult.error) {
    throw new Error(`Documentos: ${documentsResult.error.message}`);
  }

  if (decreesResult.error) {
    throw new Error(`Decretos: ${decreesResult.error.message}`);
  }

  if (announcementsResult.error) {
    throw new Error(`Comunicados: ${announcementsResult.error.message}`);
  }

  if (newsResult.error) {
    throw new Error(`Jornal: ${newsResult.error.message}`);
  }

  if (verdictsResult.error) {
    throw new Error(`STM: ${verdictsResult.error.message}`);
  }

  const documents: TrashItem[] =
    documentsResult.data?.map((item) => ({
      id: item.id,
      type: "document",
      title: item.title,
      subtitle: item.category || "Documento institucional",
      status: item.status,
      deletedAt: item.deleted_at,
      createdAt: item.created_at,
    })) || [];

  const decrees: TrashItem[] =
    decreesResult.data?.map((item) => ({
      id: item.id,
      type: "decree",
      title: item.title,
      subtitle: `Decreto nº ${item.number}`,
      status: item.status,
      deletedAt: item.deleted_at,
      createdAt: item.created_at,
    })) || [];

  const announcements: TrashItem[] =
    announcementsResult.data?.map((item) => ({
      id: item.id,
      type: "announcement",
      title: item.title,
      subtitle: "Comunicado oficial",
      status: item.status,
      deletedAt: item.deleted_at,
      createdAt: item.created_at,
    })) || [];

  const news: TrashItem[] =
    newsResult.data?.map((item) => ({
      id: item.id,
      type: "news",
      title: item.title,
      subtitle: item.category || "Matéria jornalística",
      status: item.status,
      deletedAt: item.deleted_at,
      createdAt: item.created_at,
    })) || [];

  const verdicts: TrashItem[] =
    verdictsResult.data?.map((item) => ({
      id: item.id,
      type: "verdict",
      title: item.case_number,
      subtitle: item.accused
        ? `${item.accused_rank || "Patente não informada"} • ${item.accused}`
        : "Réu não informado",
      status: item.status,
      deletedAt: item.deleted_at,
      createdAt: item.created_at,
    })) || [];

  const trashItems = sortTrashItems([
    ...documents,
    ...decrees,
    ...announcements,
    ...news,
    ...verdicts,
  ]);

  const totalItems = trashItems.length;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-red-900/40 bg-gradient-to-br from-zinc-950 via-red-950/20 to-zinc-900">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-bold text-red-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao dashboard
          </Link>

          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-700/60 bg-red-950/60">
                <Trash2 className="h-7 w-7 text-red-300" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.35em] text-red-300">
                Recuperação de conteúdo
              </p>

              <h1 className="mt-3 text-4xl font-black">Lixeira Global</h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                Conteúdos removidos ficam preservados aqui. Restaure itens
                importantes sem precisar acessar diretamente o banco de dados.
              </p>
            </div>

            <div className="rounded-2xl border border-red-900/50 bg-red-950/20 p-4">
              <div className="flex gap-3">
                <ShieldAlert className="mt-1 h-5 w-5 text-red-300" />

                <p className="max-w-md text-sm leading-6 text-red-100/80">
                  Esta área não apaga permanentemente nada. Ela existe para
                  impedir perda acidental ou maliciosa de conteúdo.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Itens removidos
              </p>

              <p className="mt-2 text-2xl font-black text-red-300">
                {totalItems}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Acesso
              </p>

              <p className="mt-2 font-bold text-zinc-100">Governo/Admin</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
                Modo
              </p>

              <p className="mt-2 font-bold text-green-300">
                Restauração segura
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        {trashItems.length ? (
          <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70">
            <div className="grid grid-cols-12 border-b border-zinc-800 px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
              <div className="col-span-2">Tipo</div>
              <div className="col-span-5">Conteúdo</div>
              <div className="col-span-2">Removido em</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1 text-right">Ação</div>
            </div>

            {trashItems.map((item) => {
              const style = typeStyles[item.type];
              const Icon = style.icon;

              return (
                <div
                  key={`${item.type}-${item.id}`}
                  className="grid grid-cols-12 items-center border-b border-zinc-800/70 px-5 py-5 last:border-b-0 hover:bg-zinc-900"
                >
                  <div className="col-span-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${style.className}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {style.label}
                    </span>
                  </div>

                  <div className="col-span-5">
                    <h2 className="font-bold text-zinc-100">{item.title}</h2>

                    {item.subtitle && (
                      <p className="mt-1 text-sm text-zinc-500">
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="col-span-2 text-sm text-zinc-500">
                    {new Date(item.deletedAt).toLocaleString("pt-BR")}
                  </div>

                  <div className="col-span-2">
                    <span className="rounded-full border border-red-800/60 bg-red-950/40 px-3 py-1 text-xs font-bold text-red-300">
                      {item.status}
                    </span>
                  </div>

                  <div className="col-span-1 flex justify-end">
                    <form
                      action={restoreTrashItem.bind(null, item.type, item.id)}
                    >
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-xl border border-green-800 p-2 text-green-300 transition hover:bg-green-950/40"
                        title="Restaurar item"
                      >
                        <RefreshCcw className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 px-6 py-20 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl border border-green-800/60 bg-green-950/40">
              <Trash2 className="h-8 w-8 text-green-300" />
            </div>

            <h2 className="text-2xl font-black">Lixeira vazia</h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400">
              Nenhum conteúdo removido foi encontrado. Quando documentos,
              decretos, comunicados, matérias ou veredictos forem removidos,
              eles aparecerão aqui para restauração.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}