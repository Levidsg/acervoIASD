/**
 * DADOS DE EXEMPLO (fictícios).
 * Usados quando o Supabase não está configurado e também para gerar supabase/seed.sql
 * (`npm run gerar:seed`). Todos ficam marcados com exemplo = true.
 * Sem imports com alias: este arquivo também é lido por scripts Node.
 */
import type { Categoria, Evento, MarcacaoPublica, Midia, Pessoa, TiptapNode } from "./tipos";

const p = (...partes: (string | TiptapNode)[]): TiptapNode => ({
  type: "paragraph",
  content: partes.map((t) => (typeof t === "string" ? { type: "text", text: t } : t)),
});
const neg = (text: string): TiptapNode => ({ type: "text", text, marks: [{ type: "bold" }] });
const ita = (text: string): TiptapNode => ({ type: "text", text, marks: [{ type: "italic" }] });
const cit = (...paragrafos: string[]): TiptapNode => ({
  type: "blockquote",
  content: paragrafos.map((t) => p(t)),
});
const tit = (text: string): TiptapNode => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
const doc = (...content: TiptapNode[]): TiptapNode => ({ type: "doc", content });

const CRIADO = "2026-01-01T12:00:00Z";

export const categoriasExemplo: Categoria[] = [
  { id: "c0000000-0000-4000-8000-000000000001", nome: "Fundação", slug: "fundacao", cor: "lacre", ordem: 1 },
  { id: "c0000000-0000-4000-8000-000000000002", nome: "Construções", slug: "construcoes", cor: "sepia-cafe", ordem: 2 },
  { id: "c0000000-0000-4000-8000-000000000003", nome: "Pastores", slug: "pastores", cor: "tinta-ferro", ordem: 3 },
  { id: "c0000000-0000-4000-8000-000000000004", nome: "Missões", slug: "missoes", cor: "verde-oxidado", ordem: 4 },
  { id: "c0000000-0000-4000-8000-000000000005", nome: "Batismos", slug: "batismos", cor: "verde-oxidado", ordem: 5 },
  { id: "c0000000-0000-4000-8000-000000000006", nome: "Eventos", slug: "eventos", cor: "tinta-desbotada", ordem: 6 },
  { id: "c0000000-0000-4000-8000-000000000007", nome: "Música", slug: "musica", cor: "lacre", ordem: 7 },
];

function midia(m: Partial<Midia> & Pick<Midia, "id" | "tipo" | "titulo">): Midia {
  return {
    descricao: null,
    texto_alternativo: null,
    data_original: null,
    creditos: null,
    tipo_documento: null,
    bucket: null,
    caminho_storage: null,
    url_externa: null,
    miniatura_caminho: null,
    miniatura_grande_caminho: null,
    legenda_caminho: null,
    mime_type: null,
    tamanho_bytes: null,
    largura: null,
    altura: null,
    paginas: null,
    duracao_segundos: null,
    exemplo: true,
    excluido_em: null,
    criado_em: CRIADO,
    ...m,
  };
}

const foto = (id: string, arquivo: string, titulo: string, alt: string, extra: Partial<Midia> = {}) =>
  midia({
    id,
    tipo: "imagem",
    titulo,
    texto_alternativo: alt,
    caminho_storage: `/exemplo/${arquivo}`,
    mime_type: "image/svg+xml",
    largura: 1200,
    altura: 900,
    ...extra,
  });

