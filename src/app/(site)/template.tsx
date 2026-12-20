import { EntradaPagina } from "@/components/movimento/EntradaPagina";

/** Recriado a cada navegação: a página nova entra aos poucos. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <EntradaPagina>{children}</EntradaPagina>;
}
