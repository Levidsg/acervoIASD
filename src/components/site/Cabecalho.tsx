"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ModoLeitura } from "./ModoLeitura";

const LINKS = [
  { href: "/", rotulo: "Linha do tempo" },
  { href: "/acervo", rotulo: "Acervo" },
  { href: "/sobre", rotulo: "Sobre" },
  { href: "/contato", rotulo: "Envie sua memória" },
];

export function Cabecalho({ nome }: { nome: string }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const ativo = (href: string) => (href === "/" ? caminho === "/" : caminho.startsWith(href));
  return (
    <header className="relative z-30 border-b border-sepia-cafe/30 bg-papiro/80 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-titulo text-xl leading-tight text-tinta-ferro sm:text-2xl">
          {nome}
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={ativo(l.href) ? "page" : undefined}
              className={`rounded px-3 py-2 text-[1.05rem] transition-colors duration-150 hover:bg-sepia-cafe/10 ${
                ativo(l.href) ? "text-lacre underline decoration-2 underline-offset-[6px]" : "text-tinta-ferro"
              }`}
            >
              {l.rotulo}
            </Link>
          ))}
          <span className="ml-2">
            <ModoLeitura />
          </span>
        </nav>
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
        <nav id="menu-movel" aria-label="Principal" className="border-t border-sepia-cafe/30 px-4 pb-4 lg:hidden">
          <ul className="flex flex-col">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setAberto(false)}
                  aria-current={ativo(l.href) ? "page" : undefined}
                  className={`block py-3 text-lg ${ativo(l.href) ? "text-lacre" : "text-tinta-ferro"}`}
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
  );
}