export const midiasExemplo: Midia[] = [
  foto("a0000000-0000-4000-8000-000000000001", "casa-rocha.svg", "Casa da família Rocha",
    "Casa simples de madeira com varanda e duas janelas, onde aconteceram as primeiras reuniões",
    { data_original: "1952-03-01", creditos: "Acervo da família Rocha", descricao: "Foto de exemplo — substitua por uma foto real.",
      pergunta: "Alguém sabe em que rua ficava a casa da família Rocha?" }),
  midia({
    id: "a0000000-0000-4000-8000-000000000002", tipo: "documento", titulo: "Ata da reunião de fundação",
    tipo_documento: "ata", caminho_storage: "/exemplo/ata-fundacao.pdf", mime_type: "application/pdf",
    data_original: "1952-03-09", paginas: 2, tamanho_bytes: 4200, creditos: "Secretaria da igreja",
    descricao: "Documento de exemplo.",
  }),
  foto("a0000000-0000-4000-8000-000000000003", "terreno.svg", "O terreno da Rua das Palmeiras",
    "Terreno vazio com uma cerca de arame e uma árvore grande ao fundo",
    { data_original: "1956-01-01", creditos: "Acervo da secretaria" }),
  midia({
    id: "a0000000-0000-4000-8000-000000000004", tipo: "documento", titulo: "Escritura de compra do terreno",
    tipo_documento: "escritura", caminho_storage: "/exemplo/escritura-terreno.pdf", mime_type: "application/pdf",
    data_original: "1956-07-20", paginas: 1, tamanho_bytes: 2900, creditos: "Cartório do 1º Ofício (cópia)",
  }),
  foto("a0000000-0000-4000-8000-000000000005", "pastor.svg", "Pastor Joaquim Andrade e família",
    "Retrato de um homem de terno ao lado da esposa e de dois filhos pequenos, em frente a uma porta",
    { data_original: "1958-08-17", creditos: "Acervo da família Andrade" }),
  foto("a0000000-0000-4000-8000-000000000006", "obra-templo.svg", "Mutirão na construção do templo",
    "Homens carregando tijolos diante das paredes do templo ainda sem telhado",
    { data_original: "1961-01-01", creditos: "Foto de Ernesto Lima" }),
  foto("a0000000-0000-4000-8000-000000000007", "templo.svg", "O templo concluído",
    "Fachada do templo branco com torre, janelas em arco e uma escadaria de três degraus",
    { data_original: "1963-01-01", creditos: "Acervo da secretaria", foto_atual_id: "a0000000-0000-4000-8000-000000000018" }),
  foto("a0000000-0000-4000-8000-000000000008", "batismo.svg", "Batismo no Rio Claro",
    "Pessoas de roupas brancas dentro de um rio, com a margem cheia de gente assistindo",
    { data_original: "1968-11-24", creditos: "Acervo da irmã Benedita Rocha" }),
  midia({
    id: "a0000000-0000-4000-8000-000000000009", tipo: "audio", titulo: "Hino cantado no batismo (gravação de exemplo)",
    caminho_storage: "/exemplo/hino.mp3", mime_type: "audio/mpeg", duracao_segundos: 12, tamanho_bytes: 98000,
    descricao: "Áudio de exemplo — substitua pela gravação real.", data_original: "1968-11-24",
  }),
  midia({
    id: "a0000000-0000-4000-8000-000000000010", tipo: "documento", titulo: "Boletim dominical de 24/11/1968",
    tipo_documento: "boletim", caminho_storage: "/exemplo/boletim-1968.pdf", mime_type: "application/pdf",
    data_original: "1968-11-24", paginas: 1, tamanho_bytes: 3100,
  }),
  foto("a0000000-0000-4000-8000-000000000011", "reforma.svg", "Andaimes da reforma",
    "Fachada do templo coberta por andaimes de madeira, com operários no alto",
    { data_original: "1989-05-01", creditos: "Foto de Márcia Teles" }),
  midia({
    id: "a0000000-0000-4000-8000-000000000012", tipo: "video", titulo: "Filmagem caseira da reforma",
    caminho_storage: "/exemplo/reforma.webm", mime_type: "video/webm", miniatura_caminho: "/exemplo/reforma-quadro.jpg",
    duracao_segundos: 6, largura: 640, altura: 480, tamanho_bytes: 160000, data_original: "1989-05-01",
    descricao: "Vídeo de exemplo — substitua pela filmagem real.",
  }),
  foto("a0000000-0000-4000-8000-000000000013", "aniversario.svg", "Bolo dos 50 anos",
    "Mesa com um bolo de três andares e o número 50, cercada por membros sorrindo",
    { data_original: "2002-03-16", creditos: "Comissão do Jubileu" }),
  midia({
    id: "a0000000-0000-4000-8000-000000000014", tipo: "documento", titulo: "Programa do culto de jubileu",
    tipo_documento: "programa", caminho_storage: "/exemplo/programa-50-anos.pdf", mime_type: "application/pdf",
    data_original: "2002-03-16", paginas: 2, tamanho_bytes: 4100,
  }),
  midia({
    id: "a0000000-0000-4000-8000-000000000015", tipo: "video", titulo: "Abertura da primeira transmissão",
    caminho_storage: "/exemplo/transmissao.webm", mime_type: "video/webm", miniatura_caminho: "/exemplo/transmissao-quadro.jpg",
    duracao_segundos: 6, largura: 640, altura: 360, tamanho_bytes: 150000, data_original: "2020-04-05",
    descricao: "Vídeo de exemplo.",
  }),
  foto("a0000000-0000-4000-8000-000000000016", "transmissao.svg", "Câmera no tripé durante o culto",
    "Câmera sobre um tripé no corredor da igreja, apontada para o púlpito vazio",
    { data_original: "2020-04-05", creditos: "Equipe de mídia" }),
  midia({
    id: "a0000000-0000-4000-8000-000000000017", tipo: "audio", titulo: "Benedita Rocha lembra o dia do batismo",
    caminho_storage: "/exemplo/hino.mp3", mime_type: "audio/mpeg", duracao_segundos: 12, tamanho_bytes: 98000,
    descricao: "Depoimento de exemplo — o áudio é só um trecho de música; substitua pela gravação real.",
    data_original: "2019-06-10", depoimento: true, narrador: "Benedita Rocha",
    narrador_pessoa_id: "f0000000-0000-4000-8000-000000000001",
    transcricao:
      "Eu tinha dezesseis anos. A gente saiu da casa da minha mãe ainda escuro, com a roupa branca dobrada numa sacola. " +
      "Na beira do rio tinha mais gente do que eu já tinha visto junta na vida. A água estava gelada, e o coral começou a cantar " +
      "quando o pastor me segurou pelo braço. (Transcrição de exemplo.)",
  }),
  foto("a0000000-0000-4000-8000-000000000018", "templo-hoje.svg", "O templo hoje",
    "A mesma fachada do templo, hoje com pintura clara, rampa de acesso, gradil na calçada e um carro estacionado em frente",
    { data_original: "2026-01-10", creditos: "Foto de exemplo" }),
];

