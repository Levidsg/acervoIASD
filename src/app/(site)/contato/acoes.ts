"use server";
import { clientePublico } from "@/lib/supabase/servidor";
import { supabaseConfigurado } from "@/lib/config";

export interface DadosContribuicao {
  nome: string;
  email: string;
  telefone: string;
  relato: string;
  arquivos: string[];
  site?: string; // armadilha para robôs
  /** "depoimento" quando o primeiro arquivo é um áudio gravado no navegador. */
  tipo?: "envio" | "depoimento";
}

export async function enviarContribuicao(d: DadosContribuicao): Promise<{ ok: boolean; erro?: string }> {
  if (d.site) return { ok: true }; // robô: finge sucesso
  if (!supabaseConfigurado) return { ok: false, erro: "O envio ainda não está ativado neste site (modo demonstração)." };
  const nome = d.nome?.trim().slice(0, 200);
  const relato = d.relato?.trim().slice(0, 10000);
  if (!nome) return { ok: false, erro: "Conte para nós o seu nome." };
  if (!d.email?.trim() && !d.telefone?.trim()) return { ok: false, erro: "Deixe um e-mail ou telefone para podermos falar com você." };
  if (!relato && !d.arquivos?.length) return { ok: false, erro: "Escreva um relato ou anexe pelo menos um arquivo." };
  const arquivos = (d.arquivos ?? []).filter((c) => /^[0-9a-f-]{36}\/[^/]{1,200}$/.test(c)).slice(0, 20);

  const { error } = await clientePublico().from("contribuicoes").insert({
    nome_remetente: nome,
    email_remetente: d.email?.trim().slice(0, 200) || null,
    telefone_remetente: d.telefone?.trim().slice(0, 40) || null,
    relato: relato || null,
    arquivos,
    // Só manda a coluna quando precisa: assim o envio comum funciona mesmo antes da migração 0004.
    ...(d.tipo === "depoimento" && arquivos.length ? { tipo: "depoimento" } : {}),
  });
  if (error) {
    console.error("Contribuição:", error.message);
    return { ok: false, erro: "Não conseguimos registrar o envio agora. Tente de novo em alguns minutos." };
  }
  return { ok: true };
}
