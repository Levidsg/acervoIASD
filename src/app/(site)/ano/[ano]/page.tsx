import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EventoView } from "@/components/evento/EventoView";
import { FundoImagens } from "@/components/inicio/FundoImagens";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import { FaixaImagem } from "@/components/movimento/FaixaImagem";
import { formatarData, peliculaDaDecada, tomDaEpoca } from "@/lib/datas";
import { anosDaLinha, contarMidias, eventosDoAno, imagemDeFundo } from "@/lib/dados";
import { siteUrl } from "@/lib/config";
import type { ImagemFundo } from "@/lib/tipos";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await anosDaLinha()).map((a) => ({ ano: String(a.ano) }));
}

type Params = { params: Promise<{ ano: string }> };

async function carregar(params: Params["params"]) {
  const { ano: texto } = await params;
  const ano = Number(texto);
  if (!/^\d{4}$/.test(texto) || !Number.isInteger(ano)) return null;
  const eventos = await eventosDoAno(ano);
  return eventos.length ? { ano, eventos } : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = await carregar(params);
  if (!r) return { title: "Ano não encontrado" };
  const descricao = `O que aconteceu em ${r.ano}: ${r.eventos.map((e) => e.titulo).join("; ")}.`;
  const capa = imagemDeFundo(r.eventos.find((e) => e.capa)?.capa ?? null);
  const imagem = capa && !capa.src.endsWith(".svg") ? (capa.src.startsWith("/") ? `${siteUrl}${capa.src}` : capa.src) : undefined;
  return {
    title: String(r.ano),
    description: descricao,
    alternates: { canonical: `/ano/${r.ano}` },
    openGraph: { title: String(r.ano), description: descricao, url: `/ano/${r.ano}`, ...(imagem ? { images: [{ url: imagem }] } : {}) },
  };
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default async function PaginaAno({ params }: Params) {
  const r = await carregar(params);
  if (!r) notFound();
  const { ano, eventos } = r;
  const anos = (await anosDaLinha()).map((a) => a.ano);
  const i = anos.indexOf(ano);
  const anterior = i > 0 ? anos[i - 1] : null;
  const proximo = i >= 0 && i < anos.length - 1 ? anos[i + 1] : null;
  const imagens = eventos
    .map((e) => imagemDeFundo(e.capa, e.titulo))
    .filter((x): x is ImagemFundo => !!x)
    .map((im) => ({ ...im, ano }));
  const midias = [...new Map(eventos.flatMap((e) => e.midias).map((m) => [m.id, m])).values()];
  const sepia = tomDaEpoca(ano);
  const ha = new Date().getFullYear() - ano;

  const cor = peliculaDaDecada(ano);

  return (
    <div style={{ "--sepia": sepia } as React.CSSProperties}>
      <section
        aria-labelledby="titulo-ano"
        className="abertura grid min-h-[100svh] pt-[72px] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
      >
        {/* a cena do ano: as fotos dos acontecimentos se dissolvendo uma na outra */}
        <div className="so-tema relative isolate min-h-[44svh] overflow-hidden lg:min-h-0">
          <FundoImagens imagens={imagens} intervalo={7000} prioridade soPausa />
        </div>

        {/* a cartela do ano, com o índice do que aconteceu nele */}
        <div className="cartela p-3 sm:p-4 lg:p-5" style={{ "--pelicula": cor } as React.CSSProperties}>
          <div className="cartela-filete flex h-full flex-col px-6 py-7 sm:px-10 sm:py-10 lg:px-[clamp(2rem,3.4vw,3.5rem)]">
            <Link href={`/#ano-${ano}`} className="secundario link-luz inline-flex min-h-[44px] items-center gap-2 self-start font-ui text-[0.92rem] font-medium">
              <ArrowLeft aria-hidden="true" size={16} /> Linha do tempo
            </Link>
            <div className="mt-4 flex items-end justify-between gap-4">
              <h1 id="titulo-ano" className="algarismos text-[clamp(5rem,11vw,9.5rem)] leading-[0.82] font-medium tracking-[-0.03em]">
                {ano}
              </h1>
              <p className="secundario pb-2 font-titulo text-[clamp(1.1rem,1.5vw,1.35rem)] whitespace-nowrap italic">
                {ha > 0 ? `há ${ha} ${ha === 1 ? "ano" : "anos"}` : "este ano"}
              </p>
            </div>
            <div aria-hidden="true" className="mt-7 h-px w-full bg-[color-mix(in_srgb,var(--luz)_40%,transparent)]" />
            <div className="mt-10 sm:mt-14">
            <div className="secundario flex flex-wrap items-center gap-x-6 gap-y-2 font-ui text-[0.95rem] [&_ul]:!text-[var(--luz-suave)]">
              <span>{plural(eventos.length, "acontecimento", "acontecimentos")}</span>
              <ContagemMidias contagem={contarMidias(midias)} />
            </div>
            <ol className="mt-5 grid gap-y-1 border-t border-[color-mix(in_srgb,var(--luz)_22%,transparent)]" aria-label="Acontecimentos deste ano">
              {eventos.map((e) => (
                <li key={e.id} className="border-t border-[color-mix(in_srgb,var(--luz)_22%,transparent)] first:border-t-0">
                  <a href={`#evento-${e.slug}`} className="group block min-h-[44px] py-3">
                    <span className="link-luz inline font-titulo text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.12] font-medium">{e.titulo}</span>
                    {formatarData(e.data_inicio, e.precisao_data) !== String(ano) && (
                      <span className="secundario mt-1 block font-titulo text-[1.05rem] italic">{formatarData(e.data_inicio, e.precisao_data)}</span>
                    )}
                    {e.resumo && (
                      <span className={`secundario mt-2 block max-w-[46ch] text-[1.02rem] leading-snug ${eventos.length > 2 ? "line-clamp-2" : "line-clamp-4"}`}>
                        {e.resumo}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ol>
            </div>
          </div>
        </div>
      </section>

      {eventos.map((e, n) => {
        const faixa = n > 0 ? imagemDeFundo(e.capa) : null;
        return (
          <div key={e.id} id={`evento-${e.slug}`} className="scroll-mt-20">
            {faixa && <FaixaImagem src={faixa.src} sepia={sepia} />}
            <EventoView evento={e} embutido />
          </div>
        );
      })}

      <nav aria-label="Outros anos" className="mt-28 grid gap-4 px-6 sm:grid-cols-2 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        {anterior ? <OutroAno ano={anterior} rotulo="Ano anterior" /> : <span className="max-sm:hidden" />}
        {proximo && <OutroAno ano={proximo} rotulo="Próximo ano" adiante />}
      </nav>
    </div>
  );
}

/** Cartela de outro ano, na cor da película da década dele. */
function OutroAno({ ano, rotulo, adiante = false }: { ano: number; rotulo: string; adiante?: boolean }) {
  return (
    <Link href={`/ano/${ano}`} className="group block">
      <span
        className="cartela block p-2.5 transition-transform duration-300 group-hover:-translate-y-0.5"
        style={{ "--pelicula": peliculaDaDecada(ano) } as React.CSSProperties}
      >
        <span className={`cartela-filete flex flex-col px-6 py-6 sm:px-8 ${adiante ? "sm:items-end sm:text-right" : ""}`}>
          <span className="secundario inline-flex items-center gap-1.5 font-ui text-[0.88rem] font-medium">
            {!adiante && <ArrowLeft aria-hidden="true" size={15} />}
            {rotulo}
            {adiante && <ArrowRight aria-hidden="true" size={15} />}
          </span>
          <span className="algarismos mt-1 text-[clamp(3rem,5vw,4.25rem)] leading-none font-medium">{ano}</span>
        </span>
      </span>
    </Link>
  );
}
