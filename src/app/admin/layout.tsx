import Link from "next/link";
import type { Metadata } from "next";
import { supabaseConfigurado } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel da secretaria" },
  robots: { index: false, follow: false },
};

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigurado) {
    return (
      <main className="min-h-screen bg-papel-velho px-4 py-16">
        <div className="mx-auto max-w-2xl">
          <h1 className="font-titulo text-4xl">Painel da secretaria</h1>
          <p className="mt-4 text-lg">
            O site está em <strong>modo demonstração</strong>. Para usar o painel administrativo é preciso ligar o site ao
            Supabase:
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-6">
            <li>Crie um projeto em supabase.com.</li>
            <li>Rode <code>supabase/migrations/0001_inicial.sql</code> e (opcional) <code>supabase/seed.sql</code> no SQL Editor.</li>
            <li>
              Preencha <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> e{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> no <code>.env.local</code> (ou nas variáveis da Vercel).
            </li>
            <li>Crie o primeiro administrador seguindo o README.</li>
          </ol>
          <p className="mt-6">
            <Link href="/" className="text-lacre underline underline-offset-4">Voltar ao site</Link>
          </p>
        </div>
      </main>
    );
  }
  return <div className="min-h-screen bg-papel-velho">{children}</div>;
}
