import { formatarData } from "@/lib/datas";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EventoView } from "@/components/evento/EventoView";
import { FundoImagens } from "@/components/inicio/FundoImagens";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import { Imagem } from "@/components/site/Imagem";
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
  const imagens = eventos.map((e) => imagemDeFundo(e.capa, e.titulo)).filter((x): x is ImagemFundo => !!x);
  const midias = [...new Map(eventos.flatMap((e) => e.midias).map((m) => [m.id, m])).values()];

  return (
    <>
      <section aria-labelledby="titulo-ano" className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
        <FundoImagens imagens={imagens} intervalo={6500} prioridade legenda />
        <div
          aria-hidden="true"
          className="so-tema absolute inset-0 -z-10 bg-[radial-gradient(ellipse_90%_75%_at_10%_100%,rgba(16,10,6,0.9),rgba(16,10,6,0.4)_55%,transparent_82%)]"
        />
        <div aria-hidden="true" className="so-tema moldura-queimada" />
        <div className="relative mx-auto w-full max-w-[96rem] px-6 pt-28 pb-[max(5.5rem,13svh)] sm:px-12 md:px-[clamp(3rem,10vw,11rem)]">
          <Link
            href={`/#ano-${ano}`}
            className="sombra-texto inline-flex min-h-[44px] items-center gap-2 text-lg text-tinta-desbotada hover:text-brasa"
          >
            <ArrowLeft aria-hidden="true" size={20} /> Linha do tempo
          </Link>
          <h1 id="titulo-ano" className="tinta sombra-texto font-titulo text-[clamp(6rem,24vw,17rem)] leading-[0.85] text-[var(--tinta-destaque)]">
            {ano}
          </h1>
          <p className="sombra-texto mt-4 text-xl">{plural(eventos.length, "acontecimento", "acontecimentos")}</p>
          <div className="mt-2">
            <ContagemMidias contagem={contarMidias(midias)} />
          </div>
          {eventos.length > 1 && (
            <ol className="mt-8 grid max-w-5xl gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Acontecimentos deste ano">
              {eventos.map((e) => (
                <li key={e.id} className="border-l-2 border-brasa/60 pl-4">
                  <a href={`#evento-${e.slug}`} className="sombra-texto group block min-h-[44px]">
                    <span className="block text-[0.98rem] text-[var(--tinta-dourada)]">{formatarData(e.data_inicio, e.precisao_data)}</span>
                    <span className="block font-titulo text-[1.35rem] leading-tight group-hover:text-brasa">{e.titulo}</span>
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {eventos.map((e, n) => {
        const faixa = n > 0 ? imagemDeFundo(e.capa) : null;
        return (
          <div key={e.id} id={`evento-${e.slug}`} className="scroll-mt-16">
            {faixa && (
              <div aria-hidden="true" className="so-tema relative isolate mt-16 h-[70svh] overflow-hidden">
                <Imagem src={faixa.src} alt="" fill sizes="100vw" className="foto-fundo -z-10 object-cover" />
                <div className="moldura-queimada" />
              </div>
            )}
            <EventoView evento={e} embutido />
          </div>
        );
      })}

      <nav aria-label="Outros anos" className="mx-auto mt-24 grid max-w-5xl gap-4 border-t border-sepia-cafe/30 px-4 pt-10 sm:grid-cols-2">
        {anterior ? (
          <Link href={`/ano/${anterior}`} className="group flex min-h-[44px] flex-col rounded p-3 hover:bg-sepia-cafe/10">
            <span className="inline-flex items-center gap-1 text-tinta-desbotada">
              <ArrowLeft aria-hidden="true" size={18} /> Ano anterior
            </span>
            <span className="font-titulo text-5xl group-hover:text-brasa">{anterior}</span>
          </Link>
        ) : (
          <span />
        )}
        {proximo && (
          <Link href={`/ano/${proximo}`} className="group flex min-h-[44px] flex-col rounded p-3 text-right hover:bg-sepia-cafe/10">
            <span className="inline-flex items-center justify-end gap-1 text-tinta-desbotada">
              Próximo ano <ArrowRight aria-hidden="true" size={18} />
            </span>
            <span className="font-titulo text-5xl group-hover:text-brasa">{proximo}</span>
          </Link>
        )}
      </nav>
    </>
  );
}
