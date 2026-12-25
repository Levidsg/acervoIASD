// Gera as mídias de exemplo em public/exemplo (SVGs em sépia, PDFs, áudio e vídeo).
// Uso: node scripts/gerar-placeholders.mjs   (vídeo/áudio exigem ffmpeg instalado)
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const pasta = join(raiz, "public", "exemplo");
mkdirSync(pasta, { recursive: true });

const C = { fundo: "#d8c3a0", claro: "#e8d7b6", medio: "#a8865c", escuro: "#5a3f26", tinta: "#3a2a1c" };

function svg(cena, legenda) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs>
    <filter id="grao"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .15  0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <radialGradient id="vinheta" cx="50%" cy="50%" r="70%"><stop offset="55%" stop-color="#3a2a1c" stop-opacity="0"/><stop offset="100%" stop-color="#3a2a1c" stop-opacity=".55"/></radialGradient>
    <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.claro}"/><stop offset="1" stop-color="${C.fundo}"/></linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#ceu)"/>
  ${cena}
  <rect width="1200" height="900" fill="#000" filter="url(#grao)" opacity=".9"/>
  <rect width="1200" height="900" fill="url(#vinheta)"/>
  <text x="600" y="860" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="${C.claro}" opacity=".85">${legenda} · foto de exemplo</text>
</svg>`;
}

const chao = (y = 640) => `<rect y="${y}" width="1200" height="${900 - y}" fill="${C.medio}"/>`;
const pessoa = (x, y, s = 1, cor = C.escuro) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${cor}"><circle cx="0" cy="-150" r="26"/><path d="M-34 -118 h68 l12 118 h-92z"/></g>`;
const arvore = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-120" width="24" height="120" fill="${C.escuro}"/><circle cx="0" cy="-180" r="90" fill="${C.escuro}" opacity=".85"/><circle cx="-60" cy="-140" r="60" fill="${C.escuro}" opacity=".8"/><circle cx="60" cy="-140" r="60" fill="${C.escuro}" opacity=".8"/></g>`;
const templo = (x, y) => `<g transform="translate(${x} ${y})">
  <rect x="-220" y="-300" width="440" height="300" fill="${C.claro}" stroke="${C.escuro}" stroke-width="6"/>
  <path d="M-250 -300 L0 -440 L250 -300z" fill="${C.medio}" stroke="${C.escuro}" stroke-width="6"/>
  <rect x="-50" y="-620" width="100" height="200" fill="${C.claro}" stroke="${C.escuro}" stroke-width="6"/>
  <path d="M-60 -620 L0 -700 L60 -620z" fill="${C.medio}" stroke="${C.escuro}" stroke-width="6"/>
  <rect x="-6" y="-760" width="12" height="70" fill="${C.escuro}"/><rect x="-26" y="-742" width="52" height="12" fill="${C.escuro}"/>
  <path d="M-45 0 v-130 a45 45 0 0 1 90 0 v130z" fill="${C.escuro}"/>
  <path d="M-170 -110 v-90 a30 30 0 0 1 60 0 v90z M110 -110 v-90 a30 30 0 0 1 60 0 v90z" fill="${C.escuro}" opacity=".8"/>
  <rect x="-80" y="0" width="160" height="14" fill="${C.escuro}"/><rect x="-100" y="14" width="200" height="14" fill="${C.escuro}" opacity=".8"/></g>`;

