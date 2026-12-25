import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { buscarNoAcervo } from "@/lib/busca";
import { tomDaEpoca } from "@/lib/datas";
import type { TipoMidia } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Buscar no acervo",
  description: "Procure acontecimentos, fotos, depoimentos e pessoas no acervo da igreja.",
};

const NOME_TIPO: Record<TipoMidia, string> = { imagem: "Foto", video: "Vídeo", video_externo: "Vídeo", audio: "Áudio", documento: "Documento" };

/** Busca no acervo inteiro: acontecimentos, pessoas e mídias, sem acento e sem diferença de maiúsculas. */
export default async function Busca({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const q = (await searchParams).q;
  const termo = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 120) ?? "";
  const r = termo ? await buscarNoAcervo(termo) : null;

  return (
    <div className="px-6 pt-14 pb-10 sm:px-12 sm:pt-20 lg:px-[clamp(3rem,7vw,8rem)]">
      <h1 className="font-titulo text-[clamp(3rem,6vw,5rem)] leading-[0.95] font-medium tracking-[-0.025em]">Buscar no acervo</h1>
      <form role="search" action="/busca" className="mt-8 flex max-w-[44rem] gap-2">
        <label htmlFor="campo-busca" className="sr-only">
          O que você procura
        </label>
        <input
          id="campo-busca"
          name="q"
          type="search"
          defaultValue={termo}
          autoFocus={!termo}
          placeholder="Um nome, um ano, um lugar…"
          className="campo-claro min-w-0 flex-1 !text-[1.1rem]"
          autoComplete="off"
        />
        <button type="submit" className="botao botao-claro shrink-0">
          <Search aria-hidden="true" size={18} /> Buscar
        </button>
      </form>

      {!r && (
        <p className="mt-6 max-w-[40rem] text-[1.05rem] text-tinta-desbotada">
          Procure pelo nome de alguém, um ano, um lugar ou uma palavra de uma legenda. A busca também olha as transcrições dos depoimentos.
        </p>
      )}

      {r && (
        <p aria-live="polite" className="mt-6 font-ui text-[0.95rem] text-tinta-desbotada">
          {r.total === 0 ? (
            <>Nada encontrado para “{r.termo}”.</>
          ) : (
            <>
              {r.total} {r.total === 1 ? "resultado" : "resultados"} para “{r.termo}”
            </>
          )}
        </p>
      )}

      {r && r.total === 0 && (
        <div className="mt-6 max-w-[40rem] text-[1.05rem] text-tinta-desbotada">
          <p>Tente uma palavra só, outra grafia ou só o ano. Se é uma lembrança que ainda não está aqui, ela pode entrar no acervo.</p>
          <Link href="/contato" className="botao botao-contorno mt-6">
            Envie sua memória
          </Link>
        </div>
      )}

      {r && r.pessoas.length > 0 && (
        <section aria-labelledby="res-pessoas" className="mt-12 border-t border-[var(--linha)] pt-6">
          <h2 id="res-pessoas" className="mb-5 font-titulo text-[1.7rem] leading-none font-medium">Pessoas</h2>
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {r.pessoas.map((p) => (
              <li key={p.id}>
                <Link href={`/pessoa/${p.slug}`} className="group block">
                  <span className="link-luz font-titulo text-[1.4rem]">{p.nome}</span>
                  <span className="block font-ui text-[0.88rem] text-tinta-desbotada">
                    {p.fotos ? `${p.fotos} ${p.fotos === 1 ? "foto" : "fotos"}` : "sem fotos marcadas"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {r && r.eventos.length > 0 && (
        <section aria-labelledby="res-eventos" className="mt-12 border-t border-[var(--linha)] pt-6">
          <h2 id="res-eventos" className="mb-5 font-titulo text-[1.7rem] leading-none font-medium">Acontecimentos</h2>
          <ul className="divide-y divide-[var(--linha)]">
            {r.eventos.map((e) => (
              <li key={e.slug} style={{ "--sepia": tomDaEpoca(e.ano) } as React.CSSProperties}>
                <Link href={`/evento/${e.slug}`} className="cena-link group grid grid-cols-[5.5rem_1fr] gap-5 py-5 sm:grid-cols-[9rem_1fr] sm:gap-8">
                  <div className="relative aspect-[4/3] overflow-hidden bg-fuligem">
                    {e.imagem && <Imagem src={e.imagem} alt="" fill sizes="144px" className="cena-foto foto-epoca object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-baseline gap-x-3">
                      <span className="algarismos text-[1.4rem] leading-none">{e.ano}</span>
                      <span className="link-luz font-titulo text-[1.35rem] leading-snug">{e.titulo}</span>
                    </p>
                    {e.trecho && <p className="mt-2 line-clamp-2 text-[1rem] text-tinta-desbotada">{e.trecho}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {r && r.midias.length > 0 && (
        <section aria-labelledby="res-midias" className="mt-12 border-t border-[var(--linha)] pt-6">
          <h2 id="res-midias" className="mb-5 font-titulo text-[1.7rem] leading-none font-medium">Fotos, vídeos, áudios e documentos</h2>
          <ul className="divide-y divide-[var(--linha)]">
            {r.midias.map((m) => (
              <li key={m.id} style={{ "--sepia": tomDaEpoca(m.ano) } as React.CSSProperties}>
                <Link href={m.href} className="cena-link group grid grid-cols-[5.5rem_1fr] gap-5 py-5 sm:grid-cols-[9rem_1fr] sm:gap-8">
                  <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-fuligem font-ui text-[0.85rem] text-tinta-desbotada">
                    {m.imagem ? <Imagem src={m.imagem} alt="" fill sizes="144px" className="cena-foto foto-epoca object-cover" /> : NOME_TIPO[m.tipo]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-ui text-[0.85rem] text-tinta-desbotada">
                      {NOME_TIPO[m.tipo]} · {m.ano} · {m.evento}
                    </p>
                    <p className="link-luz mt-1 font-titulo text-[1.3rem] leading-snug">{m.titulo}</p>
                    {m.trecho && <p className="mt-2 line-clamp-2 text-[1rem] text-tinta-desbotada">{m.trecho}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
