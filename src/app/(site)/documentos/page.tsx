import { PaginaPorAno } from "@/components/site/PaginaPorAno";

export const revalidate = 300;
export const metadata = { title: "Documentos", description: "Atas, escrituras, boletins e outros documentos históricos, separados por ano." };

export default function Documentos() {
  return <PaginaPorAno tipo="documentos" titulo="Documentos" descricao="Atas, escrituras, boletins e programas. Leia aqui mesmo ou baixe o arquivo." />;
}
