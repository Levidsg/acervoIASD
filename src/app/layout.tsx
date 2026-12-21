import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { igreja, siteUrl } from "@/lib/config";
import "./globals.css";

// Serifa editorial (títulos e textos) com tamanho óptico; grotesca para menus, botões e datas.
// Os arquivos ficam no projeto (src/app/fontes): o build não depende do Google Fonts.
const serifa = localFont({
  src: [
    { path: "./fontes/newsreader.woff2", weight: "200 800", style: "normal" },
    { path: "./fontes/newsreader-italico.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--fonte-serifa",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
const grotesca = localFont({
  src: "./fontes/hanken-grotesk.woff2",
  weight: "400 600",
  variable: "--fonte-ui",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${igreja.nome} — Linha do Tempo`, template: `%s · ${igreja.nome}` },
  description: `A história da ${igreja.nome}, de ${igreja.anoFundacao} até hoje: fotos, vídeos, documentos e memórias.`,
  openGraph: { type: "website", locale: "pt_BR", siteName: igreja.nome },
};

export const viewport: Viewport = { themeColor: "#1a1612" };

// Aplica o modo leitura antes da pintura, sem piscar
const scriptModoLeitura = `try{if(localStorage.getItem('modo-leitura')==='1')document.documentElement.setAttribute('data-modo-leitura','')}catch(e){}`;

// Marca a revelação de entrada antes da pintura: só na página inicial, uma vez por
// visita (de novo quando a pessoa volta depois de 30 min; no celular a aba dura dias,
// então sessionStorage não serve), sem modo leitura e sem "reduzir movimento". Se o
// JavaScript do site não chegar (8 s dá conta de um celular lento no 4G), a marca sai
// sozinha e a página aparece como está.
const scriptRevelacao = `try{var d=document.documentElement,v=+localStorage.getItem('revelado')||0;if(location.pathname==='/'&&!d.hasAttribute('data-modo-leitura')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Date.now()-v>18e5){d.classList.add('revelar');setTimeout(function(){d.classList.remove('revelar')},8000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${serifa.variable} ${grotesca.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptModoLeitura }} />
        <script dangerouslySetInnerHTML={{ __html: scriptRevelacao }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
