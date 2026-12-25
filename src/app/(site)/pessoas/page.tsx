import type { Metadata } from "next";
import Link from "next/link";
import { listarPessoas, pessoasNasFotos } from "@/lib/memorias";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Pessoas",
  description: "Quem aparece nas fotos do acervo, reconhecido pela própria congregação.",
};

/** Índice das pessoas do acervo, em ordem alfabética, agrupadas pela inicial. */
export default async function Pessoas() {
  const [pessoas, naFoto] = await Promise.all([listarPessoas(), pessoasNasFotos()]);
  const fotos = new Map<string, number>();
  for (const lista of Object.values(naFoto)) for (const p of lista) fotos.set(p.slug, (fotos.get(p.slug) ?? 0) + 1);
  const grupos = new Map<string, typeof pessoas>();
  for (const p of [...pessoas].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))) {
    const letra = p.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0]?.toUpperCase() ?? "#";
    grupos.set(letra, [...(grupos.get(letra) ?? []), p]);
  }

  return (
    <div className="px-6 pt-14 pb-10 sm:px-12 sm:pt-20 lg:px-[clamp(3rem,7vw,8rem)]">
      <header className="grid gap-6 lg:grid-cols-[auto_minmax(0,26rem)] lg:items-end lg:justify-between">
        <h1 className="font-titulo text-[clamp(3.2rem,7vw,6rem)] leading-[0.92] font-medium tracking-[-0.025em]">Pessoas</h1>
        <p className="text-[1.08rem] text-tinta-desbotada lg:pb-2">
          Quem aparece nas fotos, reconhecido por quem estava lá. Viu alguém conhecido numa foto sem nome? Abra a foto e conte para nós.
        </p>
      </header>
      {pessoas.length === 0 ? (
        <p className="mt-14 max-w-[40rem] text-lg text-tinta-desbotada">
          Ainda não há pessoas marcadas nas fotos. Abra uma foto e use “Eu estava lá / Sei quem está aqui” para começar.
        </p>
      ) : (
        <div className="mt-14 space-y-12">
          {[...grupos.entries()].map(([letra, lista]) => (
            <section key={letra} aria-labelledby={`letra-${letra}`} className="grid gap-4 border-t border-[var(--linha)] pt-6 sm:grid-cols-[5rem_1fr]">
              <h2 id={`letra-${letra}`} className="font-titulo text-[2.6rem] leading-none font-medium">
                {letra}
              </h2>
              <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                {lista.map((p) => (
                  <li key={p.id}>
                    <Link href={`/pessoa/${p.slug}`} className="group block">
                      <span className="link-luz font-titulo text-[1.45rem] leading-snug">{p.nome}</span>
                      <span className="block font-ui text-[0.88rem] text-tinta-desbotada">
                        {fotos.get(p.slug) ? `${fotos.get(p.slug)} ${fotos.get(p.slug) === 1 ? "foto" : "fotos"}` : "sem fotos marcadas"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
