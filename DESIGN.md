---
name: Acervo IASD Erechim
description: A linha do tempo da igreja montada como um filme mudo, com cenas de época e cartelas tingidas por década.
colors:
  sala-escura: "#0e0c0a"
  sala-superficie: "#1a1714"
  luz-projetor: "#f6eedc"
  luz-destaque: "#fbf6ea"
  luz-plena: "#ffffff"
  texto-secundario: "#b3aa98"
  texto-terciario: "#8f8676"
  linha-sala: "rgba(246, 238, 220, 0.14)"
  pelicula-sepia-1940: "#6e4a1c"
  pelicula-ambar-1950: "#7c4b14"
  pelicula-verde-1960: "#2f5e45"
  pelicula-rosa-1970: "#8c3a4e"
  pelicula-azul-1980: "#26478a"
  pelicula-vermelho-1990: "#9a3324"
  pelicula-petroleo-2000: "#136456"
  pelicula-oliva-2010: "#55601f"
  pelicula-anil-2020: "#2b3f6e"
  leitura-fundo: "#f7f4ee"
  leitura-tinta: "#1f1b17"
  leitura-secundario: "#4d463d"
  leitura-acento: "#6b4d1a"
typography:
  display:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "clamp(2.5rem, 5.2vw, 4.9rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.025em"
  ano-cartela:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "clamp(4.2rem, 9.5vw, 8.5rem)"
    fontWeight: 500
    lineHeight: 0.82
    letterSpacing: "-0.03em"
    fontFeature: "\"lnum\", \"tnum\""
  headline:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "clamp(3.2rem, 7vw, 6rem)"
    fontWeight: 500
    lineHeight: 0.92
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "clamp(2.4rem, 4.4vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  title-cartela:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "clamp(1.7rem, 2.9vw, 2.75rem)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.015em"
  secao:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "1.9rem"
    fontWeight: 500
    lineHeight: 1
  data-italico:
    fontFamily: "Bodoni Moda, Didot, Georgia, serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.01em"
  nota:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  reto: "0px"
  ficha: "4px"
spacing:
  margem-sm: "24px"
  margem-md: "48px"
  margem-lg: "clamp(3rem, 7vw, 8rem)"
  cartela-sm: "12px"
  cartela-md: "16px"
  cartela-lg: "20px"
  filete-recuo: "7px"
  cabecalho: "72px"
components:
  button-primary:
    backgroundColor: "{colors.luz-projetor}"
    textColor: "{colors.sala-escura}"
    typography: "{typography.label}"
    rounded: "{rounded.reto}"
    padding: "8px 19px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.luz-plena}"
    textColor: "{colors.sala-escura}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.luz-projetor}"
    typography: "{typography.label}"
    rounded: "{rounded.reto}"
    padding: "8px 19px"
    height: "44px"
  cartela:
    backgroundColor: "{colors.pelicula-ambar-1950}"
    textColor: "{colors.luz-projetor}"
    rounded: "{rounded.reto}"
    padding: "{spacing.cartela-md}"
  cartela-acao:
    backgroundColor: "transparent"
    textColor: "{colors.luz-projetor}"
    typography: "{typography.label}"
    rounded: "{rounded.reto}"
    padding: "0 16px"
    height: "44px"
  cartela-acao-hover:
    backgroundColor: "{colors.luz-projetor}"
    textColor: "{colors.pelicula-ambar-1950}"
  campo:
    backgroundColor: "{colors.sala-superficie}"
    textColor: "{colors.luz-projetor}"
    rounded: "{rounded.reto}"
    padding: "9px 13px"
    height: "44px"
  ficha:
    backgroundColor: "{colors.sala-superficie}"
    textColor: "{colors.luz-projetor}"
    rounded: "{rounded.ficha}"
  cabecalho:
    backgroundColor: "{colors.sala-escura}"
    textColor: "{colors.luz-projetor}"
    height: "{spacing.cabecalho}"
---

# Design System: Acervo IASD Erechim

