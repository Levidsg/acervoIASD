"use client";
import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { enviarMarcacao, enviarResposta } from "@/app/(site)/memorias/acoes";

export type ModoPainel = "marcar" | "responder";

/** Pergunta que a foto faz a quem olha: a da secretaria, ou a padrão para foto sem descrição. */
export function perguntaDaFoto(f: { pergunta?: string | null; descricao: string | null }) {
  if (f.pergunta) return f.pergunta;
  if (!f.descricao) return "Você sabe quem são essas pessoas, ou quando e onde foi isso?";
  return null;
}

/**
 * Painel ao lado da foto ampliada: "Eu estava lá" (quem aparece, com um ponto na foto)
 * ou "Sei algo sobre esta foto" (resposta livre). Tudo vai para a fila da secretaria.
 */
export function PainelFoto({
  modo,
  midiaId,
  pergunta,
  ponto,
  aoLimparPonto,
  aoFechar,
}: {
  modo: ModoPainel;
  midiaId: string;
  pergunta: string | null;
  ponto: { x: number; y: number } | null;
  aoLimparPonto: () => void;
  aoFechar: () => void;
}) {
  const [estado, setEstado] = useState<"livre" | "enviando" | "ok">("livre");
  const [erro, setErro] = useState("");
  const [relacao, setRelacao] = useState<"sou-eu" | "conheco">("conheco");
  const id = (s: string) => `${s}-${midiaId}`;

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const fd = new FormData(e.currentTarget);
    const texto = (k: string) => String(fd.get(k) ?? "");
    setEstado("enviando");
    const r =
      modo === "marcar"
        ? await enviarMarcacao({
            midiaId,
            nome: texto("nome"),
            relacao,
            x: ponto?.x ?? null,
            y: ponto?.y ?? null,
            remetente: texto("remetente"),
            contato: texto("contato"),
            site: texto("site"),
          })
        : await enviarResposta({ midiaId, resposta: texto("resposta"), nome: texto("remetente"), contato: texto("contato"), site: texto("site") });
    if (r.ok) setEstado("ok");
    else {
      setErro(r.erro ?? "Algo deu errado. Tente de novo.");
      setEstado("livre");
    }
  }

  if (estado === "ok") {
    return (
      <div role="status" className="space-y-3">
        <p className="flex items-center gap-2 font-titulo text-[1.5rem] leading-tight">
          <Check aria-hidden="true" size={22} /> Muito obrigado!
        </p>
        <p className="text-[0.95rem] text-[#cfc6b5]">
          A secretaria vai conferir {modo === "marcar" ? "e, aprovado, o nome aparece junto da foto." : "e usar o que você contou na ficha da foto."}
        </p>
        <button type="button" className="botao botao-contorno-claro" onClick={aoFechar}>
          Voltar para a foto
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      {modo === "marcar" ? (
        <>
          <h3 className="font-titulo text-[1.6rem] leading-tight">Quem está nesta foto?</h3>
          <p className="flex items-start gap-2 text-[0.92rem] text-[#cfc6b5]">
            <MapPin aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
            {ponto ? (
              <span>
                Ponto marcado na foto.{" "}
                <button type="button" onClick={aoLimparPonto} className="underline underline-offset-4">
                  Tirar o ponto
                </button>
              </span>
            ) : (
              <span>Toque na foto, em cima da pessoa, para mostrar onde ela está. Se não der, pode mandar só o nome.</span>
            )}
          </p>
          <div>
            <label htmlFor={id("nome")} className="rotulo-claro">Nome de quem aparece</label>
            <input id={id("nome")} name="nome" required minLength={2} maxLength={120} className="campo-claro" autoComplete="off" />
          </div>
          <fieldset>
            <legend className="rotulo-claro">Essa pessoa é…</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {(
                [
                  ["sou-eu", "Sou eu"],
                  ["conheco", "Alguém que eu conheço"],
                ] as const
              ).map(([valor, rotulo]) => (
                <label key={valor} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5">
                  <input type="radio" name="relacao" value={valor} checked={relacao === valor} onChange={() => setRelacao(valor)} className="h-5 w-5 accent-[#f6eedc]" />
                  {rotulo}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      ) : (
        <>
          <h3 className="font-titulo text-[1.6rem] leading-tight">{pergunta ?? "Você sabe algo sobre esta foto?"}</h3>
          <div>
            <label htmlFor={id("resposta")} className="rotulo-claro">O que você sabe</label>
            <textarea
              id={id("resposta")}
              name="resposta"
              required
              rows={4}
              maxLength={4000}
              className="campo-claro"
              placeholder="Ex.: É a festa de Natal de 1971, no salão. A moça de vestido claro é minha tia Ivone."
            />
          </div>
        </>
      )}
      {(modo === "responder" || relacao === "conheco") && (
        <div>
          <label htmlFor={id("remetente")} className="rotulo-claro">Seu nome</label>
          <input id={id("remetente")} name="remetente" maxLength={120} className="campo-claro" autoComplete="name" />
        </div>
      )}
      <div>
        <label htmlFor={id("contato")} className="rotulo-claro">E-mail ou telefone (opcional)</label>
        <input id={id("contato")} name="contato" maxLength={200} className="campo-claro" autoComplete="email" aria-describedby={id("ajuda-contato")} />
        <p id={id("ajuda-contato")} className="mt-1 text-[0.85rem] text-[#a59c8c]">Só a secretaria vê, caso precise confirmar alguma coisa.</p>
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={id("site")}>Não preencha</label>
        <input id={id("site")} name="site" tabIndex={-1} autoComplete="off" />
      </div>
      {erro && (
        <p role="alert" className="border border-[#e7b3a5]/60 p-3 text-[0.95rem] text-[#f1c9be]">
          {erro}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="botao botao-claro" disabled={estado === "enviando"}>
          {estado === "enviando" ? "Enviando…" : "Enviar para a secretaria"}
        </button>
        <button type="button" className="botao botao-contorno-claro" onClick={aoFechar}>
          Cancelar
        </button>
      </div>
      <p className="text-[0.85rem] text-[#a59c8c]">Nada aparece no site antes de a secretaria conferir.</p>
    </form>
  );
}
