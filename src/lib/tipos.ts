export type PrecisaoData = "dia" | "mes" | "ano" | "aproximada";
export type TipoMidia = "imagem" | "video" | "documento" | "audio" | "video_externo";
export type CorCategoria = "lacre" | "sepia-cafe" | "verde-oxidado" | "tinta-ferro" | "tinta-desbotada";
export type StatusEvento = "rascunho" | "publicado";
export type Papel = "administrador" | "editor";

export interface TiptapNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}

export interface Categoria {
  id: string;
  nome: string;
  slug: string;
  cor: CorCategoria;
  ordem: number;
}

export interface Midia {
  id: string;
  tipo: TipoMidia;
  titulo: string;
  descricao: string | null;
  texto_alternativo: string | null;
  data_original: string | null;
  creditos: string | null;
  tipo_documento: string | null;
  bucket: string | null;
  caminho_storage: string | null;
  url_externa: string | null;
  miniatura_caminho: string | null;
  miniatura_grande_caminho: string | null;
  legenda_caminho: string | null;
  mime_type: string | null;
  tamanho_bytes: number | null;
  largura: number | null;
  altura: number | null;
  paginas: number | null;
  duracao_segundos: number | null;
  exemplo: boolean;
  excluido_em: string | null;
  enviado_por?: string | null;
  criado_em: string;
}

export interface Evento {
  id: string;
  titulo: string;
  slug: string;
  data_inicio: string;
  precisao_data: PrecisaoData;
  resumo: string | null;
  conteudo: TiptapNode | null;
  conteudo_texto: string | null;
  capa_midia_id: string | null;
  status: StatusEvento;
  exemplo: boolean;
  criado_em: string;
  atualizado_em: string;
}

/** Evento com categorias e mídias (ordenadas) já resolvidas. */
export interface EventoCompleto extends Evento {
  categorias: Categoria[];
  midias: Midia[];
  capa: Midia | null;
}

export interface ContagemMidias {
  fotos: number;
  videos: number;
  documentos: number;
  audios: number;
}

/** Imagem usada como fundo em tela cheia (hero, linha do tempo, página do ano). */
export interface ImagemFundo {
  src: string;
  alt: string;
  legenda?: string;
  /** Ano da foto: dá o tom da época (mais sépia quanto mais antiga). */
  ano?: number;
}

/** Um ano da linha do tempo, com a prévia do que há nele (enviado ao navegador). */
export interface AnoResumo {
  ano: number;
  eventos: { titulo: string; slug: string; data: string; resumo: string | null }[];
  previas: { id: string; src: string; alt: string; tipo: TipoMidia; titulo: string }[];
  fundo: ImagemFundo | null;
  contagem: ContagemMidias;
}

export interface Perfil {
  id: string;
  nome: string | null;
  email: string | null;
  papel: Papel;
  ativo: boolean;
}

export interface Contribuicao {
  id: string;
  nome_remetente: string | null;
  email_remetente: string | null;
  telefone_remetente: string | null;
  relato: string | null;
  arquivos: string[];
  status: "pendente" | "aprovada" | "recusada";
  criado_em: string;
}
