import type { Metadata, Viewport } from "next";
import { IM_Fell_English, EB_Garamond, Homemade_Apple } from "next/font/google";
import { FiltrosSvg } from "@/components/papel/FiltrosSvg";
import { igreja, siteUrl } from "@/lib/config";
import "./globals.css";

const fell = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--fonte-fell", display: "swap" });
const garamond = EB_Garamond({ weight: ["400", "500", "600"], style: ["normal", "italic"], subsets: ["latin"], variable: "--fonte-garamond", display: "swap" });
// Manuscrita é decorativa (uma por cartão): não precisa bloquear a primeira pintura.
const mao = Homemade_Apple({ weight: "400", subsets: ["latin"], variable: "--fonte-mao", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${igreja.nome} — Linha do Tempo`, template: `%s · ${igreja.nome}` },
  description: `A história da ${igreja.nome}, de ${igreja.anoFundacao} até hoje: fotos, vídeos, documentos e memórias.`,
  openGraph: { type: "website", locale: "pt_BR", siteName: igreja.nome },
};

export const viewport: Viewport = { themeColor: "#e9dcc0" };

// Aplica o modo leitura antes da pintura, sem piscar
const scriptModoLeitura = `try{if(localStorage.getItem('modo-leitura')==='1')document.documentElement.setAttribute('data-modo-leitura','')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fell.variable} ${garamond.variable} ${mao.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptModoLeitura }} />
      </head>
      <body>
        <FiltrosSvg />
        {children}
      </body>
    </html>
  );
}
