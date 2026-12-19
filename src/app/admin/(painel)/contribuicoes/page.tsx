import Link from "next/link";
import { exigirMembro } from "@/lib/admin";
import { FormularioAcao } from "@/components/admin/FormularioAcao";
import { aprovarContribuicao, recusarContribuicao } from "../../acoes/contribuicoes";
import { formatarDataHora } from "@/lib/datas";
import { BUCKET_CONTRIBUICOES } from "@/lib/config";
import type { Contribuicao } from "@/lib/tipos";

export const metadata = { title: "Contribuições" };

const ABAS = [
  { valor: "pendente", rotulo: "Pendentes" },
  { valor: "aprovada", rotulo: "Aprovadas" },
  { valor: "recusada", rotulo: "Recusadas" },
];

export default async function Contribuicoes({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase } = await exigirMembro();
  const pedido = (await searchParams).status;
  const status = ABAS.some((a) => a.valor === pedido) ? pedido! : "pendente";
  const { data } = await supabase.from("contribuicoes").select("*").eq("status", status).order("criado_em", { ascending: false }).limit(200);
  const lista = (data as Contribuicao[]) ?? [];
  const caminhos = lista.flatMap((c) => c.arquivos);
  const { data: assinados } = caminhos.length ? await supabase.storage.from(BUCKET_CONTRIBUICOES).createSignedUrls(caminhos, 3600) : { data: [] };
  const urlDe = (c: string) => assinados?.find((a) => a.path === c)?.signedUrl;

  return (
    <div className="max-w-4xl">
      <h1 className="font-titulo text-4xl">Contribuições do público</h1>
      <p className="mt-2">Fotos, documentos e relatos enviados pelo formulário “Envie sua memória”. Nada é publicado sem passar por aqui.</p>
      <nav aria-label="Situação" className="mt-5 flex gap-1">
        {ABAS.map((a) => (
          <Link key={a.valor} href={`/admin/contribuicoes?status=${a.valor}`} aria-current={a.valor === status ? "page" : undefined} className={`botao ${a.valor === status ? "botao-lacre" : "botao-contorno"}`}>
            {a.rotulo}
          </Link>
        ))}
      </nav>
      {lista.length === 0 ? (
        <p className="mt-8 text-center text-tinta-desbotada">Nada por aqui.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {lista.map((c) => (
            <li key={c.id} className="rounded border border-sepia-cafe/30 bg-papel-claro p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-titulo text-2xl">{c.nome_remetente || "Sem nome"}</h2>
                <time className="text-tinta-desbotada" dateTime={c.criado_em}>{formatarDataHora(c.criado_em)}</time>
              </div>
              <p className="text-tinta-desbotada">
                {[c.email_remetente && <a key="e" href={`mailto:${c.email_remetente}`} className="underline">{c.email_remetente}</a>, c.telefone_remetente].filter(Boolean).map((x, i) => (
                  <span key={i}>{i > 0 && " · "}{x}</span>
                ))}
              </p>
              {c.relato && <p className="mt-3 whitespace-pre-line">{c.relato}</p>}
              {c.arquivos.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {c.arquivos.map((a) => (
                    <li key={a}>
                      <a href={urlDe(a) ?? "#"} target="_blank" rel="noopener noreferrer" className="botao botao-contorno !min-h-[40px] text-[0.95rem]">
                        {a.split("/").pop()}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {status === "pendente" && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <FormularioAcao acao={aprovarContribuicao}>
                    {(p) => (
                      <>
                        <input type="hidden" name="id" value={c.id} />
                        <button className="botao botao-lacre" disabled={p}>{p ? "Copiando arquivos…" : "Aprovar e enviar para a biblioteca"}</button>
                      </>
                    )}
                  </FormularioAcao>
                  <FormularioAcao acao={recusarContribuicao} confirmar="Recusar esta contribuição?">
                    <input type="hidden" name="id" value={c.id} />
                    <button className="botao botao-contorno">Recusar</button>
                  </FormularioAcao>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
