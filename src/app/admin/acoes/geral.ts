"use server";
import { revalidatePath, revalidateTag } from "next/cache";
import { exigirAdmin, type Resultado } from "@/lib/admin";

export async function apagarDadosExemplo(): Promise<Resultado> {
  const { supabase } = await exigirAdmin();
  const e = await supabase.from("eventos").delete().eq("exemplo", true);
  const m = await supabase.from("midias").delete().eq("exemplo", true);
  if (e.error || m.error) return { ok: false, mensagem: "Não foi possível apagar todos os dados de exemplo." };
  revalidateTag("eventos");
  revalidatePath("/admin", "layout");
  return { ok: true, mensagem: "Dados de exemplo apagados." };
}
