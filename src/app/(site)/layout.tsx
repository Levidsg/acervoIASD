import Link from "next/link";
import { Cabecalho } from "@/components/site/Cabecalho";
import { igreja, supabaseConfigurado } from "@/lib/config";

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="tema-noite fundo-noite flex min-h-screen flex-col">
      <a href="#conteudo" className="pular-conteudo">
        Pular para o conteúdo
      </a>
      <Cabecalho nomeCurto={igreja.nomeCurto} />
      {!supabaseConfigurado && (
        <p className="fixed bottom-3 left-3 z-50 max-w-[calc(100vw-1.5rem)] rounded fundo-noite border border-sepia-cafe/40 px-3 py-1.5 text-[0.95rem] text-tinta-desbotada">
          Modo demonstração: dados de exemplo.
        </p>
      )}
      <main id="conteudo" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <footer className="mt-20 border-t border-sepia-cafe/30 px-6 py-10 text-tinta-desbotada sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <div className="mx-auto flex max-w-[96rem] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {igreja.nome}, {igreja.cidade.replace(" — ", ", ")}.
          </p>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/sobre" className="underline underline-offset-4 hover:text-brasa">
              Sobre este arquivo
            </Link>
            <Link href="/contato" className="underline underline-offset-4 hover:text-brasa">
              Tem fotos ou documentos antigos? Envie
            </Link>
            <Link href="/admin" className="underline underline-offset-4 hover:text-brasa">
              Área da secretaria
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
