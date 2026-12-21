import type { Metadata } from "next";
import { FormularioContribuicao } from "@/components/contato/FormularioContribuicao";
import { supabaseConfigurado } from "@/lib/config";

export const metadata: Metadata = {
  title: "Envie sua memória",
  description: "Você tem fotos ou documentos antigos da igreja? Envie para nós.",
};

export default function Contato() {
  return (
    <div className="px-6 pt-14 pb-10 sm:px-12 sm:pt-20 lg:px-[clamp(3rem,7vw,8rem)]">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
        <div className="max-w-[34rem]">
          <h1 className="font-titulo text-[clamp(2.4rem,4.2vw,3.7rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance">
            Você tem fotos ou documentos antigos da igreja?
          </h1>
          <p className="mt-6 text-[1.15rem] text-tinta-desbotada">
            Envie para nós. Uma foto esquecida num álbum de família pode ser a peça que falta na nossa história. Se preferir,
            leve o original à secretaria — nós digitalizamos e devolvemos.
          </p>
        </div>
        <div className="max-w-[40rem]">
          <FormularioContribuicao habilitado={supabaseConfigurado} />
        </div>
      </div>
    </div>
  );
}