Este documento descreve o **site público** (`.tema-noite`, aplicado em `src/app/(site)/layout.tsx` e em `not-found.tsx`). O painel `/admin` é outra superfície: continua no tema claro antigo (os valores de `:root` e do `@theme` em `globals.css`) e não segue este mundo.

## Overview

**Creative North Star: "Cartelas de cinema"**

O site é o filme da igreja, projetado numa sala escura. As fotos reais de cada ano são as cenas, em tela cheia ou ocupando a metade esquerda da tela, com o tom da época aplicado por filtro. Ao lado delas ficam as cartelas: os intertítulos do cinema mudo, chapados na cor da película da década, com o ano em Bodoni grande e o que aconteceu naquele ano. Rolar a página é girar a manivela. As cenas se dissolvem uma na outra, a cartela troca num corte seco e a película muda de cor quando a década vira.

A cor existe só nas cartelas. Todo o resto é sala escura (quase preto) e luz de projetor (creme). Não há dourado, não há sombra difusa e não há risco falso de película. A recusa central é o "museu escuro com serifa e dourado" que qualquer acervo usa. Aqui, quem dá o caráter é a película tingida e o filete duplo da cartela.

O movimento existe porque é cinema e acervo: na primeira visita, o monograma IASD aparece recortado numa folha de papel envelhecido, a foto de abertura é revelada dentro das letras (sombras primeiro, depois meios-tons, em sépia) e o monograma avança a partir do centro da palavra enquanto o papel em volta esmaece e mostra a página; dissolução entre cenas, câmera avançando devagar sobre a foto, corte seco nas cartelas, troca de tinta na virada da década. Quem pede menos movimento, ou liga o modo leitura, vê o mesmo filme desenrolado numa lista estática.

