"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, AudioLines, FileText, Film } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import { peliculaDaDecada, tomDaEpoca } from "@/lib/datas";
import { rolarAte } from "@/lib/rolagem";
import type { AnoResumo, ImagemFundo } from "@/lib/tipos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Quanto de rolagem (em alturas de tela) cada ano ocupa: um giro da manivela. */
const PASSO = 0.7;
const anoHoje = new Date().getFullYear();

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const haQuanto = (ano: number) => {
  const ha = anoHoje - ano;
  return ha > 0 ? `há ${ha} ${ha === 1 ? "ano" : "anos"}` : "este ano";
};

/** Posição (0–1) de um ano no rolo, entre o primeiro e o último ano da linha. */
function noRoloDe(anos: AnoResumo[], ano: number) {
  const primeiro = anos[0]?.ano ?? ano;
  const ultimo = anos[anos.length - 1]?.ano ?? ano;
  return ultimo === primeiro ? 0 : (ano - primeiro) / (ultimo - primeiro);
}

function posicaoDoAno(st: ScrollTrigger, i: number, n: number) {
  return st.start + ((st.end - st.start) * i) / Math.max(1, n - 1);
}

/**
 * Linha do tempo da página inicial, montada como um filme mudo. À esquerda a cena
 * (a foto do ano, com o tom da época e a câmera avançando devagar); à direita a
 * cartela do ano, na cor da película da década. Rolar é girar a manivela: as cenas
 * se dissolvem uma na outra, as cartelas trocam num corte seco e a película muda de
 * cor quando a década vira. Embaixo, o rolo mostra quanto do filme já passou.
 * Com "reduzir movimento", vira uma sequência simples de cenas e cartelas.
 */
export function LinhaDosAnos({ anos }: { anos: AnoResumo[] }) {
  if (!anos.length) return <LinhaVazia />;
  return <LinhaAnimada anos={anos} />;
}

/** Acervo ainda sem nenhum acontecimento publicado. */
function LinhaVazia() {
  return (
    <section id="linha" aria-labelledby="titulo-linha" className="px-6 py-28 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
      <div className="cartela max-w-3xl p-3 sm:p-4">
        <div className="cartela-filete px-8 py-14 text-center sm:px-14">
          <h2 id="titulo-linha" className="font-titulo text-[clamp(2.2rem,4vw,3.4rem)] leading-none">
            O filme ainda vai começar
          </h2>
          <p className="secundario mx-auto mt-5 max-w-[46ch] text-[1.08rem]">
            Os primeiros acontecimentos estão sendo organizados. Tem fotos, vídeos ou documentos da
            história da igreja? Envie para a secretaria.
          </p>
          <Link href="/contato" className="botao botao-lacre mt-9 inline-flex">
            Enviar fotos ou documentos
          </Link>
        </div>
      </div>
    </section>
  );
}

