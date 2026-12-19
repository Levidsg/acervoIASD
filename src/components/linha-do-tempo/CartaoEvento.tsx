import Link from "next/link";
import { Carimbo } from "@/components/papel/Carimbo";
import { ManchaCafe } from "@/components/papel/ManchaCafe";
import { Cantoneiras } from "@/components/papel/Cantoneiras";
import { Folha } from "@/components/papel/Folha";
import { Imagem } from "@/components/site/Imagem";
import { ContagemMidias } from "./ContagemMidias";
import { anoDe, formatarData } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import { geradorAleatorio, entre } from "@/lib/aleatorio";
import type { EventoCartao } from "@/lib/tipos";

interface Props {
  evento: EventoCartao;
  direita: boolean;
  primeiroDoAno: boolean;
  prioridade?: boolean;
}

export function CartaoEvento({ evento, direita, primeiroDoAno, prioridade }: Props) {
  const ano = anoDe(evento.data_inicio);
  const rand = geradorAleatorio(evento.id);
  const rotacao = Math.round(entre(rand, -4, 4) * 10) / 10;
  const capaUrl = evento.capa ? urlMiniatura(evento.capa, true) : null;
  const cor = evento.categorias[0]?.cor ?? "lacre";

  return (
    <li
      id={primeiroDoAno ? `ano-${ano}` : undefined}
      data-ano={ano}
      className={`relative scroll-mt-28 pb-10 pl-14 md:w-1/2 md:pb-14 ${direita ? "md:ml-auto md:pl-14" : "md:pl-0 md:pr-14"}`}
    >
      {/* alfinete na linha */}
      <span
        aria-hidden="true"
        className={`absolute top-12 left-[13px] z-10 h-[18px] w-[18px] rounded-full border-[3px] border-papel-velho bg-lacre shadow-leve ${
          direita ? "md:left-[-9px]" : "md:left-auto md:right-[-9px]"
        }`}
      />
      <Folha semente={evento.id}>
        <article className="grupo-foto relative p-5 sm:p-7">
          <ManchaCafe semente={evento.id} />
          <div className="relative flex items-start gap-4">
            <Carimbo texto={ano} rotacao={rotacao} tamanho={78} cor={cor} className="-mt-1 -ml-1" />
            <div className="min-w-0">
              <p className="text-[0.98rem] text-tinta-desbotada">{formatarData(evento.data_inicio, evento.precisao_data)}</p>
              <h3 className="tinta font-titulo text-[1.65rem] leading-[1.15] text-tinta-ferro">
                <Link
                  href={`/evento/${evento.slug}`}
                  className="after:absolute after:inset-0 after:content-[''] hover:text-lacre focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-lacre"
                >
                  {evento.titulo}
                </Link>
              </h3>
            </div>
          </div>

          {capaUrl && evento.capa && (
            <div className="relative mx-1 mt-5 bg-papel-velho p-2 shadow-leve">
              <Cantoneiras />
              <div className="relative aspect-[4/3] overflow-hidden">
                <Imagem
                  src={capaUrl}
                  alt={evento.capa.texto_alternativo || ""}
                  fill
                  sizes="(min-width: 768px) 440px, 90vw"
                  className="foto-antiga object-cover"
                  priority={prioridade}
                />
              </div>
            </div>
          )}

          {evento.resumo && <p className="relative mt-4 line-clamp-3">{evento.resumo}</p>}

          <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3">
            <ContagemMidias contagem={evento.contagem} />
            {evento.categorias.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Categorias">
                {evento.categorias.map((c) => (
                  <li key={c.id} className="rounded-sm border border-sepia-cafe/40 px-2 py-0.5 text-[0.9rem] text-tinta-desbotada">
                    {c.nome}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {evento.exemplo && (
            <p className="relative mt-3 -rotate-2 font-mao text-[0.85rem] text-sepia-cafe">registro de exemplo</p>
          )}
        </article>
      </Folha>
    </li>
  );
}
