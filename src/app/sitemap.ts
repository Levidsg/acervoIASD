import type { MetadataRoute } from "next";
import { todosPublicados } from "@/lib/dados";
import { siteUrl } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const eventos = await todosPublicados();
  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/acervo`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/sobre`, priority: 0.5 },
    { url: `${siteUrl}/contato`, priority: 0.5 },
    ...eventos.map((e) => ({
      url: `${siteUrl}/evento/${e.slug}`,
      lastModified: e.atualizado_em,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