function LinhaAnimada({ anos }: { anos: AnoResumo[] }) {
  const secao = useRef<HTMLElement>(null);
  const [animado, setAnimado] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const gatilho = useRef<ScrollTrigger | null>(null);
  const n = anos.length;

  // Anos sem foto continuam com a cena do ano anterior.
  const cenas = useMemo(() => {
    let ultimo: ImagemFundo | null = null;
    return anos.map((a) => (ultimo = a.fundo ? { ...a.fundo, ano: a.ano } : ultimo));
  }, [anos]);
  const peliculas = useMemo(() => anos.map((a) => peliculaDaDecada(a.ano)), [anos]);

  // Sem filme para quem pede menos movimento ou está no modo leitura: aí vale a lista simples.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;
    const aplicar = () => setAnimado(!mq.matches && !html.hasAttribute("data-modo-leitura") && n > 1);
    aplicar();
    mq.addEventListener("change", aplicar);
    const obs = new MutationObserver(aplicar);
    obs.observe(html, { attributes: true, attributeFilter: ["data-modo-leitura"] });
    return () => {
      mq.removeEventListener("change", aplicar);
      obs.disconnect();
    };
  }, [n]);

  useGSAP(
    () => {
      if (!animado) return;
      const q = gsap.utils.selector(secao);
      const cartelas = q("[data-cartela]") as HTMLElement[];
      const camadas = q("[data-camada]") as HTMLElement[];
      const camaras = q("[data-camara]") as HTMLElement[];
      const painel = q("[data-painel]")[0] as HTMLElement;
      const rolo = q("[data-rolo]")[0] as HTMLElement;

      gsap.set(cartelas, { autoAlpha: 0 });
      gsap.set(cartelas[0], { autoAlpha: 1 });
      gsap.set(camadas, { autoAlpha: 0 });
      gsap.set(camadas[0], { autoAlpha: 1 });
      gsap.set(painel, { backgroundColor: peliculas[0] });
      gsap.set(rolo, { "--passado": 0 });

      // Cada ano é um passo de 1. No meio do passo: a cena se dissolve na seguinte e
      // a cartela troca num corte seco. Nas pontas o ano fica parado para ler.
      const tl = gsap.timeline({ defaults: { ease: "none" } });
      camaras.forEach((c, i) => {
        // a câmera avança devagar sobre a foto enquanto o ano está na tela
        // sem passar do último ano: a linha do tempo tem exatamente n − 1 passos
        const inicio = Math.max(0, i - 0.5);
        const fim = Math.min(n - 1, i + 1);
        tl.fromTo(c, { scale: 1.02 }, { scale: 1.12, duration: fim - inicio }, inicio);
      });
      for (let i = 0; i < n - 1; i++) {
        tl.to(camadas[i + 1], { autoAlpha: 1, duration: 0.45, ease: "power1.inOut" }, i + 0.3);
        tl.to(camadas[i], { autoAlpha: 0, duration: 0.45, ease: "power1.inOut" }, i + 0.3);
        tl.set(cartelas[i], { autoAlpha: 0 }, i + 0.5);
        tl.set(cartelas[i + 1], { autoAlpha: 1 }, i + 0.5);
        if (peliculas[i + 1] !== peliculas[i]) tl.set(painel, { backgroundColor: peliculas[i + 1] }, i + 0.5);
        tl.to(rolo, { "--passado": noRoloDe(anos, anos[i + 1].ano), duration: 0.6, ease: "power1.inOut" }, i + 0.2);
      }
      tl.set({}, {}, n - 1);

      gatilho.current = ScrollTrigger.create({
        trigger: secao.current,
        pin: q("[data-palco]")[0],
        start: "top top",
        end: () => `+=${(n - 1) * window.innerHeight * PASSO}`,
        scrub: true,
        animation: tl,
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          const i = Math.round(st.progress * (n - 1));
          setAtivo((a) => (a === i ? a : i));
        },
      });

      // Links do tipo /#ano-1958 (vindos da página de um ano ou acontecimento)
      const alvo = /^#ano-(\d{4})$/.exec(window.location.hash);
      const indice = alvo ? anos.findIndex((a) => a.ano === Number(alvo[1])) : -1;
      // espera o Next terminar a própria rolagem até a âncora e as fontes assentarem
      let espera = 0;
      document.fonts?.ready.then(() => {
        espera = window.setTimeout(() => {
          ScrollTrigger.refresh();
          if (indice >= 0 && gatilho.current) rolarAte(posicaoDoAno(gatilho.current, indice, n), { imediato: true });
        }, 150);
      });
      return () => {
        window.clearTimeout(espera);
        gatilho.current = null;
      };
    },
    { scope: secao, dependencies: [animado, n], revertOnUpdate: true },
  );

  if (!animado) return <LinhaSimples anos={anos} cenas={cenas} peliculas={peliculas} />;

  const irPara = (i: number) => {
    const st = gatilho.current;
    if (st) rolarAte(posicaoDoAno(st, i, n));
  };
  const primeiro = anos[0].ano;
  const ultimo = anos[n - 1].ano;
  const anoAtivo = anos[ativo];
  const decadas: number[] = [];
  for (let d = Math.ceil(primeiro / 10) * 10; d <= ultimo; d += 10) decadas.push(d);

  return (
    <section ref={secao} id="linha" aria-labelledby="titulo-linha" className="relative">
      <h2 id="titulo-linha" className="sr-only">
        Linha do tempo, de {primeiro} a {ultimo}
      </h2>
      <div
        data-palco
        className="relative grid h-[100svh] grid-rows-[minmax(0,0.85fr)_minmax(0,1fr)_auto] overflow-hidden bg-carvao pt-[72px] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto]"
      >
        {/* a cena: a foto de cada ano, com o tom da sua época; leva ao ano inteiro */}
        <Link
          href={`/ano/${anoAtivo.ano}`}
          aria-label={`Abrir ${anoAtivo.ano}`}
          tabIndex={-1}
          className="cena-link relative isolate block overflow-hidden bg-carvao"
        >
          {anos.map((a, i) => (
            <div key={a.ano} data-camada aria-hidden="true" className="absolute inset-0" style={{ "--sepia": tomDaEpoca(cenas[i]?.ano) } as React.CSSProperties}>
              <div data-camara className="absolute inset-0 origin-[45%_55%]">
                {cenas[i] && Math.abs(i - ativo) <= 1 && (
                  <div className="cena-foto absolute inset-0">
                    <Imagem src={cenas[i]!.src} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" className="foto-cena object-cover" />
                  </div>
                )}
              </div>
            </div>
          ))}
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(transparent,rgba(14,12,10,0.55))]" />
        </Link>

        {/* a cartela do ano, na cor da película da década */}
        <div data-painel className="cartela p-3 sm:p-4 lg:p-5">
          <ol className="cartela-filete grid h-full min-h-0">
            {anos.map((a, i) => (
              <li
                key={a.ano}
                id={`ano-${a.ano}`}
                data-cartela
                className="[grid-area:1/1] flex min-h-0 flex-col overflow-hidden px-5 py-5 sm:px-9 sm:py-8 lg:px-[clamp(2rem,3.4vw,3.5rem)] lg:py-[clamp(1.5rem,4vh,3rem)]"
                style={i === 0 ? undefined : { visibility: "hidden", opacity: 0 }}
              >
                <CartelaDoAno a={a} />
              </li>
            ))}
          </ol>
        </div>

        {/* o rolo: cada ano no seu quadro, na posição real; a luz é o filme que já passou */}
        <nav aria-label="Ir para o ano" className="border-t border-[var(--linha)] bg-carvao px-6 pt-4 pb-5 sm:px-12 lg:col-span-2 lg:px-[clamp(3rem,7vw,8rem)]">
          <div className="flex items-center gap-5">
            <span className="algarismos shrink-0 text-[1.05rem] text-tinta-ferro" aria-hidden="true">
              {primeiro}
            </span>
            <div data-rolo className="rolo flex-1">
              {decadas.map((d) => (
                <span
                  key={d}
                  aria-hidden="true"
                  className="absolute top-3 -translate-x-1/2 font-ui text-[0.75rem] text-tinta-desbotada max-md:hidden"
                  style={{ left: `${noRoloDe(anos, d) * 100}%` }}
                >
                  {d}
                </span>
              ))}
              <ul>
                {anos.map((a, i) => (
                  <li key={a.ano} className="absolute top-1/2" style={{ left: `${noRoloDe(anos, a.ano) * 100}%` }}>
                    <button
                      type="button"
                      onClick={() => irPara(i)}
                      aria-current={i === ativo ? "true" : undefined}
                      className={`group absolute top-0 flex h-11 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center max-md:pointer-events-none ${
                        i <= ativo ? "text-tinta-ferro" : "text-tinta-ferro/35 hover:text-tinta-ferro"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`block w-[3px] bg-current transition-[height] duration-300 ${i === ativo ? "h-5" : "h-2.5 group-hover:h-4"}`}
                      />
                      <span className="sr-only">Ir para {a.ano}</span>
                      <span
                        aria-hidden="true"
                        className="absolute -top-6 hidden font-ui text-[0.75rem] whitespace-nowrap text-tinta-ferro opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                      >
                        {a.ano}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <span className="algarismos shrink-0 text-[1.05rem] text-tinta-ferro" aria-hidden="true">
              {ultimo}
            </span>
          </div>
        </nav>
      </div>
    </section>
  );
}

/** Sem animação: as cenas e cartelas uma depois da outra, como um rolo desenrolado. */
function LinhaSimples({ anos, cenas, peliculas }: { anos: AnoResumo[]; cenas: (ImagemFundo | null)[]; peliculas: string[] }) {
  return (
    <section id="linha" aria-labelledby="titulo-linha" className="px-6 py-24 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
      <h2 id="titulo-linha" className="font-titulo text-[clamp(2.4rem,4vw,3.6rem)] leading-none">
        Linha do tempo
      </h2>
      <ol className="mt-14 grid gap-12">
        {anos.map((a, i) => (
          <li key={a.ano} id={`ano-${a.ano}`} className="grid scroll-mt-24 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] [html[data-modo-leitura]_&]:md:grid-cols-1">
            <Link
              href={`/ano/${a.ano}`}
              tabIndex={-1}
              aria-hidden="true"
              className="so-tema cena-link relative block aspect-[4/3] overflow-hidden bg-fuligem md:aspect-auto md:min-h-[24rem]"
              style={{ "--sepia": tomDaEpoca(cenas[i]?.ano) } as React.CSSProperties}
            >
              {cenas[i] && (
                <div className="cena-foto absolute inset-0">
                  <Imagem src={cenas[i]!.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="foto-cena object-cover" />
                </div>
              )}
            </Link>
            <div className="cartela p-3 sm:p-4" style={{ "--pelicula": peliculas[i] } as React.CSSProperties}>
              <div className="cartela-filete h-full px-6 py-7 sm:px-9 sm:py-9">
                <CartelaDoAno a={a} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const ICONE_TIPO = { video: Film, video_externo: Film, documento: FileText, audio: AudioLines } as const;

/**
 * A cartela de um ano: o ano grande, há quanto tempo foi, os acontecimentos (o
 * primeiro maior, os outros menores) e exatamente o que há guardado dele.
 */
function CartelaDoAno({ a }: { a: AnoResumo }) {
  const [principal, ...outros] = a.eventos;
  const mostrados = outros.slice(0, 2);
  const resto = outros.length - mostrados.length;
  return (
    <article aria-labelledby={`titulo-cartela-${a.ano}`} className="flex h-full min-h-0 flex-col">
      <header className="flex items-end justify-between gap-4">
        <h3 id={`titulo-cartela-${a.ano}`} className="algarismos text-[clamp(4.2rem,9.5vw,8.5rem)] leading-[0.82] font-medium tracking-[-0.03em]">
          <Link href={`/ano/${a.ano}`} className="rounded-sm focus-visible:outline-offset-4">
            {a.ano}
          </Link>
        </h3>
        <p className="secundario pb-1 font-titulo text-[clamp(1.05rem,1.4vw,1.3rem)] italic whitespace-nowrap">{haQuanto(a.ano)}</p>
      </header>

      <div aria-hidden="true" className="mt-5 h-px w-full bg-[color-mix(in_srgb,var(--luz)_40%,transparent)] sm:mt-7" />

      <ul className="my-auto min-h-0 space-y-5 py-6 sm:space-y-6">
        {principal && (
          <li>
            <Link
              href={`/evento/${principal.slug}`}
              className="link-luz inline font-titulo text-[clamp(1.7rem,2.9vw,2.75rem)] leading-[1.06] font-medium tracking-[-0.015em] text-balance"
            >
              {principal.titulo}
            </Link>
            {principal.data !== String(a.ano) && <p className="secundario mt-2 font-titulo text-[1.1rem] italic">{principal.data}</p>}
            {principal.resumo && (
              <p className="secundario mt-3 line-clamp-3 max-w-[46ch] text-[1.05rem] leading-snug max-lg:hidden">{principal.resumo}</p>
            )}
          </li>
        )}
        {mostrados.map((e) => (
          <li key={e.slug} className="max-sm:hidden">
            <Link href={`/evento/${e.slug}`} className="link-luz inline font-titulo text-[clamp(1.15rem,1.6vw,1.4rem)] leading-snug">
              {e.titulo}
            </Link>
            {e.data !== String(a.ano) && <span className="secundario ml-2 font-titulo text-[1rem] italic">{e.data}</span>}
          </li>
        ))}
      </ul>

      <div>
        {resto > 0 && (
          <p className="secundario font-ui text-[0.88rem] max-sm:hidden">e mais {plural(resto, "acontecimento", "acontecimentos")}</p>
        )}
        {a.eventos.length > 1 && (
          <p className="secundario font-ui text-[0.88rem] sm:hidden">{plural(a.eventos.length, "acontecimento", "acontecimentos")} neste ano</p>
        )}

        {a.previas.length > 0 && (
          <ul className="mt-4 flex gap-2 max-sm:hidden" aria-label={`Arquivos de ${a.ano}`} style={{ "--sepia": tomDaEpoca(a.ano) } as React.CSSProperties}>
            {a.previas.map((p) => {
              const Icone = p.tipo === "imagem" ? null : ICONE_TIPO[p.tipo];
              return (
                <li key={p.id} className="relative h-14 w-14 overflow-hidden bg-[color-mix(in_srgb,#000_30%,var(--pelicula))] lg:h-16 lg:w-16">
                  <Imagem src={p.src} alt={p.alt || p.titulo} fill sizes="64px" className="foto-epoca object-cover" />
                  {Icone && (
                    <span className="absolute right-1 bottom-1 grid h-6 w-6 place-items-center bg-carvao/85 text-tinta-ferro">
                      <Icone aria-hidden="true" size={13} />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 [&_ul]:!text-[var(--luz-suave)]">
          <ContagemMidias contagem={a.contagem} />
          <Link
            href={`/ano/${a.ano}`}
            className="group inline-flex min-h-[44px] items-center gap-2 border border-[color-mix(in_srgb,var(--luz)_55%,transparent)] px-4 font-ui text-[0.95rem] font-medium transition-colors hover:bg-[var(--luz)] hover:text-[var(--pelicula)]"
          >
            Tudo de {a.ano}
            <ArrowRight aria-hidden="true" size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
