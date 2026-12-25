import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseUrl, supabaseAnonKey, supabaseConfigurado } from "../config";

export async function atualizarSessao(req: NextRequest) {
  let resposta = NextResponse.next({ request: req });
  if (!supabaseConfigurado) return resposta;

  const { pathname } = req.nextUrl;
  // a tela de entrar e o retorno do link por e-mail cuidam da própria sessão
  if (pathname.startsWith("/admin/entrar") || pathname.startsWith("/admin/auth")) return resposta;

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => req.cookies.set(name, value));
        resposta = NextResponse.next({ request: req });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });

  // getClaims confere a assinatura do token aqui mesmo (chaves assimétricas do projeto), sem
  // perguntar ao servidor de autenticação a cada página; renova a sessão se ela venceu
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims?.sub) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/entrar";
    url.search = `?voltar=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return resposta;
}
