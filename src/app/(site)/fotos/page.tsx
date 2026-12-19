import { PaginaPorAno } from "@/components/site/PaginaPorAno";

export const revalidate = 300;
export const metadata = { title: "Fotos", description: "Fotografias da história da igreja, separadas por ano." };

export default function Fotos() {
  return <PaginaPorAno tipo="fotos" titulo="Fotos" descricao="Fotografias guardadas pela igreja e pelas famílias. Toque em uma foto para ampliar." />;
}
