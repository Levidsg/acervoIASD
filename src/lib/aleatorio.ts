/** Aleatório determinístico a partir de uma semente (ex.: id do evento). */
export function hashTexto(texto: string) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function geradorAleatorio(semente: string | number) {
  let a = typeof semente === "number" ? semente >>> 0 : hashTexto(semente);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function entre(rand: () => number, min: number, max: number) {
  return min + rand() * (max - min);
}
