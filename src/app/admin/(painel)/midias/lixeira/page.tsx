import Link from "next/link";
import { exigirMembro } from "@/lib/admin";
import { AcoesLixeira, BotaoEsvaziar } from "@/components/admin/AcoesMidia";
import { formatarDataHora } from "@/lib/datas";
import { urlMiniatura, ROTULO_TIPO } from "@/lib/midias";
import { SELECT_MIDIA } from "@/lib/dados";
import type { Midia } from "@/lib/tipos";

export const metadata = { title: "Lixeira" };

export default async function Lixeira() {
  const { supabase, ehAdmin } = await exigirMembro();
  const { data } = await supabase.from("midias").select(SELECT_MIDIA).not("excluido_em", "is", null).order("excluido_em", { ascending: false });
  const lista = (data as Midia[]) ?? [];
  const agora = Date.now();
  return (
    <div>
      <p className="text-tinta-desbotada">
        <Link href="/admin/midias" className="underline underline-offset-4">Fotos e arquivos</Link> / lixeira
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titulo text-4xl">Lixeira</h1>
        {ehAdmin && lista.length > 0 && <BotaoEsvaziar />}
      </div>
      <p className="mt-2 max-w-[70ch]">
        Arquivos na lixeira não aparecem no site. Ficam guardados por 30 dias e podem ser restaurados.
        {ehAdmin ? " Só administradores podem excluir definitivamente." : " Só administradores podem esvaziar a lixeira."}
      </p>
      {lista.length === 0 ? (
        <p className="mt-8 text-center text-tinta-desbotada">A lixeira está vazia.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {lista.map((m) => {
            const dias = Math.max(0, 30 - Math.floor((agora - new Date(m.excluido_em!).getTime()) / 86400000));
            const mini = urlMiniatura(m);
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-4 rounded border border-sepia-cafe/30 bg-papel-claro p-3">
                <span className="grid h-16 w-20 place-items-center overflow-hidden rounded-sm bg-papiro">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {mini ? <img src={mini} alt="" className="h-full w-full object-cover" /> : <span className="text-[0.8rem]">{ROTULO_TIPO[m.tipo]}</span>}
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/midias/${m.id}`} className="font-medium underline-offset-2 hover:underline">{m.titulo}</Link>
                  <p className="text-[0.92rem] text-tinta-desbotada">
                    {ROTULO_TIPO[m.tipo]} · na lixeira desde {formatarDataHora(m.excluido_em!)} · {dias === 0 ? "prazo de 30 dias vencido" : `${dias} dia(s) restantes`}
                  </p>
                </div>
                <AcoesLixeira id={m.id} titulo={m.titulo} ehAdmin={ehAdmin} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
