import type { MetadataRoute } from "next";
import { anosDaLinha, todosPublicados } from "@/lib/dados";
import { siteUrl } from "@/lib/config";
import { listarPessoas } from "@/lib/memorias";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [eventos, anos, pessoas] = await Promise.all([todosPublicados(), anosDaLinha(), listarPessoas()]);
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/fotos`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/videos`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/documentos`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/pessoas`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/sobre`, priority: 0.5 },
    { url: `${siteUrl}/contato`, priority: 0.5 },
    ...anos.map((a) => ({ url: `${siteUrl}/ano/${a.ano}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...eventos.map((e) => ({
      url: `${siteUrl}/evento/${e.slug}`,
      lastModified: e.atualizado_em,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...pessoas.map((p) => ({ url: `${siteUrl}/pessoa/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