const cenas = {
  "casa-rocha.svg": [`${chao()}${arvore(1000, 650, 1.1)}<g transform="translate(520 640)"><rect x="-260" y="-260" width="520" height="260" fill="${C.claro}" stroke="${C.escuro}" stroke-width="6"/>${Array.from({ length: 12 }, (_, i) => `<line x1="${-260 + i * 44}" y1="-260" x2="${-260 + i * 44}" y2="0" stroke="${C.medio}" stroke-width="3"/>`).join("")}<path d="M-300 -260 L0 -420 L300 -260z" fill="${C.escuro}"/><rect x="-200" y="-190" width="90" height="100" fill="${C.escuro}"/><rect x="110" y="-190" width="90" height="100" fill="${C.escuro}"/><rect x="-45" y="-180" width="90" height="180" fill="${C.tinta}"/><rect x="-300" y="-30" width="600" height="30" fill="${C.medio}"/></g>${pessoa(180, 700, 1)}${pessoa(260, 700, .8)}`, "Casa da família Rocha, 1952"],
  "terreno.svg": [`${chao(600)}${arvore(850, 610, 1.6)}${Array.from({ length: 14 }, (_, i) => `<rect x="${60 + i * 80}" y="560" width="8" height="90" fill="${C.escuro}"/>`).join("")}<line x1="60" y1="580" x2="1100" y2="580" stroke="${C.escuro}" stroke-width="3"/><line x1="60" y1="615" x2="1100" y2="615" stroke="${C.escuro}" stroke-width="3"/>`, "Terreno da Rua das Palmeiras, 1956"],
  "pastor.svg": [`<rect x="420" y="120" width="360" height="560" fill="${C.medio}" stroke="${C.escuro}" stroke-width="8"/>${chao(680)}${pessoa(460, 700, 2.6)}${pessoa(690, 700, 2.3, C.tinta)}${pessoa(560, 700, 1.3, C.tinta)}${pessoa(800, 700, 1.4)}`, "Pastor Joaquim Andrade e família, 1958"],
  "obra-templo.svg": [`${chao()}<g transform="translate(600 640)"><rect x="-300" y="-260" width="600" height="260" fill="${C.claro}"/>${Array.from({ length: 9 }, (_, r) => Array.from({ length: 10 }, (_, c) => `<rect x="${-300 + c * 60 + (r % 2) * 30}" y="${-26 - r * 29}" width="56" height="26" fill="none" stroke="${C.medio}" stroke-width="3"/>`).join("")).join("")}<rect x="-320" y="-300" width="16" height="300" fill="${C.escuro}"/><rect x="304" y="-300" width="16" height="300" fill="${C.escuro}"/></g>${pessoa(170, 760, 1.2)}${pessoa(1010, 760, 1.2)}${pessoa(1090, 760, 1)}`, "Mutirão do templo, c. 1961"],
  "templo.svg": [`${chao(700)}${templo(600, 700)}${arvore(140, 710, 1)}${arvore(1060, 710, 1.1)}`, "O templo concluído, 1963"],
  "batismo.svg": [`<rect y="420" width="1200" height="480" fill="${C.medio}"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${470 + i * 40} q150 -16 300 0 t300 0 t300 0 t300 0" fill="none" stroke="${C.claro}" stroke-width="3" opacity=".5"/>`).join("")}<rect y="340" width="1200" height="80" fill="${C.escuro}" opacity=".6"/>${Array.from({ length: 16 }, (_, i) => pessoa(50 + i * 74, 420, .55)).join("")}${pessoa(520, 640, 1.4, C.claro)}${pessoa(650, 640, 1.4, C.claro)}${pessoa(760, 640, 1.3, C.claro)}`, "Batismo no Rio Claro, 1968"],
  "reforma.svg": [`${chao(700)}${templo(600, 700)}${Array.from({ length: 6 }, (_, i) => `<rect x="${330 + i * 100}" y="260" width="10" height="440" fill="${C.tinta}"/>`).join("")}${Array.from({ length: 4 }, (_, i) => `<rect x="320" y="${330 + i * 100}" width="520" height="10" fill="${C.tinta}"/>`).join("")}${pessoa(430, 330, .8)}${pessoa(720, 430, .8)}`, "Reforma do templo, 1989"],
  "aniversario.svg": [`<rect y="560" width="1200" height="340" fill="${C.escuro}"/><g transform="translate(600 560)"><rect x="-200" y="-100" width="400" height="100" fill="${C.claro}" stroke="${C.tinta}" stroke-width="5"/><rect x="-150" y="-190" width="300" height="90" fill="${C.claro}" stroke="${C.tinta}" stroke-width="5"/><rect x="-100" y="-270" width="200" height="80" fill="${C.claro}" stroke="${C.tinta}" stroke-width="5"/><text x="0" y="-205" text-anchor="middle" font-family="Georgia, serif" font-size="70" fill="${C.tinta}">50</text></g>${pessoa(220, 560, 1.4)}${pessoa(340, 560, 1.2, C.tinta)}${pessoa(870, 560, 1.3)}${pessoa(990, 560, 1.4, C.tinta)}`, "Jubileu de 50 anos, 2002"],
  "transmissao.svg": [`${chao(620)}<rect x="440" y="160" width="320" height="200" fill="${C.medio}"/><rect x="560" y="360" width="80" height="120" fill="${C.escuro}"/><g transform="translate(600 620)" stroke="${C.tinta}" stroke-width="10"><line x1="0" y1="-200" x2="-120" y2="60"/><line x1="0" y1="-200" x2="120" y2="60"/><line x1="0" y1="-200" x2="0" y2="60"/></g><rect x="520" y="360" width="160" height="90" rx="10" fill="${C.tinta}"/><circle cx="690" cy="405" r="36" fill="${C.escuro}" stroke="${C.tinta}" stroke-width="10"/>`, "Transmissão online, 2020"],
};

for (const [nome, [cena, legenda]] of Object.entries(cenas)) {
  writeFileSync(join(pasta, nome), svg(cena, legenda));
}

// "O templo hoje": o mesmo enquadramento de templo.svg (para o antes e depois),
// em cores de foto atual em vez de sépia, com o que mudou em volta.
{
  const H = { ceu1: "#c9d6dc", ceu2: "#e4e2da", parede: "#f1efe9", telhado: "#8f5a46", linha: "#3c4146", grama: "#7d8f5c", calcada: "#b9b4aa", folha: "#4f6b3c" };
  const arvoreHoje = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-14" y="-140" width="28" height="140" fill="#5b4a3b"/><circle cx="0" cy="-210" r="105" fill="${H.folha}"/><circle cx="-70" cy="-160" r="72" fill="${H.folha}" opacity=".92"/><circle cx="70" cy="-160" r="72" fill="${H.folha}" opacity=".92"/></g>`;
  const cena = `<rect width="1200" height="900" fill="url(#ceuHoje)"/>
  <rect y="700" width="1200" height="200" fill="${H.grama}"/><rect y="760" width="1200" height="140" fill="${H.calcada}"/>
  <g transform="translate(600 700)">
    <rect x="-220" y="-300" width="440" height="300" fill="${H.parede}" stroke="${H.linha}" stroke-width="6"/>
    <path d="M-250 -300 L0 -440 L250 -300z" fill="${H.telhado}" stroke="${H.linha}" stroke-width="6"/>
    <rect x="-50" y="-620" width="100" height="200" fill="${H.parede}" stroke="${H.linha}" stroke-width="6"/>
    <path d="M-60 -620 L0 -700 L60 -620z" fill="${H.telhado}" stroke="${H.linha}" stroke-width="6"/>
    <rect x="-6" y="-760" width="12" height="70" fill="${H.linha}"/><rect x="-26" y="-742" width="52" height="12" fill="${H.linha}"/>
    <path d="M-45 0 v-130 a45 45 0 0 1 90 0 v130z" fill="#6b4a33"/>
    <path d="M-170 -110 v-90 a30 30 0 0 1 60 0 v90z M110 -110 v-90 a30 30 0 0 1 60 0 v90z" fill="#7f9bb0"/>
    <rect x="-80" y="0" width="160" height="14" fill="${H.linha}"/><rect x="-100" y="14" width="200" height="14" fill="${H.linha}" opacity=".8"/>
    <path d="M100 28 L250 0 L250 14 L100 42z" fill="#9aa0a3"/><rect x="246" y="-40" width="6" height="54" fill="${H.linha}"/>
  </g>
  ${arvoreHoje(140, 720, 1.25)}${arvoreHoje(1060, 720, 1.35)}
  <g fill="${H.linha}">${Array.from({ length: 22 }, (_, i) => `<rect x="${20 + i * 54}" y="728" width="6" height="40"/>`).join("")}<rect x="20" y="732" width="1160" height="5"/></g>
  <rect x="820" y="610" width="170" height="90" fill="${H.parede}" stroke="${H.linha}" stroke-width="5"/><rect x="900" y="700" width="8" height="40" fill="${H.linha}"/>
  <line x1="845" y1="645" x2="965" y2="645" stroke="${H.linha}" stroke-width="6"/><line x1="845" y1="670" x2="940" y2="670" stroke="${H.linha}" stroke-width="5" opacity=".7"/>
  <g transform="translate(330 828)"><rect x="-110" y="-46" width="220" height="46" rx="16" fill="#8a3a33"/><path d="M-70 -46 L-40 -84 H50 L80 -46z" fill="#8a3a33"/><path d="M-56 -50 L-34 -78 H0 V-50z M8 -50 V-78 H44 L66 -50z" fill="#b8c7d0"/><circle cx="-62" cy="0" r="20" fill="#2c2f33"/><circle cx="62" cy="0" r="20" fill="#2c2f33"/></g>`;
  writeFileSync(join(pasta, "templo-hoje.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs><linearGradient id="ceuHoje" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H.ceu1}"/><stop offset="1" stop-color="${H.ceu2}"/></linearGradient></defs>
  ${cena}
  <text x="600" y="878" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="30" fill="#2c2f33" opacity=".8">O templo hoje · foto de exemplo</text>
</svg>`);
}


async function pdf(nome, titulo, paginas) {
  const d = await PDFDocument.create();
  const serif = await d.embedFont(StandardFonts.TimesRoman);
  const it = await d.embedFont(StandardFonts.TimesRomanItalic);
  paginas.forEach((linhas, i) => {
    const pg = d.addPage([420, 595]);
    pg.drawRectangle({ x: 0, y: 0, width: 420, height: 595, color: rgb(0.95, 0.91, 0.82) });
    pg.drawText(titulo, { x: 40, y: 540, size: 16, font: serif, color: rgb(0.18, 0.13, 0.09) });
    pg.drawText("Documento de exemplo — substitua pelo original digitalizado", { x: 40, y: 518, size: 9, font: it, color: rgb(0.42, 0.33, 0.25) });
    linhas.forEach((l, j) => pg.drawText(l, { x: 40, y: 480 - j * 20, size: 12, font: it, color: rgb(0.3, 0.2, 0.12) }));
    pg.drawText(`pág. ${i + 1}/${paginas.length}`, { x: 350, y: 30, size: 9, font: serif, color: rgb(0.42, 0.33, 0.25) });
  });
  writeFileSync(join(pasta, nome), await d.save());
}

await pdf("ata-fundacao.pdf", "Ata da reunião de fundação — 9/3/1952", [
  ["Aos nove dias do mês de março de mil novecentos e", "cinquenta e dois, reunidos na residência do irmão", "Benedito Rocha, doze pessoas, abaixo assinadas,", "resolveram reunir-se semanalmente para oração", "e estudo das Escrituras."],
  ["Ficou resolvido que nos reuniremos todas as", "quintas-feiras, às oito horas da noite, até que", "Deus nos dê lugar maior.", "", "Lourdes Pereira, secretária."],
]);
await pdf("escritura-terreno.pdf", "Escritura de compra e venda — 1956", [
  ["Lote nº 14 da Rua das Palmeiras, medindo doze", "metros de frente por trinta de fundos, adquirido", "pela congregação em julho de 1956."],
]);
await pdf("boletim-1968.pdf", "Boletim dominical — 24/11/1968", [
  ["Hoje, às 9 horas: batismo no Rio Claro.", "Os batizandos devem chegar às 8h30, de roupa branca.", "Às 19h30: culto de recepção dos novos membros."],
]);
await pdf("programa-50-anos.pdf", "Programa do culto de jubileu — 16/3/2002", [
  ["Prelúdio — Coral da igreja", "Leitura bíblica — irmã Benedita Rocha", "Testemunhos dos fundadores"],
  ["Mensagem — pastor convidado", "Hino final e oração", "Confraternização no salão social"],
]);

function ffmpeg(args) {
  try {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
    return true;
  } catch (e) {
    console.warn("ffmpeg indisponível ou falhou:", e.message);
    return false;
  }
}

// Hino de exemplo: melodia simples em tons senoidais
const notas = [392, 392, 440, 392, 523, 494, 392, 392, 440, 392, 587, 523];
const expr = notas
  .map((f, i) => `between(t,${i},${i + 1})*sin(2*PI*${f}*t)*(1-mod(t,1))`)
  .join("+");
ffmpeg(["-f", "lavfi", "-i", `aevalsrc='0.35*(${expr})':s=22050:d=${notas.length}`, "-ac", "1", "-b:a", "64k", join(pasta, "hino.mp3")]);

// Vídeos de exemplo: tela sépia com grão de filme
for (const [nome, tam] of [["reforma", "640x480"], ["transmissao", "640x360"]]) {
  const filtro = `noise=alls=40:allf=t,vignette,format=yuv420p`;
  ffmpeg(["-f", "lavfi", "-i", `color=c=0x8a5a2b:s=${tam}:d=6:r=24`, "-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono",
    "-shortest", "-vf", filtro, "-c:v", "libvpx-vp9", "-b:v", "150k", "-c:a", "libopus", join(pasta, `${nome}.webm`)]);
  ffmpeg(["-i", join(pasta, `${nome}.webm`), "-frames:v", "1", "-q:v", "4", join(pasta, `${nome}-quadro.jpg`)]);
}

console.log("Placeholders gerados em", pasta, existsSync(join(pasta, "hino.mp3")) ? "" : "(sem áudio/vídeo)");
