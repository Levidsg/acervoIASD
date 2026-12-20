"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, AudioLines, FileText, Film } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import { tomDaEpoca } from "@/lib/datas";
import { rolarAte } from "@/lib/rolagem";
import type { AnoResumo, ImagemFundo } from "@/lib/tipos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Quanto de rolagem (em alturas de tela) cada ano ocupa. */
const PASSO = 0.55;
const anoHoje = new Date().getFullYear();

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/**
 * Para cada casa do ano (milhar, centena, dezena, unidade), a posição na fita do
 * datador em cada ano da linha. A fita só gira para a frente, como no carimbo:
 * de 1958 para 1961 a unidade passa por 9, 0 e chega em 1.
 */
function fitasDoDatador(anos: number[]) {
  if (!anos.length) anos = [new Date().getFullYear()];
  const casas = anos.map((a) => String(a).padStart(4, "0").split("").map(Number));
  const posicoes = [0, 1, 2, 3].map((c) => {
    const pos = [casas[0][c]];
    for (let i = 1; i < casas.length; i++) pos.push(pos[i - 1] + ((casas[i][c] - casas[i - 1][c] + 10) % 10));
    return pos;
  });
  return posicoes.map((pos) => ({ pos, tamanho: pos[pos.length - 1] + 1 }));
}

/** Posição (0–100) de um ano na régua, entre o primeiro e o último ano da linha. */
function naReguaDe(anos: AnoResumo[], ano: number) {
  const primeiro = anos[0]?.ano ?? ano;
  const ultimo = anos[anos.length - 1]?.ano ?? ano;
  return ultimo === primeiro ? 0 : ((ano - primeiro) / (ultimo - primeiro)) * 100;
}

function posicaoDoAno(st: ScrollTrigger, i: number, n: number) {
  return st.start + ((st.end - st.start) * i) / Math.max(1, n - 1);
}

/**
 * Linha do tempo da página inicial. O ano fica parado na tela e os algarismos
 * giram como as fitas de um datador enquanto a pessoa rola; os acontecimentos
 * esmaecem e dão lugar aos do ano seguinte, a foto do fundo ganha o tom da época
 * e a régua mostra quanto tempo já passou. Com "reduzir movimento", vira uma lista.
 */
export function LinhaDosAnos({ anos }: { anos: AnoResumo[] }) {
  if (!anos.length) return <LinhaVazia />;
  return <LinhaAnimada anos={anos} />;
}

/** Acervo ainda sem nenhum acontecimento publicado. */
function LinhaVazia() {
  return (
    <section id="linha" aria-labelledby="titulo-linha" className="px-6 py-28 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
      <h2 id="titulo-linha" className="font-titulo text-[clamp(2rem,3.4vw,3rem)] leading-none font-light">
        Linha do tempo
      </h2>
      <p className="mt-4 max-w-[52ch] text-tinta-desbotada">
        Os primeiros acontecimentos estão sendo organizados. Tem fotos, vídeos ou
        documentos da história da igreja? Envie para a secretaria.
      </p>
      <Link href="/contato" className="botao botao-contorno mt-8 inline-flex">
        Envie sua memória
      </Link>
    </section>
  );
}

