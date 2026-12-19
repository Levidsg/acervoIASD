import { NextResponse, type NextRequest } from "next/server";
import { eventosDaDecada, lerFiltros } from "@/lib/dados";

export async function GET(req: NextRequest) {
  const sp = Object.fromEntries(req.nextUrl.searchParams.entries());
  const decada = Number(sp.decada);
  if (!Number.isInteger(decada) || decada < 1000 || decada > 3000) {
    return NextResponse.json({ erro: "Década inválida" }, { status: 400 });
  }
  const eventos = await eventosDaDecada(decada, lerFiltros(sp));
  return NextResponse.json(eventos, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
