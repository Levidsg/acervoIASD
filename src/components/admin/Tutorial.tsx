"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CircleHelp, X } from "lucide-react";

/* ------------------------------------------------------------------
   Roteiros. Cada passo aponta para um elemento com data-tour="…";
   passos cujo elemento não existe na página (ex.: "Usuários" para
   quem não é administrador) são pulados. Sem `alvo`, a caixa aparece
   no meio da tela.
------------------------------------------------------------------- */

interface Passo {
  alvo?: string;
  titulo: string;
  texto: ReactNode;
}

interface Roteiro {
  id: string;
  /** Em que páginas este roteiro vale. */
  pagina: (caminho: string) => boolean;
  passos: Passo[];
}

const ROTEIROS: Roteiro[] = [
  {
    id: "painel",
    pagina: (c) => c === "/admin",
    passos: [
      {
        titulo: "Boas-vindas ao painel do acervo",
        texto: "Aqui a secretaria cadastra a história da igreja: acontecimentos, fotos, vídeos e documentos. Vou mostrar onde fica cada coisa. Use “Avançar” ou as setas do teclado.",
      },
      {
        alvo: "nav-eventos",
        titulo: "Eventos",
        texto: "Cada acontecimento da história (uma inauguração, um batismo, uma visita) é um evento. É ele que aparece na linha do tempo do site, no ano em que aconteceu.",
      },
      {
        alvo: "nav-midias",
        titulo: "Fotos e arquivos",
        texto: "A biblioteca com tudo que já foi enviado: fotos, vídeos, documentos e áudios. Um mesmo arquivo pode aparecer em mais de um evento.",
      },
      {
        alvo: "nav-categorias",
        titulo: "Categorias",
        texto: "Etiquetas para organizar os eventos, como “Batismos”, “Construção” ou “Música”.",
      },
      {
        alvo: "nav-contribuicoes",
        titulo: "Contribuições",
        texto: "Fotos e relatos que os membros mandam pelo site, em “Envie sua memória”. O número mostra quantas ainda esperam revisão.",
      },
      {
        alvo: "nav-usuarios",
        titulo: "Usuários",
        texto: "Só administradores veem esta área. Aqui você convida pessoas para o painel e decide se cada uma é Editor ou Administrador.",
      },
      {
        alvo: "nav-conta",
        titulo: "Minha conta",
        texto: "Seu nome e sua senha.",
      },
      {
        alvo: "nav-site",
        titulo: "Ver o site",
        texto: "Abre o site público numa nova aba, para conferir como ficou.",
      },
      {
        alvo: "novo-evento",
        titulo: "Comece por aqui",
        texto: "“Novo evento” cria um rascunho. Ele só aparece no site depois que você clicar em “Publicar”.",
      },
      {
        alvo: "enviar-arquivos",
        titulo: "Enviar arquivos",
        texto: "Para mandar muitas fotos ou documentos de uma vez. Dentro do evento também dá para enviar direto.",
      },
      {
        alvo: "numeros",
        titulo: "O acervo em números",
        texto: "Quantos eventos e arquivos já existem. Clique num número para ver a lista.",
      },
      {
        alvo: "alteracoes",
        titulo: "Últimas alterações",
        texto: "Quem criou, editou ou publicou o quê, e quando.",
      },
      {
        alvo: "botao-tutorial",
        titulo: "Pronto!",
        texto: "Para ver este tutorial de novo, clique aqui. Dentro de um evento e em “Fotos e arquivos” ele explica os botões daquela tela.",
      },
    ],
  },
  {
    id: "evento",
    pagina: (c) => /^\/admin\/eventos\/[^/]+$/.test(c) && c !== "/admin/eventos/novo",
    passos: [
      {
        titulo: "Editando um evento",
        texto: "Vou mostrar cada parte do formulário. O rascunho é salvo sozinho a cada 10 segundos.",
      },
      {
        alvo: "ed-titulo",
        titulo: "Título",
        texto: "O nome do acontecimento, como “Inauguração do templo”. O endereço da página no site é criado a partir dele, sem acentos.",
      },
      {
        alvo: "ed-data",
        titulo: "Data",
        texto: "Escolha quanto você sabe: o dia exato, só mês e ano, só o ano, ou uma data aproximada. O ano decide onde o evento aparece na linha do tempo.",
      },
      {
        alvo: "ed-resumo",
        titulo: "Resumo",
        texto: "Duas ou três linhas que aparecem na linha do tempo, antes de a pessoa abrir o evento.",
      },
      {
        alvo: "ed-texto",
        titulo: "Texto completo",
        texto: "A história com detalhes: quem estava, o que aconteceu, nomes citados. A barra de cima tem negrito, listas, títulos e citação.",
      },
      {
        alvo: "ed-midias",
        titulo: "Fotos, vídeos e documentos",
        texto: "Tudo o que pertence a este evento. Arraste pela alça para mudar a ordem e marque qual foto será a capa.",
      },
      {
        alvo: "ed-biblioteca",
        titulo: "Escolher da biblioteca",
        texto: "Para usar um arquivo que já foi enviado antes.",
      },
      {
        alvo: "ed-enviar",
        titulo: "Enviar novos arquivos",
        texto: "Abre a escolha de arquivos do computador. Também dá para arrastar os arquivos para dentro do quadro, ou colar o link de um vídeo do YouTube logo abaixo da lista.",
      },
      {
        alvo: "ed-categorias",
        titulo: "Categorias",
        texto: "Marque as categorias deste evento. Elas ajudam a encontrar acontecimentos parecidos.",
      },
      {
        alvo: "ed-status",
        titulo: "Rascunho ou publicado",
        texto: "Mostra se o evento já está no site e quando foi salvo pela última vez.",
      },
      {
        alvo: "ed-previa",
        titulo: "Pré-visualizar",
        texto: "Abre uma prévia de como a página vai ficar, sem publicar.",
      },
      {
        alvo: "ed-salvar",
        titulo: "Salvar",
        texto: "Salva agora, sem esperar o salvamento automático.",
      },
      {
        alvo: "ed-publicar",
        titulo: "Publicar",
        texto: "Coloca o evento no site. Antes disso, toda foto precisa de um texto alternativo (a descrição para quem não enxerga). Depois de publicado, este botão vira “Voltar para rascunho”.",
      },
    ],
  },
  {
    id: "arquivos",
    pagina: (c) => c === "/admin/midias",
    passos: [
      {
        alvo: "up-area",
        titulo: "Enviar arquivos",
        texto: "Arraste fotos, vídeos, documentos e áudios para cá, ou clique no botão para escolher. Pode mandar vários de uma vez. Depois de cada envio, preencha a ficha: título, data e, nas fotos, a descrição.",
      },
      {
        alvo: "up-link",
        titulo: "Vídeos do YouTube",
        texto: "Vídeos longos ficam melhor no YouTube. Cole o link aqui e o título e a miniatura vêm sozinhos.",
      },
      {
        alvo: "up-biblioteca",
        titulo: "Biblioteca",
        texto: "Tudo o que já foi enviado. Use a busca e os filtros para achar arquivos sem evento ou fotos ainda sem descrição. Clique num arquivo para editar a ficha.",
      },
      {
        alvo: "up-lixeira",
        titulo: "Lixeira",
        texto: "Arquivos excluídos ficam aqui por 30 dias, e dá para restaurar.",
      },
    ],
  },
];

