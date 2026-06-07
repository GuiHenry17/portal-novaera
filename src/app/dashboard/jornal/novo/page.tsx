import Link from "next/link";
import { Newspaper } from "lucide-react";
import { createNews } from "../actions";
import { createClient } from "@/lib/supabase/server";
import { NewsForm } from "@/components/forms/NewsForm";
import { redirect } from "next/navigation";
import { canManageNews, type Role } from "@/lib/permissions";

export default async function NewNewsPage() {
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
        !canManageNews(profile.role as Role)
    ) {
        redirect("/dashboard");
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100">
            <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
                <div className="mx-auto max-w-5xl px-6 py-10">
                    <Link href="/dashboard/jornal" className="text-sm font-bold text-green-400">
                        ← Voltar para jornal
                    </Link>

                    <div className="mt-8">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
                            <Newspaper className="h-7 w-7 text-green-400" />
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
                            Nova publicação
                        </p>

                        <h1 className="mt-3 text-4xl font-black">Criar matéria</h1>
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-6 py-10">
                <NewsForm action={createNews} />
            </section>
        </main>
    );
}