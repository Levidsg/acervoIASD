import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { clienteServidor } from "@/lib/supabase/servidor";

/** Retorno do link mágico, convite e recuperação de senha. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const proximo = url.searchParams.get("next");
  const destino = proximo && proximo.startsWith("/admin") ? proximo : "/admin";
  const supabase = await clienteServidor();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const tipo = url.searchParams.get("type") as EmailOtpType | null;

  // Sem código na query: a sessão veio no fragmento (#access_token=…), que só o navegador vê.
  // O navegador mantém o fragmento ao seguir este redirecionamento.
  if (!code && !tokenHash) return NextResponse.redirect(new URL("/admin/auth/confirmar", url.origin));

  let erro = null;
  if (code) erro = (await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && tipo) erro = (await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo })).error;
  else erro = new Error("link incompleto");

  if (erro) return NextResponse.redirect(new URL("/admin/entrar?erro=link-invalido", url.origin));
  const final = tipo === "invite" || tipo === "recovery" ? "/admin/conta?definir-senha=1" : destino;
  return NextResponse.redirect(new URL(final, url.origin));
}
