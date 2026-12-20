import Link from "next/link";
import { Cabecalho } from "@/components/site/Cabecalho";
import { RolagemSuave } from "@/components/movimento/RolagemSuave";
import { TransicaoPaginas } from "@/components/movimento/TransicaoPaginas";
import { igreja, supabaseConfigurado } from "@/lib/config";

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="tema-noite fundo-noite flex min-h-screen flex-col">
      <a href="#conteudo" className="pular-conteudo">
        Pular para o conteúdo
      </a>
      <RolagemSuave />
      <TransicaoPaginas />
      <Cabecalho nomeCurto={igreja.nomeCurto} />
      {!supabaseConfigurado && (
        <p className="fixed bottom-3 left-3 z-50 max-w-[calc(100vw-1.5rem)] rounded-[3px] fundo-noite border border-[var(--linha)] px-3 py-1.5 font-ui text-[0.8rem] text-tinta-desbotada">
          Modo demonstração: dados de exemplo.
        </p>
      )}
      <main id="conteudo" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <footer className="mt-24 border-t border-[var(--linha)] px-6 py-10 font-ui text-[0.9rem] text-tinta-desbotada sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {igreja.nome}, {igreja.cidade.replace(" — ", ", ")}.
          </p>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/sobre" className="underline decoration-tinta-desbotada/40 underline-offset-4 hover:text-tinta-ferro">
              Sobre este arquivo
            </Link>
            <Link href="/contato" className="underline decoration-tinta-desbotada/40 underline-offset-4 hover:text-tinta-ferro">
              Tem fotos ou documentos antigos? Envie
            </Link>
            <Link href="/admin" className="underline decoration-tinta-desbotada/40 underline-offset-4 hover:text-tinta-ferro">
              Área da secretaria
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
