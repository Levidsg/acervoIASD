"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Trash2 } from "lucide-react";
import { excluirDefinitivamente, esvaziarLixeira, moverParaLixeira, restaurar } from "@/app/admin/acoes/midias";

export function BotaoLixeira({ id, titulo }: { id: string; titulo: string }) {
  const router = useRouter();
  const [p, iniciar] = useTransition();
  return (
    <button
      type="button"
      disabled={p}
      className="botao botao-contorno !border-lacre !text-lacre"
      onClick={() => {
        if (!confirm(`Mover “${titulo}” para a lixeira? Ele some do site, mas pode ser restaurado em até 30 dias.`)) return;
        iniciar(async () => {
          const r = await moverParaLixeira(id);
          if (r.ok) router.push("/admin/midias?lixeira=1");
          else alert(r.mensagem);
        });
      }}
    >
      <Trash2 aria-hidden="true" size={20} /> Mover para a lixeira
    </button>
  );
}

export function AcoesLixeira({ id, titulo, ehAdmin }: { id: string; titulo: string; ehAdmin: boolean }) {
  const router = useRouter();
  const [p, iniciar] = useTransition();
  const [msg, setMsg] = useState("");
  const rodar = (f: () => Promise<{ ok: boolean; mensagem?: string }>) =>
    iniciar(async () => {
      const r = await f();
      setMsg(r.mensagem ?? "");
      router.refresh();
    });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={p} className="botao botao-contorno" onClick={() => rodar(() => restaurar(id))}>
        <RotateCcw aria-hidden="true" size={18} /> Restaurar
      </button>
      {ehAdmin && (
        <button
          type="button"
          disabled={p}
          className="botao botao-discreto !text-lacre"
          onClick={() => confirm(`Excluir “${titulo}” definitivamente? O arquivo será apagado e não poderá ser recuperado.`) && rodar(() => excluirDefinitivamente(id))}
        >
          <Trash2 aria-hidden="true" size={18} /> Excluir definitivamente
        </button>
      )}
      {msg && <span role="status">{msg}</span>}
    </div>
  );
}

export function BotaoEsvaziar() {
  const router = useRouter();
  const [p, iniciar] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={p}
        className="botao botao-lacre"
        onClick={() =>
          confirm("Esvaziar a lixeira? Todos os arquivos nela serão apagados para sempre.") &&
          iniciar(async () => {
            const r = await esvaziarLixeira();
            setMsg(r.mensagem ?? "");
            router.refresh();
          })
        }
      >
        <Trash2 aria-hidden="true" size={20} /> {p ? "Esvaziando…" : "Esvaziar lixeira"}
      </button>
      {msg && <span role="status">{msg}</span>}
    </span>
  );
}
