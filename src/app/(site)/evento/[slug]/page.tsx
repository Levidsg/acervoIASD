import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventoView } from "@/components/evento/EventoView";
import { obterEventoPublicado, todosPublicados } from "@/lib/dados";
import { formatarData } from "@/lib/datas";
import { urlMiniatura } from "@/lib/midias";
import { siteUrl } from "@/lib/config";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await todosPublicados()).map((e) => ({ slug: e.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const r = await obterEventoPublicado(slug);
  if (!r) return { title: "Evento não encontrado" };
  const { evento } = r;
  const capa = evento.capa ? urlMiniatura(evento.capa, true) : null;
  const imagem = capa && !capa.endsWith(".svg") ? (capa.startsWith("/") ? `${siteUrl}${capa}` : capa) : undefined;
  const descricao = evento.resumo ?? `${evento.titulo} — ${formatarData(evento.data_inicio, evento.precisao_data)}`;
  return {
    title: evento.titulo,
    description: descricao,
    alternates: { canonical: `/evento/${evento.slug}` },
    openGraph: {
      type: "article",
      title: evento.titulo,
      description: descricao,
      url: `/evento/${evento.slug}`,
      ...(imagem ? { images: [{ url: imagem, alt: evento.capa?.texto_alternativo ?? evento.titulo }] } : {}),
    },
    twitter: { card: imagem ? "summary_large_image" : "summary" },
  };
}

export default async function PaginaEvento({ params }: Params) {
  const { slug } = await params;
  const r = await obterEventoPublicado(slug);
  if (!r) notFound();
  return <EventoView evento={r.evento} anterior={r.anterior} proximo={r.proximo} />;
}
