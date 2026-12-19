"use client";
import { useEffect, useState } from "react";
import { clienteNavegador } from "@/lib/supabase/navegador";

/**
 * Convites enviados pelo painel (e e-mails com o modelo padrão do Supabase)
 * devolvem a sessão no fragmento da URL (#access_token=…), que o servidor não lê.
 * Esta página grava a sessão nos cookies e segue para o painel.
 */
export function Confirmar() {
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const access_token = p.get("access_token");
    const refresh_token = p.get("refresh_token");
    const tipo = p.get("type");
    if (!access_token || !refresh_token) {
      setErro(p.get("error_description") ?? "O link expirou ou já foi usado.");
      return;
    }
    (async () => {
      const { error } = await clienteNavegador().auth.setSession({ access_token, refresh_token });
      if (error) return setErro("O link expirou ou já foi usado.");
      window.location.replace(tipo === "invite" || tipo === "recovery" ? "/admin/conta?definir-senha=1" : "/admin");
    })();
  }, []);

  return erro ? (
    <div role="alert" className="max-w-md text-center">
      <p className="font-titulo text-2xl">Não foi possível entrar</p>
      <p className="mt-2">{erro} Peça um novo convite ao administrador ou entre com e-mail e senha.</p>
      <a href="/admin/entrar" className="botao botao-lacre mt-4 inline-flex">Ir para a entrada</a>
    </div>
  ) : (
    <p role="status">Entrando no painel…</p>
  );
}
