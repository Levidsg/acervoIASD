"use client";
import { useRef } from "react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, CustomEase);

/*
 * Curvas de aceleração desenhadas como no editor de gráficos (tempo no eixo x, progresso
 * no y, de 0,0 até 1,1). As duas são "ease in": saem paradas e ganham velocidade no fim.
 *
 *  avanço do monograma           esmaecer do papel
 *  1 ┤                 ╭         1 ┤              ╭
 *    │                ╱            │            ╱
 *    │              ╱              │         ╱
 *    │           ╭─╯               │     ╭─╯
 *  0 ┼──────────╯                0 ┼────╯
 *    0                 1           0              1
 */
const CURVAS = {
  // longa saída parada, depois um mergulho forte: a câmera é puxada para dentro da palavra
  avanco: "M0,0 C0.5,0 0.72,0.04 0.84,0.22 0.93,0.36 0.97,0.62 1,1",
  // o papel demora a ceder e some de uma vez no final do avanço
  esmaecer: "M0,0 C0.6,0 0.8,0.3 1,1",
};

interface Props {
  className?: string;
  "aria-labelledby"?: string;
  children: React.ReactNode;
}

/** Monograma da entrada: as letras são janelas recortadas no papel. */
const MONOGRAMA = "IASD";

/**
 * Entrada do acervo. A tela é uma folha de papel envelhecido com o monograma IASD
 * recortado nela; pelas letras se vê a primeira foto, que vai sendo revelada como uma
 * cópia no banho do revelador (as sombras primeiro, depois os meios-tons). Então o
 * monograma avança a partir do centro da palavra enquanto o papel em volta esmaece e
 * mostra a página; o título entra por último, como a etiqueta da obra.
 *
 * Toca uma vez por visita (de novo depois de 30 min longe), só na primeira página aberta (o script no <head> marca
 * `html.revelar` antes da pintura). Qualquer toque, tecla ou rolagem acelera até o fim.
 * Sem a marca (visitas seguintes, "reduzir movimento", modo leitura), nada disso existe.
 */
