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
 * Tom da época: quanto de sépia uma foto daquele ano recebe.
 * Anos 50 ficam bem envelhecidos (0,7); de 2020 em diante, nenhum.
 */
export function tomDaEpoca(ano: number | undefined) {
  if (!ano) return 0.25;
  const t = Math.min(1, Math.max(0, (ano - 1950) / 70));
  return Math.round(0.7 * (1 - t) * 100) / 100;
}
