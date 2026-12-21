import type { Metadata } from "next";
import Link from "next/link";
import { igreja } from "@/lib/config";

export const metadata: Metadata = { title: "Sobre", description: `Sobre o arquivo histórico da ${igreja.nome}.` };

export default function Sobre() {
  return (
    <div className="px-6 pt-14 pb-10 sm:px-12 sm:pt-20 lg:px-[clamp(3rem,7vw,8rem)]">
      <div className="max-w-[44rem]">
        <h1 className="font-titulo text-[clamp(3rem,6vw,5rem)] leading-[0.95] font-medium tracking-[-0.025em]">Sobre este arquivo</h1>
        <div className="prosa mt-8 text-[1.15rem] text-tinta-ferro/90">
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
      </div>
    </div>
  );
}