const chave = (id: string) => `tutorial-visto:${id}`;
const elementoDo = (p?: Passo) => (p?.alvo ? document.querySelector<HTMLElement>(`[data-tour="${p.alvo}"]`) : null);
const EVENTO_ABRIR = "abrir-tutorial";

/** Botão do cabeçalho do painel que abre o tutorial da tela atual. */
export function BotaoTutorial() {
  return (
    <button
      type="button"
      data-tour="botao-tutorial"
      className="botao botao-contorno"
      onClick={() => window.dispatchEvent(new Event(EVENTO_ABRIR))}
    >
      <CircleHelp aria-hidden="true" size={18} /> Tutorial
    </button>
  );
}

interface Caixa {
  top: number;
  left: number;
  width: number;
  height: number;
}

const FOLGA = 8; // espaço entre o contorno e o elemento
const MARGEM = 16; // distância mínima das bordas da tela

/**
 * Tutorial guiado do painel. Contorna o elemento explicado, escurece o resto
 * e mostra uma caixa com a explicação e os botões Voltar / Avançar.
 * Abre sozinho na primeira visita a cada tela (lembrado neste navegador).
 */
export function Tutorial() {
  const caminho = usePathname();
  const router = useRouter();
  const [roteiro, setRoteiro] = useState<Roteiro | null>(null);
  const [passos, setPassos] = useState<Passo[]>([]);
  const [indice, setIndice] = useState(0);
  const [alvo, setAlvo] = useState<Caixa | null>(null);
  const [tamanhoCaixa, setTamanhoCaixa] = useState({ w: 360, h: 220 });
  const caixa = useRef<HTMLDivElement>(null);
  const avancar = useRef<HTMLButtonElement>(null);
  const pendente = useRef<string | null>(null);
  const focoAnterior = useRef<HTMLElement | null>(null);

  const iniciar = useCallback((r: Roteiro) => {
    const validos = r.passos.filter((p) => !p.alvo || document.querySelector(`[data-tour="${p.alvo}"]`));
    if (!validos.length) return;
    focoAnterior.current = document.activeElement as HTMLElement | null;
    setPassos(validos);
    setIndice(0);
    setRoteiro(r);
  }, []);

  const fechar = useCallback(() => {
    if (roteiro) {
      try {
        localStorage.setItem(chave(roteiro.id), "1");
      } catch {}
    }
    setRoteiro(null);
    setAlvo(null);
    focoAnterior.current?.focus?.();
  }, [roteiro]);

  // Primeira visita a uma tela com roteiro: abre sozinho (espera a página montar).
  useEffect(() => {
    const r = ROTEIROS.find((x) => x.pagina(caminho));
    if (!r) return;
    let visto = false;
    try {
      visto = localStorage.getItem(chave(r.id)) === "1";
    } catch {}
    const pedido = pendente.current === r.id;
    if (visto && !pedido) return;
    pendente.current = null;
    const t = window.setTimeout(() => iniciar(r), pedido ? 300 : 700);
    return () => window.clearTimeout(t);
  }, [caminho, iniciar]);

  // Botão "Tutorial": abre o roteiro desta tela ou leva ao da Visão geral.
  useEffect(() => {
    const abrir = () => {
      const r = ROTEIROS.find((x) => x.pagina(caminho));
      if (r) iniciar(r);
      else {
        pendente.current = "painel";
        router.push("/admin");
      }
    };
    window.addEventListener(EVENTO_ABRIR, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR, abrir);
  }, [caminho, iniciar, router]);

  // Mudou de página no meio do tutorial: encerra sem marcar como visto.
  useEffect(() => {
    setRoteiro((r) => (r && !r.pagina(caminho) ? null : r));
  }, [caminho]);

  const passo = roteiro ? passos[indice] : undefined;

  // Leva o elemento do passo até o meio da tela e acompanha a posição dele.
  useEffect(() => {
    if (!passo) return;
    const el = elementoDo(passo);
    if (!el) {
      setAlvo(null);
      return;
    }
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // centraliza também na horizontal (o menu do painel rola de lado no celular)
    el.scrollIntoView({ block: "center", inline: "center", behavior: suave ? "smooth" : "auto" });
    const medir = () => {
      const r = el.getBoundingClientRect();
      setAlvo({ top: r.top - FOLGA, left: r.left - FOLGA, width: r.width + FOLGA * 2, height: r.height + FOLGA * 2 });
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    window.addEventListener("scroll", medir, true);
    window.addEventListener("resize", medir);
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", medir, true);
      window.removeEventListener("resize", medir);
    };
  }, [passo]);

  // Tamanho real da caixa, para posicioná-la sem sair da tela.
  useLayoutEffect(() => {
    if (!caixa.current) return;
    const el = caixa.current;
    const obs = new ResizeObserver(() => setTamanhoCaixa({ w: el.offsetWidth, h: el.offsetHeight }));
    obs.observe(el);
    return () => obs.disconnect();
  }, [roteiro]);

  // Foco no botão principal a cada passo, para quem usa teclado ou leitor de tela.
  useEffect(() => {
    if (passo) avancar.current?.focus({ preventScroll: true });
  }, [passo]);

  const ultimo = indice === passos.length - 1;
  const proximo = useCallback(() => (ultimo ? fechar() : setIndice((i) => i + 1)), [ultimo, fechar]);
  const anterior = useCallback(() => setIndice((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    if (!roteiro) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
      else if (e.key === "ArrowRight") proximo();
      else if (e.key === "ArrowLeft") anterior();
      else if (e.key === "Tab" && caixa.current) {
        // mantém o foco dentro da caixa
        const focaveis = caixa.current.querySelectorAll<HTMLElement>("button");
        const primeiro = focaveis[0];
        const fim = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) {
          e.preventDefault();
          fim.focus();
        } else if (!e.shiftKey && document.activeElement === fim) {
          e.preventDefault();
          primeiro.focus();
        }
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [roteiro, fechar, proximo, anterior]);

  if (!roteiro || !passo) return null;

  // Posição da caixa: embaixo do elemento; se não couber, em cima; senão, no rodapé da tela.
  const vw = typeof window === "undefined" ? 1024 : window.innerWidth;
  const vh = typeof window === "undefined" ? 768 : window.innerHeight;
  let estiloCaixa: React.CSSProperties;
  if (!alvo) {
    estiloCaixa = { top: Math.max(MARGEM, (vh - tamanhoCaixa.h) / 2), left: Math.max(MARGEM, (vw - tamanhoCaixa.w) / 2) };
  } else {
    const left = Math.min(Math.max(MARGEM, alvo.left), vw - tamanhoCaixa.w - MARGEM);
    const abaixo = alvo.top + alvo.height + 12;
    const acima = alvo.top - tamanhoCaixa.h - 12;
    if (abaixo + tamanhoCaixa.h <= vh - MARGEM) estiloCaixa = { top: abaixo, left };
    else if (acima >= MARGEM) estiloCaixa = { top: acima, left };
    else estiloCaixa = { top: vh - tamanhoCaixa.h - MARGEM, left };
  }

  return (
    <div className="fixed inset-0 z-[100]">
      {/* bloqueia cliques na página enquanto o tutorial está aberto */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} aria-hidden="true" />
      {alvo ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-md border-[3px] border-lacre transition-all duration-300 ease-out motion-reduce:transition-none"
          style={{ ...alvo, boxShadow: "0 0 0 9999px rgba(24, 19, 14, 0.62)" }}
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[rgba(24,19,14,0.62)]" />
      )}

      <div
        ref={caixa}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tutorial-titulo"
        aria-describedby="tutorial-texto"
        className="absolute w-[min(380px,calc(100vw-32px))] rounded-md border border-sepia-cafe/40 bg-papel-claro p-5 shadow-[0_18px_50px_rgba(0,0,0,0.35)] transition-[top,left] duration-300 ease-out motion-reduce:transition-none"
        style={estiloCaixa}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="font-ui text-[0.85rem] text-tinta-desbotada">
            Passo {indice + 1} de {passos.length}
          </p>
          <button type="button" onClick={fechar} className="-mt-1.5 -mr-1.5 grid h-9 w-9 place-items-center rounded text-tinta-desbotada hover:bg-sepia-cafe/12 hover:text-tinta-ferro" aria-label="Fechar tutorial">
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-papiro" aria-hidden="true">
          <div className="h-full bg-lacre transition-[width] duration-300" style={{ width: `${((indice + 1) / passos.length) * 100}%` }} />
        </div>
        <h2 id="tutorial-titulo" className="mt-3 font-titulo text-[1.5rem] leading-tight">
          {passo.titulo}
        </h2>
        <p id="tutorial-texto" className="mt-2 text-[1.02rem] leading-relaxed" aria-live="polite">
          {passo.texto}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={fechar} className="min-h-[44px] px-1 font-ui text-[0.9rem] text-tinta-desbotada underline underline-offset-4 hover:text-tinta-ferro">
            Pular tutorial
          </button>
          <div className="flex gap-2">
            {indice > 0 && (
              <button type="button" onClick={anterior} className="botao botao-contorno">
                Voltar
              </button>
            )}
            <button ref={avancar} type="button" onClick={proximo} className="botao botao-lacre">
              {ultimo ? "Concluir" : "Avançar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
