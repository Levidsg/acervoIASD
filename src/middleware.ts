import type { NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/middleware";

export function middleware(req: NextRequest) {
  return atualizarSessao(req);
}

export const config = {
  matcher: ["/admin/:path*"],
};
