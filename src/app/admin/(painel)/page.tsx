import Link from "next/link";
import { CalendarPlus, Inbox, Upload } from "lucide-react";
import { exigirMembro } from "@/lib/admin";
import { formatarDataHora } from "@/lib/datas";
import { formatarTamanho } from "@/lib/midias";
import { BotaoApagarExemplo } from "@/components/admin/BotaoApagarExemplo";

export const metadata = { title: "Visão geral" };

const ENTIDADE: Record<string, string> = { eventos: "o evento", midias: "o arquivo", categorias: "a categoria", contribuicoes: "a contribuição de" };

export default async function VisaoGeral({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { supabase, ehAdmin } = await exigirMembro();
  const { erro } = await searchParams;
  const contar = (tabela: string, filtro: (q: any) => any) => // eslint-disable-line @typescript-eslint/no-explicit-any
    filtro(supabase.from(tabela).select("id", { count: "exact", head: true })).then((r: { count: number | null }) => r.count ?? 0);

  const [publicados, rascunhos, fotos, videos, documentos, audios, pendentes, exemplos, tamanhos, registro] = await Promise.all([
    contar("eventos", (q) => q.eq("status", "publicado")),
    contar("eventos", (q) => q.eq("status", "rascunho")),
    contar("midias", (q) => q.eq("tipo", "imagem").is("excluido_em", null)),
    contar("midias", (q) => q.in("tipo", ["video", "video_externo"]).is("excluido_em", null)),
    contar("midias", (q) => q.eq("tipo", "documento").is("excluido_em", null)),
    contar("midias", (q) => q.eq("tipo", "audio").is("excluido_em", null)),
    contar("contribuicoes", (q) => q.eq("status", "pendente")),
    contar("eventos", (q) => q.eq("exemplo", true)),
    supabase.from("midias").select("tamanho_bytes").not("caminho_storage", "like", "/%"),
    supabase.from("registro_alteracoes").select("id,usuario_id,acao,entidade,entidade_id,descricao,criado_em").order("criado_em", { ascending: false }).limit(15),
  ]);
  const espaco = (tamanhos.data ?? []).reduce((s, m) => s + (m.tamanho_bytes ?? 0), 0);
  const ids = [...new Set((registro.data ?? []).map((r) => r.usuario_id).filter(Boolean))];
  const { data: pessoas } = ids.length ? await supabase.from("perfis").select("id,nome,email").in("id", ids) : { data: [] };
  const nomeDe = (id: string | null) => {
    const p = pessoas?.find((x) => x.id === id);
    return p?.nome || p?.email || "Alguém";
  };

  const cartoes = [
    { rotulo: "Eventos publicados", valor: publicados, href: "/admin/eventos?status=publicado" },
    { rotulo: "Rascunhos", valor: rascunhos, href: "/admin/eventos?status=rascunho" },
    { rotulo: "Fotos", valor: fotos, href: "/admin/midias?tipo=imagem" },
    { rotulo: "Vídeos", valor: videos, href: "/admin/midias?tipo=video" },
    { rotulo: "Documentos", valor: documentos, href: "/admin/midias?tipo=documento" },
    { rotulo: "Áudios", valor: audios, href: "/admin/midias?tipo=audio" },
    { rotulo: "Espaço usado", valor: formatarTamanho(espaco) || "0 B", href: "/admin/midias" },
  ];

  return (
    <div>
      <h1 className="font-titulo text-4xl">Visão geral</h1>
      {erro === "so-administrador" && (
        <p role="alert" className="mt-4 border-l-4 border-lacre bg-papel-claro p-3">Essa área é só para administradores.</p>
      )}

      {exemplos > 0 && (
        <div className="mt-5 rounded border-2 border-dashed border-lacre/60 bg-papel-claro p-4">
          <p>
            <strong>Atenção:</strong> existem {exemplos} eventos de <strong>exemplo</strong> (fictícios) no site, marcados com a
            etiqueta “Exemplo”. Apague-os quando começar a cadastrar a história real.
          </p>
          {ehAdmin && <div className="mt-3"><BotaoApagarExemplo /></div>}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/eventos/novo" data-tour="novo-evento" className="botao botao-lacre"><CalendarPlus aria-hidden="true" size={20} /> Novo evento</Link>
        <Link href="/admin/midias" data-tour="enviar-arquivos" className="botao botao-contorno"><Upload aria-hidden="true" size={20} /> Enviar arquivos</Link>
        <Link href="/admin/contribuicoes" className="botao botao-contorno">
          <Inbox aria-hidden="true" size={20} /> Ver contribuições pendentes {pendentes > 0 && <span className="rounded-full bg-lacre px-2 text-papel-velho">{pendentes}</span>}
        </Link>
      </div>

      <ul data-tour="numeros" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {cartoes.map((c) => (
          <li key={c.rotulo}>
            <Link href={c.href} className="block rounded border border-sepia-cafe/30 bg-papel-claro p-4 hover:border-lacre">
              <span className="block font-titulo text-3xl">{c.valor}</span>
              <span className="text-tinta-desbotada">{c.rotulo}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section data-tour="alteracoes" className="mt-10" aria-labelledby="titulo-alteracoes">
        <h2 id="titulo-alteracoes" className="font-titulo text-2xl">Últimas alterações</h2>
        {(registro.data ?? []).length === 0 ? (
          <p className="mt-3 text-tinta-desbotada">Nenhuma alteração registrada ainda.</p>
        ) : (
          <ol className="mt-3 divide-y divide-sepia-cafe/20 rounded border border-sepia-cafe/30 bg-papel-claro">
            {registro.data!.map((r) => {
              const href = r.entidade === "eventos" ? `/admin/eventos/${r.entidade_id}` : r.entidade === "midias" ? `/admin/midias/${r.entidade_id}` : null;
              return (
                <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5">
                  <span>
                    <strong className="font-medium">{nomeDe(r.usuario_id)}</strong> {r.acao} {ENTIDADE[r.entidade ?? ""] ?? r.entidade}{" "}
                    {href && r.acao !== "excluiu" ? <Link href={href} className="text-lacre underline underline-offset-2">{r.descricao}</Link> : <em>{r.descricao}</em>}
                  </span>
                  <time className="text-[0.92rem] text-tinta-desbotada" dateTime={r.criado_em}>{formatarDataHora(r.criado_em)}</time>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