**Key Characteristics:**
- Sala escura (#0e0c0a) com luz creme (#f6eedc) como único destaque fora das cartelas.
- Uma cor chapada de película por década, sempre com texto creme.
- Cartela com filete duplo creme: borda de 1,5px e um segundo fio recuado 7px.
- Bodoni Moda para anos, títulos e datas em itálico; Hanken Grotesk para texto corrido e interface.
- Formas retas: botões, campos e cartelas sem arredondamento.
- Movimento com gramática de cinema e um modo estático completo.

### Gramática de movimento

Os valores exatos estão em `.impeccable/design.json` (`extensions.motion`).

- **Íris de abertura:** a primeira cena abre num círculo, de 0% a 150% a partir de 50% / 55%, em 1400ms, cubic-bezier(0.65, 0, 0.35, 1). O título entra 350ms depois, subindo 14px e aparecendo em 800ms.
- **Dissolução de cena:** na abertura, as fotos se fundem a cada 7s em 1800ms ease-in-out, com uma linha fina marcando o tempo de cada foto e um botão de pausa. No palco, a cena seguinte entra enquanto a anterior sai, em 0,45 do passo de rolagem (power1.inOut).
- **Câmera lenta:** a foto de cada ano avança de 1.02 para 1.12 enquanto o ano está na tela. Na abertura, `zoom-lento` vai de 1.08 a 1 em 18s.
- **Corte seco da cartela:** no meio do passo a cartela troca sem transição (`gsap.set`). Nada de fade nas cartelas.
- **Troca de tinta:** quando a década muda, a película do painel troca no mesmo corte.
- **Rolo:** a luz do rolo avança até a posição real do próximo ano em 0,6 do passo.
- **Câmera ao passar o mouse:** a foto avança para 1.03 em 700ms, cubic-bezier(0.16, 1, 0.3, 1).
- **Reduzir movimento e modo leitura:** sem palco preso. A linha vira a sequência estática de cena e cartela (`LinhaSimples`), a revelação de entrada não acontece e o título não anima, as fotos não trocam sozinhas e todas as transições caem para 0.001ms.

## Colors

A paleta é de sala de projeção: fundo quase preto, luz creme e uma película colorida que muda por década.

### Primary
- **Luz do projetor** (#f6eedc): todo o texto principal, o botão primário, o anel de foco, a barra do rolo e o sublinhado da navegação ativa. Também é a cor do texto dentro das cartelas.
- **Luz de destaque** (#fbf6ea): o nome da igreja na abertura e os títulos de página. Só aparece em display e headline.

### Secondary: a película de cada década
Cada cor vem de `peliculaDaDecada()` em `src/lib/datas.ts` e é aplicada como `--pelicula` na cartela. Todas aguentam texto creme com contraste AA.
- **Sépia, anos 40** (#6e4a1c)
- **Âmbar, anos 50** (#7c4b14): também é o valor padrão de `--pelicula`.
- **Verde, anos 60** (#2f5e45)
- **Rosa, anos 70** (#8c3a4e)
- **Azul, anos 80** (#26478a)
- **Vermelho, anos 90** (#9a3324)
- **Petróleo, anos 2000** (#136456)
- **Oliva, anos 2010** (#55601f)
- **Anil, anos 2020** (#2b3f6e)

Dentro da cartela, o texto secundário (`.secundario`) usa `--luz-suave`: 84% de luz misturada com a própria película.

### Neutral
- **Sala escura** (#0e0c0a): fundo do site, do cabeçalho e do palco da linha do tempo.
- **Superfície da sala** (#1a1714): campos, fichas de documento e áudio, fundo das fotos enquanto carregam.
- **Texto secundário** (#b3aa98): datas, legendas, descrições.
- **Texto terciário** (#8f8676): informação de apoio de menor peso.
- **Linha da sala** (rgba(246, 238, 220, 0.14)): divisórias entre seções e a borda inferior do cabeçalho.

### Modo leitura
`html[data-modo-leitura]` troca a sala por papel claro: fundo #f7f4ee, texto #1f1b17, secundário #4d463d, acento #6b4d1a. As cartelas perdem a película (fundo transparente) e o texto delas fica escuro. As fotos de fundo somem.

### Named Rules
**The Cor Só na Cartela Rule.** A película colorida aparece apenas no fundo das cartelas e nas miniaturas dentro delas. Fora da cartela, só sala escura e luz creme.

**The Uma Década, Uma Película Rule.** A cor de uma cartela vem sempre de `peliculaDaDecada(ano)`. Nunca escolha uma cor de cartela à mão, e nunca use duas películas para a mesma década.

**The Sem Dourado Rule.** O acento do site é a luz creme. Nenhum dourado, latão ou bege metálico.

## Typography

**Display Font:** Bodoni Moda (variável, 400 a 900, com itálico, servida localmente por `src/lib/fonte-cinema.ts`), com Didot e Georgia de reserva. É a letra das cartelas: alto contraste, de título de filme antigo.
**Body e UI Font:** Hanken Grotesk, com system-ui de reserva. Neutra e legível, fica fora do caminho do acervo.

### Hierarchy
- **Display** (500, clamp(2.5rem, 5.2vw, 4.9rem), 0.98, -0.025em): nome da igreja na abertura. Uma vez por página.
- **Ano da cartela** (500, clamp(4.2rem, 9.5vw, 8.5rem), 0.82, -0.03em, algarismos tabulares e alinhados pela classe `.algarismos`): o ano grande em cada cartela, para que a troca seca entre um ano e outro não faça o número pular.
- **Headline** (500, clamp(3.2rem, 7vw, 6rem), 0.92): títulos das páginas Fotos, Vídeos e Documentos.
- **Title** (500, clamp(2.4rem, 4.4vw, 4rem), 1.02): título do acontecimento na cartela da página de evento.
- **Title da cartela** (500, clamp(1.7rem, 2.9vw, 2.75rem), 1.06): o acontecimento principal do ano na cartela da linha do tempo. Os secundários descem para clamp(1.15rem, 1.6vw, 1.4rem).
- **Seção** (500, 1.9rem, 1): Fotografias, Vídeos, Documentos, Gravações dentro do evento.
- **Data em itálico** (Bodoni itálico, 1.1 a 1.25rem): datas ("17 de agosto de 1958"), "há 74 anos", resumos curtos e legendas sobre a foto. A data vem **abaixo** do título, nunca acima dele.
- **Body** (Hanken 400, 18px, 1.65; 20px no modo leitura): texto corrido, com `.prosa` limitada a 66ch.
- **Label** (Hanken 500, 0.95rem, 0.01em): botões, navegação, ações.
- **Nota** (Hanken 400, 0.75 a 0.88rem): créditos de foto, contagens de mídia, marcas de década no rolo.

**The Bodoni Fala, Hanken Explica Rule.** Ano, título e data são Bodoni. Tudo que a pessoa lê por mais de uma frase, ou aperta, é Hanken.

## Layout

- **Margem lateral:** 24px no celular, 48px a partir de `sm`, clamp(3rem, 7vw, 8rem) a partir de `lg`. Cabeçalho, rolo e conteúdo compartilham a mesma margem.
- **Cabeçalho:** faixa fixa de 72px. Em páginas que começam com foto em tela cheia (início, ano, evento) ele fica por cima da foto, sem espaçador.
- **Palco da linha do tempo:** 100svh, preso durante a rolagem. No desktop, cena à esquerda e cartela à direita (colunas 1.2fr / 1fr) com o rolo embaixo ocupando as duas. No celular, cena em cima e cartela embaixo. Cada ano ocupa 0,7 altura de tela de rolagem.
- **Cabeçalho de evento e de ano:** a mesma divisão, foto à esquerda e cartela à direita, com min-height de 86svh no desktop.
- **Páginas por tipo de mídia:** a cartela do ano (coluna de 13rem a 28%) fica presa à esquerda enquanto as peças daquele ano passam à direita.
- **Respiro da cartela:** 12px / 16px / 20px entre a borda da película e o filete (p-3, sm:p-4, lg:p-5).
- **Ritmo vertical:** seções do evento separadas por 64px com divisória `linha-sala` e 32px até o título.

## Elevation & Depth

O mundo é plano. A profundidade vem da sobreposição de camadas, não de sombra: foto sob gradiente escuro, cartela chapada ao lado da cena, cabeçalho opaco sobre a foto.

- Gradientes de leitura sobre fotos: rgba(14, 12, 10, 0.8) a 0 da esquerda para a direita na abertura, e um degradê de baixo até #0e0c0a que funde a foto na sala.
- Filtros de época: `.foto-fundo` (sépia pela época, brilho 0.5), `.foto-cena` (sépia pela época, brilho 0.86), `.foto-epoca` (sépia pela época, a cor volta ao passar o mouse ou focar). A intensidade vem de `tomDaEpoca(ano)`: cerca de 0,7 nos anos 50, zero de 2020 em diante.

**The Sem Sombra Rule.** Nenhum `box-shadow` difuso em cartelas, botões, cards ou fotos. A separação é feita por película, filete e gradiente.

## Shapes

- **Reto (0px):** cartelas, filetes, botões, campos, o link "Tudo de {ano}", o botão de pausa e as etiquetas de categoria. Em `.tema-noite`, `.botao` e `.campo` têm `border-radius: 0`.
- **Ficha (4px):** fichas de documento e áudio e a moldura do vídeo, herdadas do tema anterior.
- **Filete duplo:** borda de 1,5px em luz a 85% e um contorno de 1px em luz a 45% recuado 7px para fora. É a assinatura da cartela.
- **Fio do ano:** dentro da cartela, um fio de 1px em luz a 40% separa o ano dos acontecimentos.

## Components

### Cartela (assinatura)
O intertítulo do cinema mudo. `.cartela` é o fundo chapado na cor de `--pelicula`, com texto em `--luz`. Dentro, `.cartela-filete` desenha o filete duplo. Anatomia na linha do tempo: ano grande e "há N anos" em itálico na mesma linha, fio, acontecimento principal (com data e resumo), até dois secundários, "e mais N acontecimentos", miniaturas de 56 a 64px com o tom da época, contagem de mídias e a ação "Tudo de {ano}". A troca de cor tem transição de 600ms quando não está no palco animado. Foco dentro da cartela usa anel na cor da luz. No modo leitura, perde o fundo e fica só o filete.

### Rolo
A barra do rolo de filme sob o palco: trilho de 2px em luz a 18%, com a parte já passada desenhada em luz cheia por `scaleX(var(--passado))`. Cada ano é um traço de 3px na posição real entre o primeiro e o último ano (10px de altura; 20px no ano ativo; 16px ao passar o mouse, com o ano aparecendo em cima). Marcas de década em nota embaixo. Primeiro e último ano nas pontas, em `.algarismos`. Cada traço é um botão de 44px de altura que leva até aquele ano.

### Buttons
Retos, firmes, em Hanken 500.
- **Primário** (`.botao .botao-lacre`): fundo luz creme, texto sala escura, altura mínima de 44px, padding de 8px por 19px. Hover vai a branco puro. Ao apertar, desce 1px e encolhe para 0.985 em 120ms. Desabilitado em opacidade 0.55.
- **Contorno** (`.botao-contorno`): borda de 1px em luz a 32%, texto creme, fundo transparente. Hover leva a borda a luz cheia e o fundo a luz a 6%. Usado em "Envie sua memória" no cabeçalho.
- **Ação da cartela** ("Tudo de {ano}"): borda de 1px em luz a 55% e seta à direita. Hover inverte: fundo luz e texto na cor da película, com a seta andando 2px.

### Links
**Sublinhado que se desenha** (`.link-luz`): um fio de 1px na cor do texto cresce da esquerda para a direita em 350ms no hover e no foco. Usado em títulos de acontecimentos, trilha do evento e "Ver todas as fotos". Na navegação do cabeçalho, um fio de 2px em luz faz o mesmo por baixo do item, preso quando a página está ativa.

### Cabeçalho
Faixa opaca de 72px em sala escura, com borda inferior `linha-sala`. Nome curto em Bodoni semibold 1.5rem com "Acervo histórico" em nota. Itens em label, a 65% de opacidade quando inativos. No celular, o menu abre em tela cheia com os itens em Bodoni 2.2rem; o ativo fica em itálico.

### Campos
`.campo`: fundo superfície, borda de 1px em luz a 28%, reto, 44px de altura, Hanken 1rem. Foco com anel de 2px em luz. Rótulo em Hanken 500 0.95rem; ajuda em 0.88rem secundário.

### Etiqueta de categoria
Borda de 1px em 40% da cor atual, altura mínima de 28px, Hanken 0.8rem, reta. Só aparece dentro da cartela do evento.

### Fichas e moldura de vídeo
`.ficha`: superfície com borda `linha-sala` e cantos de 4px, para documentos e áudios. `.moldura-projetor`: fundo preto puro para o vídeo.

## Do's and Don'ts

### Do:
- **Do** tirar a cor de qualquer cartela de `peliculaDaDecada(ano)` e o tom de qualquer foto de `tomDaEpoca(ano)`.
- **Do** emoldurar o conteúdo da cartela com `.cartela-filete` (1,5px em luz a 85% mais o fio de 1px recuado 7px).
- **Do** usar `.algarismos` em todo ano exibido grande, para que o corte seco não faça os números pularem.
- **Do** manter botões e campos retos (0px) e com pelo menos 44px de altura.
- **Do** pôr a data em Bodoni itálico logo abaixo do título.
- **Do** dar a toda animação nova um equivalente estático em `prefers-reduced-motion` e no modo leitura.
- **Do** usar a luz creme (#f6eedc) como o único destaque fora das cartelas.

### Don't:
- **Don't** usar sombras difusas, brilhos ou dourado. O mundo é plano: película, filete e gradiente.
- **Don't** imitar película gasta: nada de riscos, grão animado, furos de perfuração ou tremido.
- **Don't** pôr rótulos em caixa alta e espaçados acima de títulos. A data vai embaixo, em itálico.
- **Don't** fazer fade ou deslizar a cartela na troca de ano. A cartela corta seco; quem se dissolve é a cena.
- **Don't** usar Bodoni em texto corrido ou em botões, nem Hanken em anos e títulos.
- **Don't** aplicar este tema no painel `/admin`. O painel é outra superfície, com tema claro próprio.
