import type { Metadata } from "next";
import Link from "next/link";
import { Folha } from "@/components/papel/Folha";
import { ManchaCafe } from "@/components/papel/ManchaCafe";
import { igreja } from "@/lib/config";

export const metadata: Metadata = { title: "Sobre", description: `Sobre o arquivo histórico da ${igreja.nome}.` };

export default function Sobre() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:pt-12">
      <Folha semente="sobre" classeInterna="px-6 py-10 sm:px-12">
        <ManchaCafe semente="sobre-1" />
        <h1 className="tinta relative font-titulo text-5xl">Sobre este arquivo</h1>
        <div className="prosa relative mt-6 text-lg">
          <p>
            A {igreja.nome} nasceu em {igreja.anoFundacao}, em {igreja.cidade}. Desde então, muita gente guardou fotos,
            atas, cartas, boletins e gravações — em gavetas, álbuns de família e caixas na secretaria.
          </p>
          <p>
            Este site reúne essas memórias numa linha do tempo, para que qualquer pessoa — membro, visitante, criança ou
            idoso — possa conhecer a história de quem veio antes de nós.
          </p>
          <p>
            O arquivo é mantido pela secretaria da igreja e continua crescendo. Se você tem algo para contribuir,{" "}
            <Link href="/contato">envie para nós</Link>.
          </p>
        </div>
        <p className="relative mt-8 -rotate-1 font-mao text-sepia-cafe">— a secretaria</p>
      </Folha>
    </div>
  );
}
