import Link from "next/link";
import { notFound } from "next/navigation";
import { Gavel } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { updateVerdict } from "../../actions";
import { VerdictForm } from "@/components/forms/VerdictForm";
import { redirect } from "next/navigation";
import { canManageVerdicts, type Role } from "@/lib/permissions";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditVerdictPage({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    profile.status !== "ativo" ||
    !canManageVerdicts(profile.role as Role)
  ) {
    redirect("/dashboard");
  }

  const { data: verdict } = await supabase
    .from("verdicts")
    .select("*")
    .eq("id", id)
    .single();

  if (!verdict) notFound();

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <Link href="/dashboard/veredictos" className="text-sm font-bold text-green-400">
            ← Voltar para veredictos
          </Link>

          <div className="mt-8">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
              <Gavel className="h-7 w-7 text-green-400" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
              Edição
            </p>

            <h1 className="mt-3 text-4xl font-black">Editar veredicto</h1>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <VerdictForm
          action={updateVerdict.bind(null, verdict.id)}
          submitLabel="Salvar Alterações"
          defaultValues={{
            case_number: verdict.case_number,
            accused: verdict.accused,
            accused_rank: verdict.accused_rank,
            content: verdict.content,
            status: verdict.status,
          }}
        />
      </section>
    </main>
  );
}