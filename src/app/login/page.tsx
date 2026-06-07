"use client";

import { useEffect, useState } from "react";
import { Shield, Lock, Mail, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { canAccessDashboard, type Role } from "@/lib/permissions";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function checkUser() {
      const client = createClient();

      const {
        data: { user },
      } = await client.auth.getUser();

      if (!user) return;

      const { data: profile } = await client
        .from("profiles")
        .select("role, status")
        .eq("id", user.id)
        .single();

      if (
        profile?.status === "ativo" &&
        canAccessDashboard(profile.role as Role)
      ) {
        router.push("/dashboard");
      }
    }

    checkUser();
  }, [router]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setErrorMessage("Credenciais inválidas ou usuário não autorizado.");
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile || profile.status !== "ativo") {
      await supabase.auth.signOut();
      setErrorMessage("Sua conta está desativada, suspensa ou sem perfil.");
      setLoading(false);
      return;
    }

    if (!canAccessDashboard(profile.role as Role)) {
      await supabase.auth.signOut();
      setErrorMessage("Sua conta não possui permissão administrativa.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <section className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(22,163,74,0.18),transparent_35%),linear-gradient(to_bottom,#09090b,#18181b)] px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-green-700/60 bg-green-950/60 shadow-lg shadow-green-950/40">
              <Shield className="h-8 w-8 text-green-400" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.35em] text-green-400">
              Área Restrita
            </p>

            <h1 className="mt-3 text-3xl font-black">
              Portal Administrativo
            </h1>

            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Acesso exclusivo para membros autorizados do Exército Brasileiro
              Nova Era.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-7 shadow-2xl shadow-black/30 backdrop-blur"
          >
            <div className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-zinc-300">
                  Email institucional
                </span>

                <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 transition focus-within:border-green-600">
                  <Mail className="h-5 w-5 text-zinc-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-zinc-300">
                  Senha
                </span>

                <div className="flex items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 transition focus-within:border-green-600">
                  <Lock className="h-5 w-5 text-zinc-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                  />
                </div>
              </label>
            </div>

            {errorMessage && (
              <div className="mt-5 rounded-2xl border border-red-900/70 bg-red-950/40 px-4 py-3 text-sm text-red-300">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-green-600 px-5 py-3 font-bold text-white shadow-lg shadow-green-950/30 transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="h-5 w-5 animate-spin" />}
              {loading ? "Verificando acesso..." : "Entrar no sistema"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}