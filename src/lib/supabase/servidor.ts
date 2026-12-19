import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as criarClienteJs } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseUrl, supabaseAnonKey } from "../config";

/** Cliente com a sessão do usuário (painel administrativo, server actions). */
export async function clienteServidor() {
  const loja = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => loja.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => loja.set(name, value, options));
        } catch {
          // chamado de um Server Component: o middleware renova a sessão
        }
      },
    },
  });
}

/** Cliente anônimo sem cookies — usado nas leituras públicas em cache. */
export function clientePublico() {
  return criarClienteJs(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Cliente com service role (somente servidor): convites de usuário e contribuições. */
export function clienteServico() {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) return null;
  return criarClienteJs(supabaseUrl, chave, { auth: { persistSession: false, autoRefreshToken: false } });
}
