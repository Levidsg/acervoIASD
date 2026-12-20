import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EventoView } from "@/components/evento/EventoView";
import { FundoImagens } from "@/components/inicio/FundoImagens";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import { FaixaImagem } from "@/components/movimento/FaixaImagem";
import { Esmaecer } from "@/components/movimento/Esmaecer";
import { formatarData, tomDaEpoca } from "@/lib/datas";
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

  return (
    <div style={{ "--sepia": sepia } as React.CSSProperties}>
      <section aria-labelledby="titulo-ano" className="abertura relative isolate flex min-h-[88svh] items-end overflow-hidden">
        <FundoImagens imagens={imagens} intervalo={6500} prioridade legenda />
        <div
          aria-hidden="true"
          className="so-tema pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(26,22,18,0.85)_0%,rgba(26,22,18,0.45)_50%,rgba(26,22,18,0)_80%)]"
        />
        <div aria-hidden="true" className="so-tema pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-[linear-gradient(to_bottom,rgba(26,22,18,0),#1a1612)]" />
        <div className="relative w-full px-6 pt-32 pb-24 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
          <Link href={`/#ano-${ano}`} className="inline-flex min-h-[44px] items-center gap-2 font-ui text-[0.9rem] text-tinta-ferro/75 hover:text-tinta-ferro">
            <ArrowLeft aria-hidden="true" size={16} /> Linha do tempo
          </Link>
          <h1 id="titulo-ano" className="mt-2 font-titulo text-[clamp(4.5rem,11vw,9rem)] leading-[0.9] font-light tracking-[-0.02em] text-[var(--tinta-destaque)] [font-variant-numeric:lining-nums]">
            {ano}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-ui text-[0.95rem] text-tinta-desbotada">
            <span>{ha > 0 ? `Há ${ha} ${ha === 1 ? "ano" : "anos"}` : "Este ano"}</span>
            <span>{plural(eventos.length, "acontecimento", "acontecimentos")}</span>
            <ContagemMidias contagem={contarMidias(midias)} />
          </div>
          {eventos.length > 1 && (
            <ol className="mt-10 grid max-w-5xl gap-x-10 gap-y-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Acontecimentos deste ano">
              {eventos.map((e) => (
                <li key={e.id} className="border-t border-[var(--linha)]">
                  <a href={`#evento-${e.slug}`} className="group block min-h-[44px] pt-3 pb-2">
                    <span className="block font-ui text-[0.8rem] text-[var(--tinta-dourada)]">{formatarData(e.data_inicio, e.precisao_data)}</span>
                    <span className="mt-0.5 block font-titulo text-[1.2rem] leading-snug text-tinta-ferro group-hover:underline decoration-[var(--tinta-dourada)] decoration-1 underline-offset-4">{e.titulo}</span>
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
          <div key={e.id} id={`evento-${e.slug}`} className="scroll-mt-20">
            {faixa && <FaixaImagem src={faixa.src} sepia={sepia} />}
            <Esmaecer>
              <EventoView evento={e} embutido />
            </Esmaecer>
          </div>
        );
      })}

      <nav aria-label="Outros anos" className="mt-28 grid gap-4 border-t border-[var(--linha)] px-6 pt-10 sm:grid-cols-2 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        {anterior ? (
          <Link href={`/ano/${anterior}`} className="group flex min-h-[44px] flex-col py-2">
            <span className="inline-flex items-center gap-1.5 font-ui text-[0.85rem] text-tinta-desbotada">
              <ArrowLeft aria-hidden="true" size={15} /> Ano anterior
            </span>
            <span className="font-titulo text-[3rem] leading-tight font-light transition-colors group-hover:text-lacre">{anterior}</span>
          </Link>
        ) : (
          <span />
        )}
        {proximo && (
          <Link href={`/ano/${proximo}`} className="group flex min-h-[44px] flex-col py-2 sm:text-right">
            <span className="inline-flex items-center gap-1.5 font-ui text-[0.85rem] text-tinta-desbotada sm:justify-end">
              Próximo ano <ArrowRight aria-hidden="true" size={15} />
            </span>
            <span className="font-titulo text-[3rem] leading-tight font-light transition-colors group-hover:text-lacre">{proximo}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
