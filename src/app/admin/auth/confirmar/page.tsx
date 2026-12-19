import { Confirmar } from "./Confirmar";

export const metadata = { title: "Entrando…", robots: { index: false } };

export default function Pagina() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <Confirmar />
    </main>
  );
}
