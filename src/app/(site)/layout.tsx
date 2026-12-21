import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Cabecalho } from "@/components/site/Cabecalho";
import { RolagemSuave } from "@/components/movimento/RolagemSuave";
import { TransicaoPaginas } from "@/components/movimento/TransicaoPaginas";
import { igreja, supabaseConfigurado } from "@/lib/config";
import { fonteCinema } from "@/lib/fonte-cinema";

export default function LayoutSite({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${fonteCinema.variable} tema-noite fundo-noite flex min-h-screen flex-col`}>
      <a href="#conteudo" className="pular-conteudo">
        Pular para o conteúdo
      </a>
      <RolagemSuave />
      <TransicaoPaginas />
      <Cabecalho nomeCurto={igreja.nomeCurto} />
      <main id="conteudo" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <Rodape demonstracao={!supabaseConfigurado} />
    </div>
  );
}

/** Fim do rolo: a história continua com quem tiver fotos e documentos guardados. */
function Rodape({ demonstracao }: { demonstracao: boolean }) {
  const margem = "px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]";
  return (
    <footer className="mt-32 border-t border-[var(--linha)]">
      <div className={`grid gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end ${margem}`}>
        <div>
          <p className="font-titulo text-[clamp(3rem,8vw,6.5rem)] leading-[0.95] font-normal tracking-[-0.02em] text-[var(--tinta-destaque)] italic">
            Continua…
          </p>
          <p className="mt-6 max-w-[36rem] text-[1.1rem] leading-relaxed text-tinta-desbotada">
            Esta história ainda está sendo montada. Fotos, atas, boletins e gravações guardados em casa
            podem virar a próxima cena.
          </p>
        </div>
        <Link href="/contato" className="botao botao-lacre group self-start lg:self-end">
          Enviar fotos ou documentos
          <ArrowRight aria-hidden="true" size={18} className="transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className={`flex flex-col gap-3 border-t border-[var(--linha)] py-8 font-ui text-[0.9rem] text-tinta-desbotada sm:flex-row sm:items-center sm:justify-between ${margem}`}>
        <p>
          {igreja.nome}, {igreja.cidade.replace(" — ", ", ")}.
          {demonstracao && <span className="ml-2 border border-[var(--linha)] px-2 py-0.5">Modo demonstração: dados de exemplo</span>}
        </p>
        <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-1">
          <Link href="/sobre" className="link-luz inline-flex min-h-[44px] items-center hover:text-tinta-ferro">
            Sobre este arquivo
          </Link>
          <Link href="/admin" className="link-luz inline-flex min-h-[44px] items-center hover:text-tinta-ferro">
            Área da secretaria
          </Link>
        </nav>
      </div>
    </footer>
  );
}
