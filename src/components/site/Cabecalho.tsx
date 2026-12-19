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

/** Páginas que começam com uma imagem em tela cheia: o menu fica transparente por cima dela. */
const sobreImagem = (caminho: string) => caminho === "/" || caminho.startsWith("/ano/");

export function Cabecalho({ nome }: { nome: string }) {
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

  return (
    <>
      <header
        className={`cabecalho fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
          transparente ? "bg-gradient-to-b from-carvao/75 to-transparent" : "bg-carvao/92 shadow-[0_1px_0_rgba(201,147,90,0.25)] backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="sombra-texto max-w-[60vw] font-titulo text-lg leading-tight text-tinta-ferro sm:text-xl lg:max-w-xs">
            {nome}
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={ativo(l.href) ? "page" : undefined}
                className={`sombra-texto relative rounded px-4 py-2 font-titulo text-xl transition-colors duration-200 hover:text-brasa ${
                  ativo(l.href) ? "text-brasa" : "text-tinta-ferro"
                }`}
              >
                {l.rotulo}
                {ativo(l.href) && <span aria-hidden="true" className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded bg-brasa" />}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/contato" className="botao botao-contorno !min-h-[42px] !px-3 text-base">
              Envie sua memória
            </Link>
            <ModoLeitura />
          </div>
          <button
            type="button"
            className="botao botao-contorno lg:hidden"
            aria-expanded={aberto}
            aria-controls="menu-movel"
            onClick={() => setAberto((v) => !v)}
          >
            {aberto ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
            <span>Menu</span>
          </button>
        </div>
        {aberto && (
          <nav id="menu-movel" aria-label="Principal" className="border-t border-sepia-cafe/30 px-4 pb-5 lg:hidden">
            <ul className="flex flex-col">
              {[...LINKS, { href: "/contato", rotulo: "Envie sua memória" }].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setAberto(false)}
                    aria-current={ativo(l.href) ? "page" : undefined}
                    className={`block py-3 font-titulo text-2xl ${ativo(l.href) ? "text-brasa" : "text-tinta-ferro"}`}
                  >
                    {l.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
            <ModoLeitura />
          </nav>
        )}
      </header>
      {!sobreImagem(caminho) && <div aria-hidden="true" className="h-[68px]" />}
    </>
  );
}