export function Revelacao({ className, children, ...resto }: Props) {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      // a visita continua enquanto a pessoa volta à página inicial antes de 30 min
      try {
        localStorage.setItem("revelado", String(Date.now()));
      } catch {}
      if (!html.classList.contains("revelar")) return;
      if (!CustomEase.get("avanco")) {
        CustomEase.create("avanco", CURVAS.avanco);
        CustomEase.create("esmaecer", CURVAS.esmaecer);
      }
      const q = gsap.utils.selector(raiz);
      const cortina = q("[data-revela='cortina']")[0] as HTMLElement | undefined;
      const letras = raiz.current?.querySelector<SVGGElement>("[data-revela='letras']");
      const texto = raiz.current?.querySelector<SVGTextElement>("[data-revela='letras'] text");
      const legenda = q("[data-revela='legenda-logo']");
      const foto = q("[data-revela='foto']");
      const titulo = q("[data-revela='titulo']");
      const seguintes = q("[data-revela='depois']");
      const cabecalho = document.querySelector<HTMLElement>(".cabecalho");
      if (!cortina || !letras || !texto) {
        html.classList.remove("revelar");
        return;
      }

      // Estado inicial em linha, para a marca do <html> poder sair a qualquer momento
      gsap.set(cortina, { display: "block" });
      gsap.set(foto, { filter: "brightness(7) sepia(0.9) contrast(0.82)", backgroundColor: "#f1e9d6" });
      // a entrada do título fica por conta desta sequência, não da animação de CSS
      gsap.set(q(".titulo-entra"), { animation: "none" });
      gsap.set(titulo, { clipPath: "inset(0% 0% 100% 0%)", y: "0.35em" });
      gsap.set(seguintes, { opacity: 0, y: 12 });
      gsap.set(legenda, { opacity: 0, y: 8 });
      if (cabecalho) gsap.set(cabecalho, { opacity: 0 });
      html.classList.remove("revelar");

      const etiqueta = { b: 100 };
      const recortarEtiqueta = () => gsap.set(titulo, { clipPath: `inset(0% 0% ${etiqueta.b}% 0%)` });

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          gsap.set(cortina, { clearProps: "display,opacity" });
          gsap.set(letras, { clearProps: "transform" });
          gsap.set([foto, titulo, seguintes, legenda], { clearProps: "clipPath,filter,opacity,transform,backgroundColor" });
          if (cabecalho) gsap.set(cabecalho, { clearProps: "opacity" });
          parar();
        },
      });

      let comecou = false;
      const comecar = () => {
        if (comecou) return;
        comecou = true;

        // o avanço: a palavra cresce a partir do seu próprio centro (a medida depende da
        // fonte já carregada) enquanto o papel em volta esmaece
        const H = window.innerHeight;
        const caixa = texto.getBBox();
        const cx = caixa.x + caixa.width / 2;
        const cy = H / 2;

        tl
          // no banho: pelas letras, as sombras aparecem primeiro, depois os meios-tons
          .to(foto, { filter: "brightness(1) sepia(0) contrast(1)", duration: 1.6, ease: "power1.inOut" }, 0.2)
          .to(legenda, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.55)
          .to(legenda, { opacity: 0, duration: 0.3, ease: "power1.in" }, 1.85)
          // o monograma cresce até a janela ser a tela inteira
          // keyframes: um respiro lento (a palavra se aproxima um pouco) e o avanço na curva
          .to(
            letras,
            {
              svgOrigin: `${cx} ${cy}`,
              keyframes: [
                { scale: 1.08, duration: 0.5, ease: "sine.inOut" },
                { scale: 7, duration: 1.0, ease: "avanco" },
              ],
            },
            1.85,
          )
          .to(cortina, { opacity: 0, duration: 0.95, ease: "esmaecer" }, 2.4)
          .set(cortina, { display: "none" }, 3.3)
          // a etiqueta da obra
          .to(etiqueta, { b: -12, duration: 0.85, ease: "expo.out", onUpdate: recortarEtiqueta }, 3.1)
          .to(titulo, { y: 0, duration: 0.85, ease: "expo.out" }, 3.1)
          .to(seguintes, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08 }, 3.35);
        if (cabecalho) tl.to(cabecalho, { opacity: 1, duration: 0.5, ease: "power1.out" }, 3.25);
        tl.play();
      };

      // pressa: um gesto de verdade (rolar, clicar, tocar e soltar, tecla) leva ao fim depressa.
      // Só encostar o dedo não conta: quem segura o celular encosta na tela sem querer.
      const apressar = () => tl.timeScale(6);
      const eventos = ["click", "keydown", "wheel", "touchmove"] as const;
      eventos.forEach((e) => window.addEventListener(e, apressar, { passive: true }));
      function parar() {
        eventos.forEach((e) => window.removeEventListener(e, apressar));
      }

      // espera a fonte do monograma e a primeira foto (no máximo um instante)
      const img = raiz.current?.querySelector<HTMLImageElement>("[data-revela='foto'] img");
      const pronta = Promise.all([document.fonts.ready, img && !img.complete ? img.decode().catch(() => {}) : null]);
      pronta.then(comecar, comecar);
      gsap.delayedCall(1, comecar);

      return () => {
        parar();
        html.classList.remove("revelar");
        if (cabecalho) gsap.set(cabecalho, { clearProps: "opacity" });
      };
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className={className} {...resto}>
      {/* a folha de papel com o monograma recortado (só na entrada) */}
      <div data-revela="cortina" aria-hidden="true" className="cortina-logo pointer-events-none fixed inset-0 z-[60]">
        <svg className="absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="papel-luz" cx="50%" cy="47%" r="75%">
              <stop offset="0%" stopColor="#efe6d1" />
              <stop offset="55%" stopColor="#e4d8bd" />
              <stop offset="100%" stopColor="#cdbb96" />
            </radialGradient>
            <mask id="janela-logo" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
              <rect width="100%" height="100%" fill="white" />
              <g data-revela="letras">
                <text x="50%" y="50%" dy="0.34em" textAnchor="middle" fill="black" className="monograma">
                  {MONOGRAMA}
                </text>
              </g>
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#papel-luz)" mask="url(#janela-logo)" />
        </svg>
        <p data-revela="legenda-logo" className="legenda-logo absolute inset-x-0 text-center font-titulo italic">
          Erechim — Acervo histórico
        </p>
      </div>
      {children}
    </section>
  );
}
