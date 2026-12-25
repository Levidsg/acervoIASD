import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Imagem } from "@/components/site/Imagem";
import { Depoimento } from "@/components/memorias/Depoimento";
import { todosPublicados } from "@/lib/dados";
import { listarPessoas, pessoaPorSlug, pessoasNasFotos } from "@/lib/memorias";
import { anoDe, tomDaEpoca } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import type { Midia } from "@/lib/tipos";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await listarPessoas()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await pessoaPorSlug((await params).slug);
  if (!p) return {};
  return { title: p.nome, description: p.descricao ?? `Fotos e lembranças de ${p.nome} no acervo da igreja.` };
}

interface FotoDaPessoa {
  foto: Midia;
  ano: number;
  evento: { titulo: string; slug: string };
}

/** Página de uma pessoa: as fotos em que ela aparece e os depoimentos que gravou. */
export default async function PaginaPessoa({ params }: { params: Promise<{ slug: string }> }) {
  const pessoa = await pessoaPorSlug((await params).slug);
  if (!pessoa) notFound();
  const [eventos, naFoto] = await Promise.all([todosPublicados(), pessoasNasFotos()]);

  const fotos: FotoDaPessoa[] = [];
  const depoimentos: Midia[] = [];
  const vistas = new Set<string>();
  for (const e of eventos) {
    for (const m of e.midias) {
      if (vistas.has(m.id)) continue;
      if ((naFoto[m.id] ?? []).some((q) => q.slug === pessoa.slug)) {
        vistas.add(m.id);
        fotos.push({ foto: m, ano: anoDe(e.data_inicio), evento: { titulo: e.titulo, slug: e.slug } });
      } else if (m.tipo === "audio" && m.depoimento && m.narrador_pessoa_id === pessoa.id) {
        vistas.add(m.id);
        depoimentos.push(m);
      }
    }
  }
  const anos = fotos.map((f) => f.ano);
  const periodo = anos.length ? (Math.min(...anos) === Math.max(...anos) ? `${anos[0]}` : `de ${Math.min(...anos)} a ${Math.max(...anos)}`) : null;

  return (
    <div className="px-6 pt-14 pb-10 sm:px-12 sm:pt-20 lg:px-[clamp(3rem,7vw,8rem)]">
      <Link href="/pessoas" className="link-luz inline-flex min-h-[44px] items-center gap-1.5 font-ui text-[0.92rem] font-medium text-tinta-desbotada">
        <ArrowLeft aria-hidden="true" size={16} /> Pessoas do acervo
      </Link>
      <header className="mt-4 max-w-[46rem]">
        <h1 className="font-titulo text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] font-medium tracking-[-0.025em] text-balance">{pessoa.nome}</h1>
        {pessoa.descricao && <p className="mt-6 font-titulo text-[clamp(1.2rem,1.6vw,1.45rem)] leading-snug italic text-tinta-ferro/90">{pessoa.descricao}</p>}
        <p className="mt-5 font-ui text-[0.95rem] text-tinta-desbotada">
          {[
            fotos.length ? `Aparece em ${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"}${periodo ? `, ${periodo}` : ""}` : null,
            depoimentos.length ? `${depoimentos.length} ${depoimentos.length === 1 ? "depoimento gravado" : "depoimentos gravados"}` : null,
          ]
            .filter(Boolean)
            .join(" · ") || "Ainda sem fotos marcadas."}
        </p>
      </header>

      {fotos.length > 0 && (
        <section aria-labelledby="titulo-fotos-pessoa" className="mt-14 border-t border-[var(--linha)] pt-8">
          <h2 id="titulo-fotos-pessoa" className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Nas fotos</h2>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {fotos
              .sort((a, b) => a.ano - b.ano)
              .map(({ foto, ano, evento }) => {
                const src = urlMiniatura(foto, true);
                return (
                  <li key={foto.id} style={{ "--sepia": tomDaEpoca(ano) } as React.CSSProperties}>
                    <Link href={`/evento/${evento.slug}#midia-${foto.id}`} className="cena-link group block">
                      <div className="relative overflow-hidden bg-fuligem" style={{ aspectRatio: foto.largura && foto.altura ? foto.largura / foto.altura : 4 / 3 }}>
                        {src && <Imagem src={src} alt={foto.texto_alternativo || ""} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" className="cena-foto foto-epoca object-cover" />}
                      </div>
                      <p className="mt-3 flex items-baseline gap-3">
                        <span className="algarismos text-[1.6rem] leading-none">{ano}</span>
                        <span className="link-luz font-ui text-[0.95rem] text-tinta-ferro">{evento.titulo}</span>
                      </p>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </section>
      )}

      {depoimentos.length > 0 && (
        <section aria-labelledby="titulo-depoimentos-pessoa" className="mt-16 border-t border-[var(--linha)] pt-8">
          <h2 id="titulo-depoimentos-pessoa" className="mb-7 font-titulo text-[1.9rem] leading-none font-medium">Depoimentos</h2>
          <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
            {depoimentos.map((d) => (
              <Depoimento key={d.id} audio={d} />
            ))}
          </div>
        </section>
      )}

      <aside className="mt-16 max-w-[40rem] border-t border-[var(--linha)] pt-8">
        <p className="text-[1.05rem] text-tinta-desbotada">
          Conhece {pessoa.nome.split(" ")[0]} de outras fotos do acervo? Abra a foto e use <span className="text-tinta-ferro">“Eu estava lá / Sei quem está aqui”</span>.
          Tem fotos ou lembranças que não estão aqui?{" "}
          <Link href="/contato" className="link-luz text-tinta-ferro">
            Envie para a secretaria
          </Link>
          .
        </p>
      </aside>
    </div>
  );
}
