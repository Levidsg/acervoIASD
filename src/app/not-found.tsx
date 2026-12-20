import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="tema-noite fundo-noite grid min-h-screen place-items-center px-4">
      <div className="max-w-lg text-center">
        <h1 className="font-titulo text-5xl font-light">Página não encontrada</h1>
        <p className="mt-4 text-lg text-tinta-desbotada">Esta página não está no arquivo — talvez tenha mudado de lugar.</p>
        <Link href="/" className="botao botao-lacre mt-6">
          Voltar à linha do tempo
        </Link>
      </div>
    </main>
  );
}
