"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { ModoLeitura } from "./ModoLeitura";
import { travarRolagem } from "@/lib/rolagem";

const LINKS = [
  { href: "/", rotulo: "Linha do tempo" },
  { href: "/fotos", rotulo: "Fotos" },
  { href: "/videos", rotulo: "Vídeos" },
  { href: "/documentos", rotulo: "Documentos" },
  { href: "/pessoas", rotulo: "Pessoas" },
];

/** Páginas que começam com uma imagem em tela cheia: o cabeçalho fica por cima dela, sem espaçador. */
const sobreImagem = (caminho: string) => caminho === "/" || caminho.startsWith("/ano/") || caminho.startsWith("/evento/");

/** Faixa preta fixa, como a tarja de cima da tela de cinema: nome à esquerda, seções, enviar memória e modo leitura. */
export function Cabecalho({ nomeCurto }: { nomeCurto: string }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const ativo = (href: string) =>
    href === "/" ? caminho === "/" || caminho.startsWith("/ano/") || caminho.startsWith("/evento/") : href === "/pessoas" ? caminho.startsWith("/pessoa") : caminho.startsWith(href);

  useEffect(() => setAberto(false), [caminho]);

  // menu aberto: a página por trás não rola, Esc fecha, e ao passar para a tela larga ele some
  useEffect(() => {
    if (!aberto) return;
    travarRolagem(true);
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    const largura = window.matchMedia("(min-width: 768px)");
    const fecharSeLargo = () => largura.matches && setAberto(false);
    window.addEventListener("keydown", tecla);
    largura.addEventListener("change", fecharSeLargo);
    return () => {
      travarRolagem(false);
      window.removeEventListener("keydown", tecla);
      largura.removeEventListener("change", fecharSeLargo);
    };
  }, [aberto]);

  return (
    <>
      <header className="cabecalho fixed inset-x-0 top-0 z-40 border-b border-[var(--linha)] bg-[#0e0c0a]">
        <div className="relative z-10 flex h-[72px] items-center gap-8 px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
          <Link href="/" className="mr-auto flex items-baseline gap-2.5 leading-none whitespace-nowrap text-tinta-ferro">
            <span className="font-titulo text-[1.5rem] font-semibold tracking-[-0.01em]">{nomeCurto}</span>
            <span className="hidden font-ui text-[0.8rem] text-tinta-desbotada lg:inline">Acervo histórico</span>
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={ativo(l.href) ? "page" : undefined}
                    className={`group relative inline-flex min-h-[44px] items-center px-3 font-ui text-[0.95rem] font-medium transition-colors duration-200 ${
                      ativo(l.href) ? "text-tinta-ferro" : "text-tinta-ferro/65 hover:text-tinta-ferro"
                    }`}
                  >
                    {l.rotulo}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3 -bottom-[14px] h-[2px] bg-lacre transition-transform duration-300 origin-left ${ativo(l.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/busca"
              aria-label="Buscar no acervo"
              title="Buscar no acervo"
              aria-current={caminho.startsWith("/busca") ? "page" : undefined}
              className="inline-flex size-11 items-center justify-center text-tinta-ferro/70 transition-colors duration-200 hover:text-tinta-ferro aria-[current=page]:text-tinta-ferro"
            >
              <Search aria-hidden="true" size={20} />
            </Link>
            <Link href="/contato" className="botao botao-contorno !min-h-[40px] !px-4 !text-[0.9rem]">
              Envie sua memória
            </Link>
            <ModoLeitura compacto />
          </div>
          <button
            type="button"
            className="-mr-2 inline-flex min-h-[44px] items-center gap-2 px-2 font-ui text-base font-medium text-tinta-ferro md:hidden"
            aria-expanded={aberto}
            aria-controls="menu-movel"
            onClick={() => setAberto((v) => !v)}
          >
            {aberto ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
            Menu
          </button>
        </div>
        {aberto && (
          <nav
            id="menu-movel"
            aria-label="Principal"
            data-lenis-prevent
            className="fixed inset-0 h-[100dvh] overflow-y-auto overscroll-contain bg-[#0e0c0a] px-6 [html[data-modo-leitura]_&]:bg-[#f7f4ee] pt-[72px] pb-[max(2.5rem,env(safe-area-inset-bottom))] md:hidden"
          >
            <ul className="flex flex-col border-t border-[var(--linha)] pt-4">
              {[...LINKS, { href: "/busca", rotulo: "Buscar no acervo" }, { href: "/contato", rotulo: "Envie sua memória" }].map((l) => (
                <li key={l.href} className="border-b border-[var(--linha)]">
                  <Link
                    href={l.href}
                    onClick={() => setAberto(false)}
                    aria-current={ativo(l.href) ? "page" : undefined}
                    className={`flex items-baseline justify-between py-4 font-titulo text-[2.2rem] leading-tight ${ativo(l.href) ? "text-tinta-destaque italic" : "text-tinta-ferro"}`}
                  >
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ModoLeitura />
            </div>
          </nav>
        )}
      </header>
      {!sobreImagem(caminho) && <div aria-hidden="true" className="h-[72px]" />}
    </>
  );
}
