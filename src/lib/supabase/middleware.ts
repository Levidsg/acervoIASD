import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseUrl, supabaseAnonKey, supabaseConfigurado } from "../config";

export async function atualizarSessao(req: NextRequest) {
  let resposta = NextResponse.next({ request: req });
  if (!supabaseConfigurado) return resposta;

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

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = req.nextUrl;
  const publicaAdmin = pathname.startsWith("/admin/entrar") || pathname.startsWith("/admin/auth");
  if (pathname.startsWith("/admin") && !publicaAdmin && !user) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/entrar";
    url.search = `?voltar=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return resposta;
}
