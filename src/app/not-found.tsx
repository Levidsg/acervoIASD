import Link from "next/link";
import { fonteCinema } from "@/lib/fonte-cinema";

/** Uma cartela de filme: a cena que a pessoa procurou não está no rolo. */
export default function NaoEncontrado() {
  return (
    <main className={`${fonteCinema.variable} tema-noite fundo-noite grid min-h-screen place-items-center px-4 py-16`}>
      <div className="cartela w-full max-w-xl p-3 sm:p-4">
        <div className="cartela-filete px-8 py-14 text-center sm:px-14">
          <h1 className="font-titulo text-[clamp(2.4rem,6vw,3.6rem)] leading-[1.02] font-medium tracking-[-0.02em]">Esta cena não está no rolo</h1>
          <p className="secundario mx-auto mt-5 max-w-[38ch] text-[1.1rem]">
            A página que você procurou não está no arquivo. Talvez tenha mudado de lugar.
          </p>
          <Link href="/" className="botao botao-lacre mt-9">
            Voltar à linha do tempo
          </Link>
        </div>
      </div>
    </main>
  );
}
