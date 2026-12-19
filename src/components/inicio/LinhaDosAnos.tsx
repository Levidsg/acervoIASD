"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, AudioLines, FileText, Film } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { ContagemMidias } from "@/components/site/ContagemMidias";
import type { AnoResumo, ImagemFundo } from "@/lib/tipos";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/**
 * Para cada casa do ano (milhar, centena, dezena, unidade), a posição na fita do
 * datador em cada ano da linha. A fita só gira para a frente, como no carimbo:
 * de 1958 para 1961 a unidade passa por 9, 0 e chega em 1.
 */
function fitasDoDatador(anos: number[]) {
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
 * Linha do tempo da página inicial. O ano fica parado na tela, enorme, e os
 * algarismos giram como as fitas de um datador enquanto a pessoa rola; os
 * acontecimentos do ano sobem por baixo e esmaecem por cima, e a foto do ano
 * ocupa o fundo. Com "reduzir movimento", vira uma lista simples, ano a ano.
 */
export function LinhaDosAnos({ anos }: { anos: AnoResumo[] }) {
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
    return anos.map((a) => (ultimo = a.fundo ?? ultimo));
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
      gsap.set(marcador, { xPercent: 0 });

      gsap.set(blocos, { autoAlpha: 0, y: 90 });
      gsap.set(blocos[0], { autoAlpha: 1, y: 0 });
      gsap.set(camadas, { autoAlpha: 0 });
      gsap.set(camadas[0], { autoAlpha: 1 });
      fitasEl.forEach((el, c) => gsap.set(el, { yPercent: (-100 * fitas[c].pos[0]) / fitas[c].tamanho }));

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      for (let i = 0; i < n - 1; i++) {
        // sai o ano i (sobe e esmaece), giram as fitas, entra o ano i+1 (vem de baixo)
        tl.to(blocos[i], { autoAlpha: 0, y: -90, duration: 0.4, ease: "power1.in" }, i + 0.1);
        fitasEl.forEach((el, c) => {
          if (fitas[c].pos[i + 1] === fitas[c].pos[i]) return;
          tl.to(el, { yPercent: (-100 * fitas[c].pos[i + 1]) / fitas[c].tamanho, duration: 0.5, ease: "power2.inOut" }, i + 0.3);
        });
        tl.to(camadas[i + 1], { autoAlpha: 1, duration: 0.5 }, i + 0.35);
        tl.set(camadas[i], { autoAlpha: 0 }, i + 0.85);
        tl.to(blocos[i + 1], { autoAlpha: 1, y: 0, duration: 0.4, ease: "power1.out" }, i + 0.55);
        // a brasa da régua anda até a posição real do próximo ano
        tl.to(marcador, { xPercent: naRegua(anos[i + 1].ano), duration: 0.6, ease: "power1.inOut" }, i + 0.2);
      }
      tl.set({}, {}, n - 1);

      gatilho.current = ScrollTrigger.create({
        trigger: secao.current,
        pin: q("[data-palco]")[0],
        start: "top top",
        end: () => `+=${(n - 1) * window.innerHeight * 0.85}`,
        scrub: 0.5,
        animation: tl,
        snap: { snapTo: 1 / (n - 1), inertia: false, duration: { min: 0.2, max: 0.6 }, delay: 0.12, ease: "power1.inOut" },
        invalidateOnRefresh: true,
        onUpdate: (st) => {
          const i = Math.round(st.progress * (n - 1));
          setAtivo((a) => (a === i ? a : i));
        },
      });

      // Links do tipo /#ano-1958 (vindos da página de um acontecimento)
      const alvo = /^#ano-(\d{4})$/.exec(window.location.hash);
      const indice = alvo ? anos.findIndex((a) => a.ano === Number(alvo[1])) : -1;
      document.fonts?.ready.then(() => {
        ScrollTrigger.refresh();
        if (indice >= 0 && gatilho.current) window.scrollTo({ top: posicaoDoAno(gatilho.current, indice, n), behavior: "instant" });
      });
      return () => {
        gatilho.current = null;
      };
    },
    { scope: secao, dependencies: [animado, n], revertOnUpdate: true },
  );

  if (!n) {
    return (
      <section id="linha" className="mx-auto max-w-3xl px-6 py-24">
        <p className="text-lg text-tinta-desbotada">Ainda não há acontecimentos publicados.</p>
      </section>
    );
  }

  if (!animado) {
    return (
      <section ref={secao} id="linha" aria-labelledby="titulo-linha" className="mx-auto max-w-6xl px-6 py-24 sm:px-10">
        <h2 id="titulo-linha" className="tinta font-titulo text-[clamp(2.4rem,5vw,4rem)] leading-none">
          Linha do tempo
        </h2>
        <ol className="mt-12 space-y-20">
          {anos.map((a) => (
            <li key={a.ano} id={`ano-${a.ano}`} className="grid scroll-mt-24 gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12">
              <Link
                href={`/ano/${a.ano}`}
                className="self-start font-titulo text-[clamp(5rem,13vw,9rem)] leading-none text-[var(--tinta-destaque)] hover:text-brasa"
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
    if (st) window.scrollTo({ top: posicaoDoAno(st, i, n), behavior: "smooth" });
  };
  const primeiro = anos[0].ano;
  const ultimo = anos[n - 1].ano;
  const anoAtivo = anos[ativo];

  return (
    <section ref={secao} id="linha" aria-labelledby="titulo-linha" className="relative">
      <div data-palco className="relative isolate h-[100svh] overflow-hidden">
        {/* fotos dos anos, queimadas nas bordas */}
        <div aria-hidden="true" className="so-tema absolute inset-0 -z-10 bg-carvao">
          {anos.map((a, i) => (
            <div key={a.ano} data-camada className="absolute inset-0">
              {fundos[i] && Math.abs(i - ativo) <= 1 && (
                <Imagem src={fundos[i]!.src} alt="" fill sizes="100vw" className="foto-fundo object-cover" />
              )}
            </div>
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,10,6,0.72),rgba(16,10,6,0.45)_35%,rgba(16,10,6,0.9)_70%)] lg:bg-[linear-gradient(90deg,rgba(16,10,6,0.86),rgba(16,10,6,0.5)_45%,rgba(16,10,6,0.82))]" />
          <div className="moldura-queimada" />
        </div>

        <div className="mx-auto grid h-full max-w-[96rem] grid-rows-[auto_auto_1fr_auto] gap-y-3 px-6 pt-[84px] pb-8 sm:px-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto] lg:gap-x-12 lg:px-[clamp(3rem,7vw,8rem)] lg:pb-12">
          <header className="lg:col-span-2">
            <h2 id="titulo-linha" className="sombra-texto font-titulo text-2xl text-tinta-ferro sm:text-3xl">
              Linha do tempo
            </h2>
            <p className="sombra-texto text-base text-tinta-desbotada sm:text-lg">Role para passar os anos. Toque no ano para abrir.</p>
          </header>

          {/* o datador: um link para o ano que está na janela */}
          <div className="self-center">
            <Link href={`/ano/${anoAtivo.ano}`} aria-label={`Abrir ${anoAtivo.ano}`} className="group inline-block rounded-sm focus-visible:outline-offset-8">
              <span
                aria-hidden="true"
                className="datador sombra-texto text-[clamp(6rem,28vw,10rem)] transition-colors duration-300 group-hover:text-brasa sm:text-[clamp(8rem,24vw,13rem)] lg:text-[clamp(10rem,19vw,22rem)]"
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
              <span className="sombra-texto mt-1 flex items-center gap-2 text-lg text-tinta-desbotada transition-colors group-hover:text-brasa">
                Abrir {anoAtivo.ano} <ArrowRight aria-hidden="true" size={18} />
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

          {/* régua: cada ano na sua posição real entre o primeiro e o último */}
          <nav aria-label="Ir para o ano" className="so-tema relative pb-5 lg:col-span-2">
            <div className="relative mx-2 h-11">
              <div aria-hidden="true" className="absolute inset-x-0 top-5 h-px bg-tinta-desbotada/45" />
              <div aria-hidden="true" data-marcador className="pointer-events-none absolute inset-x-0 top-5 h-px">
                <span className="absolute top-1/2 left-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brasa shadow-[0_0_14px_4px_rgba(233,140,50,0.55)]" />
              </div>
              <ul>
                {anos.map((a, i) => (
                  <li key={a.ano} className="absolute top-0" style={{ left: `${naRegua(a.ano)}%` }}>
                    <button
                      type="button"
                      onClick={() => irPara(i)}
                      aria-current={i === ativo ? "true" : undefined}
                      className={`group absolute top-0 flex h-11 w-7 -translate-x-1/2 flex-col items-center max-md:pointer-events-none ${
                        i === ativo ? "text-brasa" : "text-tinta-desbotada hover:text-tinta-ferro"
                      }`}
                    >
                      <span aria-hidden="true" className="mt-3 h-4 w-px bg-current" />
                      <span className="sr-only">Ir para {a.ano}</span>
                      <span
                        aria-hidden="true"
                        className="mt-0.5 hidden font-titulo text-sm whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                      >
                        {a.ano}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <span aria-hidden="true" className="absolute top-full left-0 -mt-1 -translate-x-1/2 font-titulo text-base text-tinta-desbotada">
                {primeiro}
              </span>
              <span aria-hidden="true" className="absolute top-full right-0 -mt-1 translate-x-1/2 font-titulo text-base text-tinta-desbotada">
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
      <ul className="space-y-4 sm:space-y-5">
        {mostrados.map((e, i) => (
          <li key={e.slug} className={i > 0 ? "max-sm:hidden" : undefined}>
            <p className="sombra-texto text-[0.98rem] text-[var(--tinta-dourada)]">{e.data}</p>
            <Link
              href={`/evento/${e.slug}`}
              className="sombra-texto block font-titulo text-[clamp(1.45rem,2.6vw,2.15rem)] leading-tight text-tinta-ferro decoration-brasa/70 underline-offset-[6px] hover:underline"
            >
              {e.titulo}
            </Link>
            {e.resumo && <p className="sombra-texto mt-1 line-clamp-2 text-tinta-desbotada max-lg:hidden">{e.resumo}</p>}
          </li>
        ))}
      </ul>
      {a.eventos.length > 1 && (
        <p className="sombra-texto mt-3 text-tinta-desbotada sm:hidden">{plural(a.eventos.length, "acontecimento", "acontecimentos")} neste ano</p>
      )}
      {resto > 0 && <p className="sombra-texto mt-3 text-tinta-desbotada max-sm:hidden">e mais {plural(resto, "acontecimento", "acontecimentos")}</p>}

      {a.previas.length > 0 && (
        <ul className="mt-5 flex gap-3 sm:mt-6 sm:gap-4" aria-label={`Arquivos de ${a.ano}`}>
          {a.previas.map((p, i) => {
            const Icone = p.tipo === "imagem" ? null : ICONE_TIPO[p.tipo];
            return (
              <li
                key={p.id}
                className={`relative w-[4.4rem] bg-papel-queimado p-1 pb-3 shadow-[0_6px_14px_rgba(0,0,0,0.55)] sm:w-24 ${i % 2 ? "rotate-[2deg]" : "-rotate-[1.5deg]"}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-fuligem">
                  <Imagem src={p.src} alt={p.alt || p.titulo} fill sizes="96px" className="foto-antiga object-cover" />
                </div>
                {Icone && (
                  <span className="absolute right-0 bottom-0 grid h-6 w-6 translate-x-1/3 translate-y-1/3 place-items-center rounded-full bg-carvao text-[#f1e4c8]">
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
        <Link href={`/ano/${a.ano}`} className="inline-flex min-h-[44px] items-center gap-1.5 text-lg text-brasa underline-offset-4 hover:underline">
          Tudo de {a.ano} <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
    </article>
  );
}