function LinhaAnimada({ anos }: { anos: AnoResumo[] }) {
  const secao = useRef<HTMLElement>(null);
  const [animado, setAnimado] = useState(false);
  const [ativo, setAtivo] = useState(0);
  const gatilho = useRef<ScrollTrigger | null>(null);
  const n = anos.length;
  const naRegua = (ano: number) => naReguaDe(anos, ano);

  const fitas = useMemo(() => fitasDoDatador(anos.map((a) => a.ano)), [anos]);
  // Anos sem foto continuam com a foto do ano anterior.
  const fundos = useMemo(() => {
    let ultimo: ImagemFundo | null = null;
    return anos.map((a) => (ultimo = a.fundo ? { ...a.fundo, ano: a.ano } : ultimo));
  }, [anos]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setAnimado(!mq.matches && n > 1);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, [n]);

  useGSAP(
    () => {
      if (!animado) return;
      const q = gsap.utils.selector(secao);
      const blocos = q("[data-bloco]") as HTMLElement[];
      const camadas = q("[data-camada]") as HTMLElement[];
      const fitasEl = q("[data-fita]") as HTMLElement[];
      const marcador = q("[data-marcador]");
      const passado = q("[data-passado]");

      gsap.set(marcador, { xPercent: 0 });
      gsap.set(passado, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(blocos, { autoAlpha: 0, y: 32 });
      gsap.set(blocos[0], { autoAlpha: 1, y: 0 });
      gsap.set(camadas, { autoAlpha: 0 });
      gsap.set(camadas[0], { autoAlpha: 1 });
      fitasEl.forEach((el, c) => gsap.set(el, { yPercent: (-100 * fitas[c].pos[0]) / fitas[c].tamanho }));

      // Cada ano ocupa um passo de 1. As trocas acontecem no meio do passo;
      // nas pontas o ano fica parado, inteiro, para ler com calma.
      const tl = gsap.timeline({ defaults: { ease: "none" } });
      for (let i = 0; i < n - 1; i++) {
        tl.to(blocos[i], { autoAlpha: 0, y: -32, duration: 0.24, ease: "power1.in" }, i + 0.2);
        fitasEl.forEach((el, c) => {
          if (fitas[c].pos[i + 1] === fitas[c].pos[i]) return;
          tl.to(el, { yPercent: (-100 * fitas[c].pos[i + 1]) / fitas[c].tamanho, duration: 0.42, ease: "power2.inOut" }, i + 0.28);
        });
        tl.to(camadas[i + 1], { autoAlpha: 1, duration: 0.5, ease: "power1.inOut" }, i + 0.25);
        tl.to(camadas[i], { autoAlpha: 0, duration: 0.5, ease: "power1.inOut" }, i + 0.25);
        tl.to(blocos[i + 1], { autoAlpha: 1, y: 0, duration: 0.26, ease: "power1.out" }, i + 0.5);
        // o marcador anda até a posição real do próximo ano; a linha atrás dele é o tempo já passado
        const pos = naRegua(anos[i + 1].ano);
        tl.to(marcador, { xPercent: pos, duration: 0.6, ease: "power1.inOut" }, i + 0.2);
        tl.to(passado, { scaleX: pos / 100, duration: 0.6, ease: "power1.inOut" }, i + 0.2);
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

  if (!n) {
    return (
      <section id="linha" className="px-6 py-24 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <p className="text-lg text-tinta-desbotada">Ainda não há acontecimentos publicados.</p>
      </section>
    );
  }

  if (!animado) {
    return (
      <section ref={secao} id="linha" aria-labelledby="titulo-linha" className="px-6 py-24 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
        <h2 id="titulo-linha" className="font-titulo text-[clamp(2rem,3.4vw,3rem)] leading-none font-light">
          Linha do tempo
        </h2>
        <ol className="mt-14">
          {anos.map((a) => (
            <li
              key={a.ano}
              id={`ano-${a.ano}`}
              className="grid scroll-mt-24 gap-6 border-t border-[var(--linha)] py-14 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] md:gap-12"
            >
              <Link
                href={`/ano/${a.ano}`}
                className="self-start font-titulo text-[clamp(4rem,9vw,7rem)] leading-none font-light text-[var(--tinta-destaque)] [font-variant-numeric:lining-nums] hover:text-lacre"
              >
                {a.ano}
              </Link>
              <ConteudoDoAno a={a} />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  const irPara = (i: number) => {
    const st = gatilho.current;
    if (st) rolarAte(posicaoDoAno(st, i, n));
  };
  const primeiro = anos[0].ano;
  const ultimo = anos[n - 1].ano;
  const anoAtivo = anos[ativo];
  const decadas: number[] = [];
  for (let d = Math.ceil(primeiro / 10) * 10; d <= ultimo; d += 10) decadas.push(d);
  const ha = anoHoje - anoAtivo.ano;

  return (
    <section ref={secao} id="linha" aria-labelledby="titulo-linha" className="relative">
      <div data-palco className="relative isolate h-[100svh] overflow-hidden bg-carvao">
        {/* a foto de cada ano, com o tom da sua época */}
        <div aria-hidden="true" className="so-tema absolute inset-0 -z-10">
          {anos.map((a, i) => (
            <div key={a.ano} data-camada className="absolute inset-0" style={{ "--sepia": tomDaEpoca(fundos[i]?.ano) } as React.CSSProperties}>
              {fundos[i] && Math.abs(i - ativo) <= 1 && (
                <Imagem src={fundos[i]!.src} alt="" fill sizes="100vw" className="foto-fundo object-cover opacity-70" />
              )}
            </div>
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#1a1612_0%,rgba(26,22,18,0.55)_22%,rgba(26,22,18,0.7)_60%,#1a1612_100%)] lg:bg-[linear-gradient(90deg,rgba(26,22,18,0.92)_0%,rgba(26,22,18,0.6)_50%,rgba(26,22,18,0.88)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(#1a1612,rgba(26,22,18,0))]" />
        </div>

        <div className="grid h-full grid-rows-[auto_auto_1fr_auto] gap-y-4 px-6 pt-[96px] pb-6 sm:px-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:gap-x-16 lg:px-[clamp(3rem,7vw,8rem)] lg:pb-10">
          <header className="flex items-baseline justify-between gap-6 lg:col-span-2">
            <h2 id="titulo-linha" className="font-ui text-[0.95rem] font-medium text-tinta-ferro">
              Linha do tempo
            </h2>
            <p className="font-ui text-[0.85rem] text-tinta-desbotada">Role para avançar no tempo</p>
          </header>

          {/* o datador: um link para o ano que está na janela */}
          <div className="self-center">
            <Link href={`/ano/${anoAtivo.ano}`} aria-label={`Abrir ${anoAtivo.ano}`} className="group inline-block rounded-sm focus-visible:outline-offset-8">
              <span
                aria-hidden="true"
                className="datador text-[clamp(5.5rem,26vw,9rem)] font-light tracking-[-0.02em] transition-colors duration-300 group-hover:text-[var(--tinta-dourada)] sm:text-[clamp(7rem,20vw,11rem)] lg:text-[clamp(9rem,15vw,17rem)]"
              >
                {fitas.map((f, c) => (
                  <span key={c} className="datador-janela">
                    <span data-fita className="datador-fita">
                      {Array.from({ length: f.tamanho }, (_, k) => (
                        <span key={k}>{k % 10}</span>
                      ))}
                    </span>
                  </span>
                ))}
              </span>
              <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-ui text-[0.95rem]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--tinta-dourada)] underline-offset-[5px] group-hover:underline">
                  Abrir {anoAtivo.ano} <ArrowRight aria-hidden="true" size={16} />
                </span>
                <span className="text-tinta-desbotada">{ha > 0 ? `há ${ha} ${ha === 1 ? "ano" : "anos"}` : "este ano"}</span>
              </span>
            </Link>
          </div>

          {/* acontecimentos: todos no mesmo lugar, um ano de cada vez */}
          <ol className="grid min-h-0 content-start lg:self-center">
            {anos.map((a, i) => (
              <li key={a.ano} id={`ano-${a.ano}`} data-bloco className="[grid-area:1/1]" style={i === 0 ? undefined : { visibility: "hidden", opacity: 0 }}>
                <ConteudoDoAno a={a} />
              </li>
            ))}
          </ol>

          {/* régua: cada ano na sua posição real; a linha clara é o tempo que já passou */}
          <nav aria-label="Ir para o ano" className="relative pb-6 lg:col-span-2">
            <div className="relative mx-1 h-10">
              <div aria-hidden="true" className="absolute inset-x-0 top-5 h-px bg-tinta-ferro/15" />
              <div aria-hidden="true" data-passado className="absolute inset-x-0 top-5 h-px bg-lacre/80" />
              {decadas.map((d) => (
                <span key={d} aria-hidden="true" className="absolute top-full -mt-1 -translate-x-1/2 font-ui text-[0.75rem] text-tinta-desbotada max-sm:hidden" style={{ left: `${naRegua(d)}%` }}>
                  {d}
                </span>
              ))}
              <div aria-hidden="true" data-marcador className="pointer-events-none absolute inset-x-0 top-5 h-px">
                <span className="absolute top-1/2 left-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lacre ring-4 ring-[rgba(201,166,107,0.18)]" />
              </div>
              <ul>
                {anos.map((a, i) => (
                  <li key={a.ano} className="absolute top-0" style={{ left: `${naRegua(a.ano)}%` }}>
                    <button
                      type="button"
                      onClick={() => irPara(i)}
                      aria-current={i === ativo ? "true" : undefined}
                      className={`group absolute top-0 flex h-10 w-6 -translate-x-1/2 flex-col items-center max-md:pointer-events-none ${
                        i <= ativo ? "text-lacre" : "text-tinta-ferro/35 hover:text-tinta-ferro"
                      }`}
                    >
                      <span aria-hidden="true" className="mt-[15px] h-[11px] w-px bg-current" />
                      <span className="sr-only">Ir para {a.ano}</span>
                      <span
                        aria-hidden="true"
                        className="absolute -top-5 hidden font-ui text-[0.75rem] whitespace-nowrap text-tinta-ferro opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                      >
                        {a.ano}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <span aria-hidden="true" className="absolute top-full left-0 -mt-1 font-ui text-[0.75rem] text-tinta-desbotada sm:hidden">
                {primeiro}
              </span>
              <span aria-hidden="true" className="absolute top-full right-0 -mt-1 font-ui text-[0.75rem] text-tinta-desbotada sm:hidden">
                {ultimo}
              </span>
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}

const ICONE_TIPO = { video: Film, video_externo: Film, documento: FileText, audio: AudioLines } as const;

/** O que aconteceu no ano: acontecimentos, prévia dos arquivos e o caminho para o ano inteiro. */
function ConteudoDoAno({ a }: { a: AnoResumo }) {
  const mostrados = a.eventos.slice(0, 3);
  const resto = a.eventos.length - mostrados.length;
  return (
    <article aria-labelledby={`titulo-bloco-${a.ano}`} className="max-w-xl">
      <h3 id={`titulo-bloco-${a.ano}`} className="sr-only">
        {a.ano}: {plural(a.eventos.length, "acontecimento", "acontecimentos")}
      </h3>
      <ul className="space-y-5 sm:space-y-6">
        {mostrados.map((e, i) => (
          <li key={e.slug} className={i > 0 ? "max-sm:hidden" : undefined}>
            <p className="font-ui text-[0.85rem] text-[var(--tinta-dourada)]">{e.data}</p>
            <Link
              href={`/evento/${e.slug}`}
              className="mt-1 block font-titulo text-[clamp(1.35rem,2.1vw,1.85rem)] leading-[1.18] text-tinta-ferro decoration-[var(--tinta-dourada)] decoration-1 underline-offset-[6px] hover:underline"
            >
              {e.titulo}
            </Link>
            {e.resumo && <p className="mt-1.5 line-clamp-2 text-[1.02rem] leading-snug text-tinta-desbotada max-lg:hidden">{e.resumo}</p>}
          </li>
        ))}
      </ul>
      {a.eventos.length > 1 && (
        <p className="mt-3 font-ui text-[0.9rem] text-tinta-desbotada sm:hidden">{plural(a.eventos.length, "acontecimento", "acontecimentos")} neste ano</p>
      )}
      {resto > 0 && <p className="mt-4 font-ui text-[0.9rem] text-tinta-desbotada max-sm:hidden">e mais {plural(resto, "acontecimento", "acontecimentos")}</p>}

      {a.previas.length > 0 && (
        <ul className="mt-6 flex gap-2.5 sm:gap-3" aria-label={`Arquivos de ${a.ano}`} style={{ "--sepia": tomDaEpoca(a.ano) } as React.CSSProperties}>
          {a.previas.map((p) => {
            const Icone = p.tipo === "imagem" ? null : ICONE_TIPO[p.tipo];
            return (
              <li key={p.id} className="relative h-16 w-16 overflow-hidden rounded-[2px] bg-fuligem sm:h-20 sm:w-20">
                <Imagem src={p.src} alt={p.alt || p.titulo} fill sizes="80px" className="foto-epoca object-cover" />
                {Icone && (
                  <span className="absolute right-1 bottom-1 grid h-6 w-6 place-items-center rounded-full bg-carvao/85 text-tinta-ferro">
                    <Icone aria-hidden="true" size={13} />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <ContagemMidias contagem={a.contagem} />
      </div>
    </article>
  );
}
