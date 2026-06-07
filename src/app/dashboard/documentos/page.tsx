import Link from "next/link";
import { FileText, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import {
  canManageOfficialContent,
  canOverrideContent,
  type Role,
} from "@/lib/permissions";
import { softDeleteDocument } from "./actions";

function canDeleteOfficial(role?: Role) {
  return [
    "estado_maior",
    "alto_comando",
    "governo_federal",
    "administrador",
  ].includes(role ?? "");
}

export default async function DocumentsDashboardPage() {
  const { supabase, user, profile } = await requireDashboardPermission(
    canManageOfficialContent
  );

  const { data: documents, error } = await supabase
    .from("documents")
    .select(
      "id, title, category, status, featured, author_id, created_at, updated_at"
    )
    .is("deleted_at", null)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const canDelete = canDeleteOfficial(profile.role);
  const canOverride = canOverrideContent(profile.role);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <Link href="/dashboard" className="text-sm font-bold text-green-400">
            ← Voltar ao dashboard
          </Link>

          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
                <FileText className="h-7 w-7 text-green-400" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
                Gestão documental
              </p>

              <h1 className="mt-3 text-4xl font-black">Documentos</h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                Gerencie documentos oficiais, regimentos, manuais e materiais
                institucionais.
              </p>
            </div>

            <Link
              href="/dashboard/documentos/novo"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-5 py-3 font-bold text-white transition hover:bg-green-500"
            >
              <Plus className="h-5 w-5" />
              Novo documento
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
          <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3">
            <Search className="h-5 w-5 text-zinc-500" />

            <input
              placeholder="Pesquisar documentos..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/70">
          <div className="grid grid-cols-12 border-b border-zinc-800 px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">
            <div className="col-span-4">Documento</div>
            <div className="col-span-2">Categoria</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Destaque</div>
            <div className="col-span-2 text-right">Ações</div>
          </div>

          {documents?.length ? (
            documents.map((document) => {
              const canEdit = document.author_id === user.id || canOverride;

              return (
                <div
                  key={document.id}
                  className="grid grid-cols-12 items-center border-b border-zinc-800/70 px-5 py-5 last:border-b-0 hover:bg-zinc-900"
                >
                  <div className="col-span-4">
                    <h2 className="font-bold text-zinc-100">
                      {document.title}
                    </h2>

                    <p className="mt-1 text-sm text-zinc-500">
                      Atualizado em{" "}
                      {new Date(document.updated_at).toLocaleDateString(
                        "pt-BR"
                      )}
                    </p>
                  </div>

                  <div className="col-span-2 text-sm text-zinc-400">
                    {document.category}
                  </div>

                  <div className="col-span-2">
                    <span className="rounded-full border border-green-800/60 bg-green-950/40 px-3 py-1 text-xs font-bold text-green-300">
                      {document.status}
                    </span>
                  </div>

                  <div className="col-span-2">
                    {document.featured ? (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-yellow-300">
                        <Star className="h-4 w-4" />
                        Sim
                      </span>
                    ) : (
                      <span className="text-sm text-zinc-500">Não</span>
                    )}
                  </div>

                  <div className="col-span-2 flex justify-end gap-2">
                    {canEdit && (
                      <Link
                        href={`/dashboard/documentos/${document.id}/editar`}
                        className="rounded-xl border border-zinc-800 p-2 text-zinc-500 transition hover:border-blue-800 hover:bg-blue-950/30 hover:text-blue-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                    )}

                    {canDelete && (
                      <form action={softDeleteDocument.bind(null, document.id)}>
                        <button
                          type="submit"
                          className="rounded-xl border border-zinc-800 p-2 text-zinc-500 transition hover:border-red-800 hover:bg-red-950/30 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-5 py-16 text-center">
              <p className="font-bold text-zinc-300">
                Nenhum documento cadastrado.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}