import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="fundo-papiro grid min-h-screen place-items-center px-4">
      <div className="max-w-lg text-center">
        <p className="font-mao text-sepia-cafe">folha perdida</p>
        <h1 className="tinta mt-2 font-titulo text-5xl">Página não encontrada</h1>
        <p className="mt-4 text-lg">Esta página não está no arquivo — talvez tenha mudado de lugar.</p>
        <Link href="/" className="botao botao-lacre mt-6">
          Voltar à linha do tempo
        </Link>
      </div>
    </main>
  );
}
