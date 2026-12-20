import type { Metadata, Viewport } from "next";
import { Newsreader, Hanken_Grotesk } from "next/font/google";
import { igreja, siteUrl } from "@/lib/config";
import "./globals.css";

// Serifa editorial (títulos e textos) com tamanho óptico; grotesca para menus, botões e datas.
const serifa = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--fonte-serifa", display: "swap" });
const grotesca = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--fonte-ui", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${igreja.nome} — Linha do Tempo`, template: `%s · ${igreja.nome}` },
  description: `A história da ${igreja.nome}, de ${igreja.anoFundacao} até hoje: fotos, vídeos, documentos e memórias.`,
  openGraph: { type: "website", locale: "pt_BR", siteName: igreja.nome },
};

export const viewport: Viewport = { themeColor: "#1a1612" };

// Aplica o modo leitura antes da pintura, sem piscar
const scriptModoLeitura = `try{if(localStorage.getItem('modo-leitura')==='1')document.documentElement.setAttribute('data-modo-leitura','')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${serifa.variable} ${grotesca.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptModoLeitura }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
