import Link from "next/link";
import { Cabecalho } from "@/components/site/Cabecalho";
import { igreja, supabaseConfigurado } from "@/lib/config";

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="fundo-papiro flex min-h-screen flex-col">
      <a href="#conteudo" className="pular-conteudo">
        Pular para o conteúdo
      </a>
      <Cabecalho nome={igreja.nome} />
      {!supabaseConfigurado && (
        <p className="bg-tinta-ferro px-4 py-2 text-center text-[0.95rem] text-papel-velho">
          Modo demonstração: exibindo dados de exemplo. Configure o Supabase para usar o conteúdo real.
        </p>
      )}
      <main id="conteudo" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <footer className="mt-16 border-t border-sepia-cafe/30 px-4 py-8 text-tinta-desbotada">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {igreja.nome} · {igreja.cidade} · desde {igreja.anoFundacao}
          </p>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/contato" className="underline underline-offset-4 hover:text-lacre">
              Tem fotos ou documentos antigos? Envie
            </Link>
            <Link href="/admin" className="underline underline-offset-4 hover:text-lacre">
              Área da secretaria
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
