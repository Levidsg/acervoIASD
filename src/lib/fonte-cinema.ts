import localFont from "next/font/local";

/** Bodoni: a letra das cartelas e dos anos do site público. Fica no projeto (src/app/fontes). */
export const fonteCinema = localFont({
  src: [
    { path: "../app/fontes/bodoni-moda.woff2", weight: "400 900", style: "normal" },
    { path: "../app/fontes/bodoni-moda-italico.woff2", weight: "400 900", style: "italic" },
  ],
  variable: "--fonte-cinema",
  display: "swap",
  fallback: ["Didot", "Georgia", "serif"],
});
