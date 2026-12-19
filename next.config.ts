import type { NextConfig } from "next";

const supabase = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  // Metadados (título, descrição, Open Graph) sempre no <head>, para qualquer
  // leitor de links — não só os robôs que o Next reconhece. Aqui eles são baratos.
  htmlLimitedBots: /.*/,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      ...(supabase
        ? [
            {
              protocol: supabase.protocol.replace(":", "") as "http" | "https",
              hostname: supabase.hostname,
              port: supabase.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "i.vimeocdn.com" },
    ],
  },
  async redirects() {
    // O antigo "Acervo" virou as páginas Fotos, Vídeos e Documentos.
    return [{ source: "/acervo", destination: "/fotos", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/exemplo/:arquivo*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

export default nextConfig;
