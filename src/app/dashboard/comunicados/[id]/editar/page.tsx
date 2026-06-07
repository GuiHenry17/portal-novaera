import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Megaphone } from "lucide-react";
import { requireDashboardPermission } from "@/lib/dashboard-guard";
import {
  canManageOfficialContent,
  canOverrideContent,
} from "@/lib/permissions";
import { updateAnnouncement } from "../../actions";
import { AnnouncementForm } from "@/components/forms/AnnouncementForm";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditAnnouncementPage({ params }: Props) {
  const { id } = await params;

  const { supabase, user, profile } = await requireDashboardPermission(
    canManageOfficialContent
  );

  const { data: announcement } = await supabase
    .from("announcements")
    .select("*")
    .eq("id", id)
    .single();

  if (!announcement) notFound();

  const canEdit =
    announcement.author_id === user.id || canOverrideContent(profile.role);

  if (!canEdit) {
    redirect("/dashboard/comunicados");
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Link
            href="/dashboard/comunicados"
            className="text-sm font-bold text-green-400"
          >
            ← Voltar para comunicados
          </Link>

          <div className="mt-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
              <Megaphone className="h-7 w-7 text-green-400" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
              Edição
            </p>

            <h1 className="mt-3 text-4xl font-black">Editar comunicado</h1>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <AnnouncementForm
          action={updateAnnouncement.bind(null, announcement.id)}
          submitLabel="Salvar Alterações"
          defaultValues={{
            title: announcement.title,
            slug: announcement.slug,
            content: announcement.content,
            pinned: announcement.pinned,
            status: announcement.status,
          }}
        />
      </section>
    </main>
  );
}