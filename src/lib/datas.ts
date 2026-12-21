import type { PrecisaoData } from "./tipos";

const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

/** Lê "AAAA-MM-DD" sem passar por fuso horário. */
export function partesData(data: string) {
  const [a, m, d] = data.slice(0, 10).split("-").map(Number);
  return { ano: a, mes: m, dia: d };
}

export function anoDe(data: string) {
  return partesData(data).ano;
}

export function decadaDe(data: string) {
  return Math.floor(anoDe(data) / 10) * 10;
}

export function nomeMes(mes: number) {
  return MESES[mes - 1] ?? "";
}

export function formatarData(data: string, precisao: PrecisaoData = "dia") {
  const { ano, mes, dia } = partesData(data);
  switch (precisao) {
    case "ano":
      return String(ano);
    case "aproximada":
      return `por volta de ${ano}`;
    case "mes":
      return `${nomeMes(mes)} de ${ano}`;
    default:
      return `${dia} de ${nomeMes(mes)} de ${ano}`;
  }
}

export function formatarDataSimples(data: string | null) {
  if (!data) return "";
  return formatarData(data, "dia");
}

export function formatarDataHora(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(iso));
}

/** Monta a data do banco a partir do que o editor informou. */
export function montarData(precisao: PrecisaoData, ano: number, mes?: number, dia?: number) {
  const mm = String(precisao === "dia" || precisao === "mes" ? mes || 1 : 1).padStart(2, "0");
  const dd = String(precisao === "dia" ? dia || 1 : 1).padStart(2, "0");
  return `${String(ano).padStart(4, "0")}-${mm}-${dd}`;
}

/**
 * Película da década: a cor chapada das cartelas, como os filmes mudos tingidos
 * por cena. Todas aguentam texto creme (#F6EEDC) com contraste AA.
 */
const PELICULAS: Record<number, { cor: string; nome: string }> = {
  1940: { cor: "#6e4a1c", nome: "sépia" },
  1950: { cor: "#7c4b14", nome: "âmbar" },
  1960: { cor: "#2f5e45", nome: "verde" },
  1970: { cor: "#8c3a4e", nome: "rosa" },
  1980: { cor: "#26478a", nome: "azul" },
  1990: { cor: "#9a3324", nome: "vermelho" },
  2000: { cor: "#136456", nome: "petróleo" },
  2010: { cor: "#55601f", nome: "oliva" },
  2020: { cor: "#2b3f6e", nome: "anil" },
};

export function peliculaDaDecada(ano: number | undefined) {
  if (!ano) return PELICULAS[1950].cor;
  const d = Math.floor(ano / 10) * 10;
  const chaves = Object.keys(PELICULAS).map(Number);
  const perto = chaves.reduce((a, b) => (Math.abs(b - d) < Math.abs(a - d) ? b : a));
  return PELICULAS[perto].cor;
}

/**
 * Tom da época: quanto de sépia uma foto daquele ano recebe.
 * Anos 50 ficam bem envelhecidos (0,7); de 2020 em diante, nenhum.
 */
export function tomDaEpoca(ano: number | undefined) {
  if (!ano) return 0.25;
  const t = Math.min(1, Math.max(0, (ano - 1950) / 70));
  return Math.round(0.7 * (1 - t) * 100) / 100;
}