type EventoSemSistema = Omit<Evento, "criado_em" | "atualizado_em" | "status" | "exemplo" | "conteudo_texto"> & {
  categorias: string[];
  midias: string[];
};

const ev: EventoSemSistema[] = [
  {
    id: "e0000000-0000-4000-8000-000000000001",
    titulo: "Primeira reunião na casa da família Rocha",
    slug: "primeira-reuniao-casa-familia-rocha",
    data_inicio: "1952-03-01",
    precisao_data: "mes",
    resumo: "Doze pessoas se reuniram na sala de Benedito e Benedita Rocha para orar e ler a Bíblia. Ali começava a igreja.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000001",
    categorias: ["fundacao"],
    midias: ["a0000000-0000-4000-8000-000000000001", "a0000000-0000-4000-8000-000000000002"],
    conteudo: doc(
      p("Numa noite de março de 1952, doze pessoas se espremeram na sala da casa de ", neg("Benedito e Benedita Rocha"), ", na antiga Rua do Comércio. Havia um lampião, cadeiras emprestadas dos vizinhos e uma Bíblia de capa preta que até hoje está guardada na secretaria."),
      p("A reunião foi registrada em ata pela jovem ", neg("Lourdes Pereira"), ", que tinha a melhor letra do grupo. A ata é o documento mais antigo do nosso arquivo."),
      cit("“Ficou resolvido que nos reuniremos todas as quintas-feiras, às oito horas da noite, até que Deus nos dê lugar maior.”", "— Ata de 9 de março de 1952"),
      p(ita("Texto de exemplo. Substitua pelo relato real no painel administrativo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000002",
    titulo: "Compra do terreno da Rua das Palmeiras",
    slug: "compra-terreno-rua-das-palmeiras",
    data_inicio: "1956-07-01",
    precisao_data: "ano",
    resumo: "Com ofertas juntadas por quatro anos — inclusive a venda de uma vaca leiteira —, a igreja comprou o terreno onde está até hoje.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000003",
    categorias: ["construcoes"],
    midias: ["a0000000-0000-4000-8000-000000000003", "a0000000-0000-4000-8000-000000000004"],
    conteudo: doc(
      p("Durante quatro anos, as ofertas foram guardadas numa lata de biscoitos. Quando faltou pouco, o irmão ", neg("Sebastião Moura"), " vendeu sua vaca leiteira e completou o valor."),
      p("A escritura foi assinada em julho de 1956 e o terreno, cercado com arame farpado por mutirão no sábado seguinte."),
      p(ita("Texto de exemplo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000003",
    titulo: "Chegada do primeiro pastor",
    slug: "chegada-do-primeiro-pastor",
    data_inicio: "1958-08-17",
    precisao_data: "dia",
    resumo: "O pastor Joaquim Andrade chegou de trem com a esposa, Ruth, e os dois filhos. Ficou conosco por 22 anos.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000005",
    categorias: ["pastores"],
    midias: ["a0000000-0000-4000-8000-000000000005"],
    conteudo: doc(
      p("A congregação inteira foi à estação esperar o trem das onze. O pastor ", neg("Joaquim Andrade"), " desceu com a esposa ", neg("Ruth"), " e os filhos Paulo e Ester, e foi recebido com o hino “Saudai o nome de Jesus”."),
      tit("Vinte e dois anos de ministério"),
      p("Ele pastoreou a igreja de 1958 a 1980, acompanhou a construção do templo e celebrou mais de trezentos batismos."),
      p(ita("Texto de exemplo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000004",
    titulo: "Construção do templo em mutirão",
    slug: "construcao-do-templo-em-mutirao",
    data_inicio: "1961-01-01",
    precisao_data: "aproximada",
    resumo: "Por quase dois anos, homens e mulheres trabalharam aos sábados levantando as paredes do templo, tijolo por tijolo.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000006",
    categorias: ["construcoes"],
    midias: ["a0000000-0000-4000-8000-000000000006", "a0000000-0000-4000-8000-000000000007"],
    conteudo: doc(
      p("Não há registro da data exata do início das obras, mas as fotos e os boletins indicam que o mutirão começou por volta de 1961. Os homens assentavam tijolos; as mulheres preparavam o almoço e as crianças carregavam água."),
      cit("“Cada tijolo desta casa tem o nome de alguém.”", "— Pastor Joaquim Andrade, na inauguração"),
      p(ita("Texto de exemplo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000005",
    titulo: "Primeiro batismo coletivo no Rio Claro",
    slug: "primeiro-batismo-coletivo-rio-claro",
    data_inicio: "1968-11-24",
    precisao_data: "dia",
    resumo: "Trinta e quatro pessoas foram batizadas numa manhã de domingo, nas águas do Rio Claro, diante de quase toda a cidade.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000008",
    categorias: ["batismos", "musica"],
    midias: ["a0000000-0000-4000-8000-000000000008", "a0000000-0000-4000-8000-000000000017", "a0000000-0000-4000-8000-000000000009", "a0000000-0000-4000-8000-000000000010"],
    conteudo: doc(
      p("Foi o maior batismo da história da igreja até então. O coral, regido por ", neg("dona Olga Saraiva"), ", cantou da margem enquanto os batizandos entravam na água."),
      p("Uma gravação em fita de rolo daquela manhã foi encontrada em 2019 e digitalizada."),
      p(ita("Texto de exemplo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000006",
    titulo: "Reforma e ampliação do templo",
    slug: "reforma-e-ampliacao-do-templo",
    data_inicio: "1989-05-01",
    precisao_data: "mes",
    resumo: "O templo ganhou galeria, novo telhado e o vitral da fachada. Os cultos aconteceram no salão da escola durante seis meses.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000011",
    categorias: ["construcoes"],
    midias: ["a0000000-0000-4000-8000-000000000011", "a0000000-0000-4000-8000-000000000012"],
    conteudo: doc(
      p("Com a igreja crescendo, o templo de 1963 ficou pequeno. A reforma acrescentou uma galeria com 120 lugares e o vitral que hoje é o símbolo da igreja."),
      p(ita("Texto de exemplo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000007",
    titulo: "Culto de 50 anos",
    slug: "culto-de-50-anos",
    data_inicio: "2002-03-16",
    precisao_data: "dia",
    resumo: "Um culto de jubileu reuniu antigos membros vindos de várias cidades, com coral, testemunhos e um bolo de três andares.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000013",
    categorias: ["eventos", "musica"],
    midias: ["a0000000-0000-4000-8000-000000000013", "a0000000-0000-4000-8000-000000000014"],
    conteudo: doc(
      p("Três dos doze fundadores estavam presentes, entre eles ", neg("irmã Benedita Rocha"), ", então com 91 anos, que leu o mesmo trecho bíblico da primeira reunião."),
      p(ita("Texto de exemplo.")),
    ),
  },
  {
    id: "e0000000-0000-4000-8000-000000000008",
    titulo: "Primeira transmissão online dos cultos",
    slug: "primeira-transmissao-online",
    data_inicio: "2020-04-05",
    precisao_data: "dia",
    resumo: "Com o templo fechado, uma câmera emprestada e um celular levaram o culto de domingo para dentro das casas.",
    capa_midia_id: "a0000000-0000-4000-8000-000000000016",
    categorias: ["eventos"],
    midias: ["a0000000-0000-4000-8000-000000000015", "a0000000-0000-4000-8000-000000000016"],
    conteudo: doc(
      p("A primeira transmissão teve 87 aparelhos conectados. Muitos idosos assistiram pela primeira vez com a ajuda dos netos, pelo telefone."),
      p(ita("Texto de exemplo.")),
    ),
  },
];

export const eventosExemplo: (Evento & { categorias: string[]; midias: string[] })[] = ev.map((e) => ({
  ...e,
  status: "publicado",
  exemplo: true,
  conteudo_texto: null,
  criado_em: CRIADO,
  atualizado_em: CRIADO,
}));

/* ------------------------------------------------------------------
   Memórias: pessoas e quem aparece em cada foto (exemplos)
------------------------------------------------------------------- */

export const pessoasExemplo: Pessoa[] = [
  { id: "f0000000-0000-4000-8000-000000000001", nome: "Benedita Rocha", slug: "benedita-rocha", descricao: "Batizada no Rio Claro em 1968. Guardou boa parte das fotos da família Rocha. (Pessoa de exemplo.)", exemplo: true },
  { id: "f0000000-0000-4000-8000-000000000002", nome: "Joaquim Andrade", slug: "joaquim-andrade", descricao: "Primeiro pastor da igreja, de 1958 a 1966. (Pessoa de exemplo.)", exemplo: true },
  { id: "f0000000-0000-4000-8000-000000000003", nome: "Helena Andrade", slug: "helena-andrade", descricao: "Esposa do pastor Joaquim; dava aulas na escola sabatina das crianças. (Pessoa de exemplo.)", exemplo: true },
];

export const marcacoesExemplo: MarcacaoPublica[] = [
  { id: "b0000000-0000-4000-8000-000000000001", midia_id: "a0000000-0000-4000-8000-000000000005", pessoa_id: "f0000000-0000-4000-8000-000000000002", x: 38.3, y: 36 },
  { id: "b0000000-0000-4000-8000-000000000002", midia_id: "a0000000-0000-4000-8000-000000000005", pessoa_id: "f0000000-0000-4000-8000-000000000003", x: 57.5, y: 41 },
  { id: "b0000000-0000-4000-8000-000000000003", midia_id: "a0000000-0000-4000-8000-000000000006", pessoa_id: "f0000000-0000-4000-8000-000000000002", x: 14.2, y: 64.5 },
  { id: "b0000000-0000-4000-8000-000000000004", midia_id: "a0000000-0000-4000-8000-000000000008", pessoa_id: "f0000000-0000-4000-8000-000000000001", x: 43.3, y: 52 },
];
