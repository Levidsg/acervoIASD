"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { ModoLeitura } from "./ModoLeitura";

const LINKS = [
  { href: "/", rotulo: "Início" },
  { href: "/fotos", rotulo: "Fotos" },
  { href: "/videos", rotulo: "Vídeos" },
  { href: "/documentos", rotulo: "Documentos" },
];

/** Páginas que começam com uma imagem em tela cheia: o topo fica transparente por cima dela. */
const sobreImagem = (caminho: string) => caminho === "/" || caminho.startsWith("/ano/");

/** Faixa fina no topo: nome curto à esquerda, as quatro seções e, no canto, enviar memória e modo leitura. */
export function Cabecalho({ nomeCurto }: { nomeCurto: string }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);
  const transparente = sobreImagem(caminho) && !rolou && !aberto;
  const ativo = (href: string) => (href === "/" ? caminho === "/" || caminho.startsWith("/ano/") : caminho.startsWith(href));

  useEffect(() => {
    const medir = () => setRolou(window.scrollY > 40);
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    return () => window.removeEventListener("scroll", medir);
  }, []);

  useEffect(() => setAberto(false), [caminho]);

  return (
    <>
      <header
        className={`cabecalho fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
          transparente ? "bg-transparent" : "fundo-noite shadow-[0_1px_0_rgba(201,147,90,0.22),0_10px_30px_rgba(0,0,0,0.35)]"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[96rem] items-center gap-6 px-6 sm:px-12 lg:px-[clamp(3rem,7vw,8rem)]">
          <Link href="/" className="sombra-texto mr-auto font-titulo text-[1.55rem] leading-none whitespace-nowrap text-tinta-ferro hover:text-brasa">
            {nomeCurto}
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={ativo(l.href) ? "page" : undefined}
                    className={`sombra-texto inline-flex min-h-[44px] items-center gap-2 text-[1.1rem] transition-colors duration-200 hover:text-brasa ${
                      ativo(l.href) ? "text-brasa" : "text-tinta-ferro"
                    }`}
                  >
                    {ativo(l.href) && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brasa shadow-[0_0_8px_2px_rgba(233,140,50,0.6)]" />}
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <span aria-hidden="true" className="h-5 w-px bg-tinta-desbotada/40" />
            <Link href="/contato" className="sombra-texto inline-flex min-h-[44px] items-center text-[1.1rem] text-tinta-desbotada hover:text-brasa">
              Envie sua memória
            </Link>
            <ModoLeitura compacto />
          </div>
          <button
            type="button"
            className="sombra-texto -mr-2 inline-flex min-h-[44px] items-center gap-2 px-2 text-lg text-tinta-ferro md:hidden"
            aria-expanded={aberto}
            aria-controls="menu-movel"
            onClick={() => setAberto((v) => !v)}
          >
            {aberto ? <X aria-hidden="true" size={24} /> : <Menu aria-hidden="true" size={24} />}
            Menu
          </button>
        </div>
        {aberto && (
          <nav id="menu-movel" aria-label="Principal" className="fundo-noite min-h-[calc(100svh-68px)] border-t border-sepia-cafe/30 px-6 pt-6 pb-10 md:hidden">
            <ul className="flex flex-col">
              {[...LINKS, { href: "/contato", rotulo: "Envie sua memória" }].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setAberto(false)}
                    aria-current={ativo(l.href) ? "page" : undefined}
                    className={`block py-2.5 font-titulo text-[2.4rem] leading-tight ${ativo(l.href) ? "text-brasa" : "text-tinta-ferro"}`}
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
      {!sobreImagem(caminho) && <div aria-hidden="true" className="h-[68px]" />}
    </>
  );
}
