/** Dados da igreja — troque pelas variáveis no .env.local */
export const igreja = {
  nome: process.env.NEXT_PUBLIC_IGREJA_NOME || "Igreja Adventista do Sétimo Dia de Erechim",
  /** Nome curto, para o topo das páginas */
  nomeCurto: process.env.NEXT_PUBLIC_IGREJA_NOME_CURTO || "IASD Erechim",
  cidade: process.env.NEXT_PUBLIC_IGREJA_CIDADE || "Erechim — RS",
  anoFundacao: Number(process.env.NEXT_PUBLIC_IGREJA_ANO_FUNDACAO || 1952),
  frase: process.env.NEXT_PUBLIC_IGREJA_FRASE || "Uma história escrita por muitas mãos",
};

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/** Sem Supabase configurado o site roda com os dados de exemplo (modo demonstração). */
export const supabaseConfigurado = Boolean(supabaseUrl && supabaseAnonKey);

export const BUCKET_PUBLICO = "midias-publicas";
export const BUCKET_DOCUMENTOS = "documentos";
export const BUCKET_CONTRIBUICOES = "contribuicoes";
