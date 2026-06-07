import Link from "next/link";
import { redirect } from "next/navigation";
import {
    ArrowLeft,
    CalendarDays,
    Mail,
    Save,
    Shield,
    UserCog,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { updateUserProfile } from "../actions";

type PageProps = {
    params: Promise<{
        id: string;
    }>;
};

const ROLES = [
    {
        value: "administrador",
        label: "Administrador",
    },
    {
        value: "governo_federal",
        label: "Governo Federal",
    },
    {
        value: "alto_comando",
        label: "Alto Comando",
    },
    {
        value: "estado_maior",
        label: "Estado Maior",
    },
    {
        value: "oficiais_generais",
        label: "Oficiais Generais",
    },
    {
        value: "oficiais_superiores",
        label: "Oficiais Superiores",
    },
    {
        value: "oficiais_intermediarios",
        label: "Oficiais Intermediários",
    },
    {
        value: "stm",
        label: "Superior Tribunal Militar",
    },
    {
        value: "jornal",
        label: "Jornal",
    },
    {
        value: "usuario",
        label: "Usuário comum",
    },
];

const STATUS = [
    {
        value: "ativo",
        label: "Ativo",
    },
    {
        value: "afastado",
        label: "Afastado",
    },
    {
        value: "suspenso",
        label: "Suspenso",
    },
];

export default async function UserEditPage({ params }: PageProps) {
    const { id } = await params;

    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: me } = await supabase
        .from("profiles")
        .select("role, status")
        .eq("id", user.id)
        .single();

    if (!me || me.status !== "ativo") {
        redirect("/login");
    }

    if (me.role !== "administrador") {
        redirect("/dashboard");
    }

    const { data: profile, error } = await supabase
        .from("profiles")
        .select(
            "id, name, username, email, role, rank, department, status, created_at, updated_at, last_login"
        )
        .eq("id", id)
        .single();

    if (error || !profile) {
        redirect("/dashboard/usuarios");
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100">
            <section className="border-b border-green-900/40 bg-gradient-to-br from-zinc-950 via-green-950/20 to-zinc-900">
                <div className="mx-auto max-w-5xl px-6 py-10">
                    <Link
                        href="/dashboard/usuarios"
                        className="inline-flex items-center gap-2 text-sm font-bold text-green-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Voltar para usuários
                    </Link>

                    <div className="mt-8">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60">
                            <UserCog className="h-7 w-7 text-green-400" />
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
                            Administração
                        </p>

                        <h1 className="mt-3 text-4xl font-black">Editar Usuário</h1>

                        <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                            Gerencie cargos, permissões e status. Algumas informações, como
                            email e ID da conta, não são editáveis por aqui.
                        </p>
                    </div>
                </div>
            </section>

            <section className="mx-auto grid max-w-5xl gap-6 px-6 py-10 lg:grid-cols-[1fr_300px]">
                <form
                    action={updateUserProfile.bind(null, profile.id)}
                    className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl shadow-black/20"
                >
                    <div className="grid gap-5 md:grid-cols-2">
                        <label>
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Nome
                            </span>

                            <input
                                disabled
                                value={profile.name || ""}
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-400 opacity-80"
                            />
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Username
                            </span>

                            <input
                                disabled
                                value={profile.username || ""}
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-400 opacity-80"
                            />
                        </label>

                        <label className="md:col-span-2">
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Email
                            </span>

                            <input
                                disabled
                                value={profile.email || ""}
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-zinc-400 opacity-80"
                            />
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Patente
                            </span>

                            <input
                                name="rank"
                                defaultValue={profile.rank || ""}
                                placeholder="Ex: Coronel"
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none transition focus:border-green-600"
                            />
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Departamento
                            </span>

                            <input
                                name="department"
                                defaultValue={profile.department || ""}
                                placeholder="Ex: Administração Geral"
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none transition focus:border-green-600"
                            />
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Permissão
                            </span>

                            <select
                                name="role"
                                defaultValue={profile.role}
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none transition focus:border-green-600"
                            >
                                {ROLES.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            <span className="mb-2 block text-sm font-bold text-zinc-300">
                                Status
                            </span>

                            <select
                                name="status"
                                defaultValue={profile.status}
                                className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none transition focus:border-green-600"
                            >
                                {STATUS.map((status) => (
                                    <option key={status.value} value={status.value}>
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <div className="mt-8 rounded-2xl border border-yellow-900/50 bg-yellow-950/20 p-4">
                        <div className="flex gap-3">
                            <Shield className="mt-1 h-5 w-5 text-yellow-400" />

                            <div>
                                <p className="font-bold text-yellow-300">Atenção</p>

                                <p className="mt-1 text-sm leading-6 text-yellow-100/80">
                                    Alterações de cargo e status possuem efeito imediato em todo
                                    o portal. O sistema impede remover ou suspender o último
                                    administrador ativo.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-zinc-800 pt-6">
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-6 py-3 font-bold text-white transition hover:bg-green-500"
                        >
                            <Save className="h-5 w-5" />
                            Salvar Alterações
                        </button>
                    </div>
                </form>

                <aside className="space-y-5">
                    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-green-800/60 bg-green-950/40">
                            <Mail className="h-6 w-6 text-green-400" />
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">
                            Conta
                        </p>

                        <h2 className="mt-3 font-black text-zinc-100">
                            {profile.username}
                        </h2>

                        <p className="mt-1 break-all text-sm text-zinc-400">
                            {profile.email}
                        </p>
                    </div>

                    <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-green-800/60 bg-green-950/40">
                            <CalendarDays className="h-6 w-6 text-green-400" />
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">
                            Datas
                        </p>

                        <p className="mt-3 text-sm leading-6 text-zinc-400">
                            Criado em:{" "}
                            <strong className="text-zinc-200">
                                {new Date(profile.created_at).toLocaleDateString("pt-BR")}
                            </strong>
                        </p>

                        <p className="mt-2 text-sm leading-6 text-zinc-400">
                            Atualizado em:{" "}
                            <strong className="text-zinc-200">
                                {new Date(profile.updated_at).toLocaleDateString("pt-BR")}
                            </strong>
                        </p>

                        {profile.last_login && (
                            <p className="mt-2 text-sm leading-6 text-zinc-400">
                                Último login:{" "}
                                <strong className="text-zinc-200">
                                    {new Date(profile.last_login).toLocaleDateString("pt-BR")}
                                </strong>
                            </p>
                        )}
                    </div>
                </aside>
            </section>
        </main>
    );
}