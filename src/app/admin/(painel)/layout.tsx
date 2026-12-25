import Link from "next/link";
import { LogOut } from "lucide-react";
import { exigirMembro } from "@/lib/admin";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { BotaoTutorial, Tutorial } from "@/components/admin/Tutorial";
import { igreja } from "@/lib/config";
import { sair } from "../acoes/conta";

export default async function LayoutPainel({ children }: { children: React.ReactNode }) {
  const { supabase, perfil, ehAdmin } = await exigirMembro();
  const [{ count }, { count: marcacoes }] = await Promise.all([
    supabase.from("contribuicoes").select("id", { count: "exact", head: true }).eq("status", "pendente"),
    // Antes da migração 0004 a tabela não existe: o erro vem no resultado e o contador fica zerado.
    supabase.from("marcacoes").select("id", { count: "exact", head: true }).eq("status", "pendente"),
  ]);
  return (
    <>
      <a href="#conteudo-admin" className="pular-conteudo">Pular para o conteúdo</a>
      <header className="fundo-papiro border-b border-sepia-cafe/35">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="leading-tight">
            <span className="block font-ui text-[0.8rem] text-tinta-desbotada">Painel do acervo</span>
            <span className="font-titulo text-2xl">{igreja.nome}</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-tinta-desbotada sm:inline">
              {perfil.nome || perfil.email} · {ehAdmin ? "Administrador" : "Editor"}
            </span>
            <BotaoTutorial />
            <form action={sair}>
              <button type="submit" className="botao botao-contorno">
                <LogOut aria-hidden="true" size={18} /> Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[230px_1fr]">
        <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start">
          <NavAdmin ehAdmin={ehAdmin} pendentes={count ?? 0} marcacoes={marcacoes ?? 0} />
        </aside>
        <main id="conteudo-admin" tabIndex={-1} className="min-w-0">
          {children}
        </main>
      </div>
      <Tutorial />
    </>
  );
}
