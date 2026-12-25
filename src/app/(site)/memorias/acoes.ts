"use server";
import { clientePublico } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/config";

type Retorno = { ok: boolean; erro?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DEMONSTRACAO = "O envio ainda não está ativado neste site (modo demonstração).";

const limpar = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const coordenada = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v * 10) / 10)) : null);

export interface DadosMarcacao {
  midiaId: string;
  /** Nome de quem aparece na foto. */
  nome: string;
  relacao: "sou-eu" | "conheco";
  x: number | null;
  y: number | null;
  /** Quem está contando (opcional quando é a própria pessoa). */
  remetente: string;
  contato: string;
  site?: string; // armadilha para robôs
}

/** "Eu estava lá": alguém diz quem aparece numa foto. Vai para a fila da secretaria. */
export async function enviarMarcacao(d: DadosMarcacao): Promise<Retorno> {
  if (d.site) return { ok: true };
  if (!supabaseConfigurado) return { ok: false, erro: DEMONSTRACAO };
  if (!UUID.test(d.midiaId)) return { ok: false, erro: "Foto não encontrada." };
  const nome = limpar(d.nome, 120);
  if (nome.length < 2) return { ok: false, erro: "Escreva o nome de quem aparece na foto." };
  const relacao = d.relacao === "sou-eu" ? "sou-eu" : "conheco";
  const remetente = limpar(d.remetente, 120) || (relacao === "sou-eu" ? nome : "");
  const { error } = await clientePublico()
    .from("marcacoes")
    .insert({
      midia_id: d.midiaId,
      nome_informado: nome,
      relacao,
      x: coordenada(d.x),
      y: coordenada(d.y),
      nome_remetente: remetente || null,
      contato_remetente: limpar(d.contato, 200) || null,
    });
  if (error) {
    console.error("Marcação:", error.message);
    return { ok: false, erro: "Não conseguimos registrar agora. Tente de novo em alguns minutos." };
  }
  return { ok: true };
}

export interface DadosResposta {
  midiaId: string;
  resposta: string;
  nome: string;
  contato: string;
  site?: string;
}

/** Resposta a "Você sabe algo sobre esta foto?": entra nas contribuições, ligada à foto. */
export async function enviarResposta(d: DadosResposta): Promise<Retorno> {
  if (d.site) return { ok: true };
  if (!supabaseConfigurado) return { ok: false, erro: DEMONSTRACAO };
  if (!UUID.test(d.midiaId)) return { ok: false, erro: "Foto não encontrada." };
  const resposta = limpar(d.resposta, 4000);
  if (resposta.length < 3) return { ok: false, erro: "Conte o que você sabe sobre a foto." };
  const contato = limpar(d.contato, 200);
  const { error } = await clientePublico()
    .from("contribuicoes")
    .insert({
      tipo: "resposta",
      midia_id: d.midiaId,
      relato: resposta,
      nome_remetente: limpar(d.nome, 200) || null,
      email_remetente: contato.includes("@") ? contato : null,
      telefone_remetente: contato && !contato.includes("@") ? contato.slice(0, 40) : null,
    });
  if (error) {
    console.error("Resposta sobre foto:", error.message);
    return { ok: false, erro: "Não conseguimos registrar agora. Tente de novo em alguns minutos." };
  }
  return { ok: true };
}
