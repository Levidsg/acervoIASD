---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: ["src/app/(site)/ano/[ano]/page.tsx","src/app/(site)/evento/[slug]/page.tsx"]
---

# Site público — Linha do tempo (redesign "Cartelas de cinema")

**Escopo:** site público inteiro: início, /ano/[ano], /evento/[slug], /fotos, /videos, /documentos, /sobre, /contato, cabeçalho e rodapé. O painel /admin fica como está.
**Modo:** Experience (o acervo é a obra; a navegação recua). Páginas de evento e documentos seguem regras de leitura.
**Público e tarefa:** membros antigos atravessando as décadas e se reconhecendo; visitantes entendendo a história; pesquisa achando e baixando fontes.
**Respostas do usuário:** manter fotos em tela cheia e o tom da época; o site atual parece genérico e tem pouca emoção; a primeira sensação deve ser de percurso; pedido explícito de "mais cinema".
**Restrições:** PRODUCT.md (nada inventado; exemplos marcados; modo leitura; reduzir movimento; teclado; AA).

## Direction contract

**THESIS:** O site é o filme da igreja: fotos reais como cenas e cartelas de cinema mudo dizendo o ano e o que aconteceu. Recusa o "museu escuro com serifa e dourado" que qualquer acervo usa.

**OWN-WORLD:** Película tingida por década: cada década tem sua cor chapada de cartela (âmbar 50, verde 60, rosa 70, azul 80, vermelho 90, petróleo 2000, ocre 2010, azul-tinta 2020), sempre com texto creme de projeção. Fundo de sala escura quase preto. Cartela com filete duplo creme. Bodoni Moda (títulos, anos, cartelas) com Hanken Grotesk (texto, interface). Sem sombras difusas, sem dourado, sem riscos falsos de película.

**STORY:** A pessoa entra numa sala de projeção, o filme começa em 1952, ela rola como quem gira a manivela, vê as cenas de cada ano se dissolverem na seguinte e as cartelas mudarem de cor quando a década muda; toca no ano ou num acontecimento e abre a cena inteira, com as fontes para ver e baixar.

**FIRST VIEWPORT:** Foto da época em tela cheia, abrindo em íris na primeira carga; sobre ela, a cartela de título no canto inferior esquerdo (nome da igreja em Bodoni grande, frase, "Começar em {primeiro ano}" e "Ver todas as fotos"); à direita embaixo o ano da cena atual. Abaixo, a linha do tempo presa: cena à esquerda (55%) e cartela do ano à direita na cor da década, com a barra do rolo de filme embaixo marcando o agora.

**FORM:** Cartelas de cinema mudo (intertítulos e película tingida), candidata 7 da lista própria da rodada 3. seed:1c678f817518aa64. Movimento nativo: dissolução entre cenas, corte seco nas cartelas, câmera lenta sobre a foto dentro do ano, troca de tinta na virada da década, íris na abertura. Elevações: barra do rolo sempre mostra o agora (step row); uma manivela só move tudo (automata); a cartela diz exatamente o que o ano tem (ekiben); tudo rastreável até a fonte (jacquard); o item em foco vem para frente (mook).

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
