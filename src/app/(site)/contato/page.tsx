import type { Metadata } from "next";
import { Folha } from "@/components/papel/Folha";
import { FormularioContribuicao } from "@/components/contato/FormularioContribuicao";
import { supabaseConfigurado } from "@/lib/config";

export const metadata: Metadata = {
  title: "Envie sua memória",
  description: "Você tem fotos ou documentos antigos da igreja? Envie para nós.",
};

export default function Contato() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:pt-12">
      <Folha semente="contato" classeInterna="px-5 py-10 sm:px-12">
        <h1 className="tinta font-titulo text-[2.5rem] leading-tight sm:text-5xl">Você tem fotos ou documentos antigos da igreja?</h1>
        <p className="mt-4 text-lg">
          Envie para nós. Uma foto esquecida num álbum de família pode ser a peça que falta na nossa história. Se preferir,
          leve o original à secretaria — nós digitalizamos e devolvemos.
        </p>
        <div className="mt-8">
          <FormularioContribuicao habilitado={supabaseConfigurado} />
        </div>
      </Folha>
    </div>
  );
}
