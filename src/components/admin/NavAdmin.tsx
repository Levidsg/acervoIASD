"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Contact, ExternalLink, FolderOpen, Inbox, LayoutDashboard, Tags, Users, UserRound } from "lucide-react";

export function NavAdmin({ ehAdmin, pendentes, marcacoes = 0 }: { ehAdmin: boolean; pendentes: number; marcacoes?: number }) {
  const caminho = usePathname();
  const itens = [
    { href: "/admin", rotulo: "Visão geral", Icone: LayoutDashboard },
    { href: "/admin/eventos", rotulo: "Eventos", Icone: CalendarDays },
    { href: "/admin/midias", rotulo: "Fotos e arquivos", Icone: FolderOpen },
    { href: "/admin/categorias", rotulo: "Categorias", Icone: Tags },
    { href: "/admin/contribuicoes", rotulo: "Contribuições", Icone: Inbox, contador: pendentes },
    { href: "/admin/pessoas", rotulo: "Pessoas", Icone: Contact, contador: marcacoes },
    ...(ehAdmin ? [{ href: "/admin/usuarios", rotulo: "Usuários", Icone: Users }] : []),
    { href: "/admin/conta", rotulo: "Minha conta", Icone: UserRound },
  ];
  const ativo = (h: string) => (h === "/admin" ? caminho === "/admin" : caminho.startsWith(h));
  return (
    <nav aria-label="Painel" className="overflow-x-auto">
      <ul className="flex gap-1 lg:flex-col">
        {itens.map(({ href, rotulo, Icone, contador }) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              data-tour={`nav-${href.split("/")[2] ?? "inicio"}`}
              aria-current={ativo(href) ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-2.5 rounded px-3 text-[1.02rem] transition-colors duration-150 ${
                ativo(href) ? "bg-lacre text-papel-velho" : "text-tinta-ferro hover:bg-sepia-cafe/12"
              }`}
            >
              <Icone aria-hidden="true" size={20} />
              <span className="whitespace-nowrap">{rotulo}</span>
              {contador ? (
                <span className="ml-auto rounded-full bg-tinta-ferro px-2 text-[0.85rem] text-papel-velho" aria-label={`${contador} pendentes`}>
                  {contador}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
        <li className="shrink-0 lg:mt-4">
          <a href="/" target="_blank" data-tour="nav-site" className="flex min-h-[44px] items-center gap-2.5 rounded px-3 text-tinta-desbotada hover:bg-sepia-cafe/12">
            <ExternalLink aria-hidden="true" size={20} /> <span className="whitespace-nowrap">Ver o site</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
