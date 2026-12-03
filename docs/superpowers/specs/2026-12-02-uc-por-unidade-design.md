# Painel "Unidades de Conservação", aba "Visão por Unidade de Conservação"

**Data:** 02/12/2026 · **Tamanho:** projeto (uma aba de painel demo, com dados,
cards e mobile) · **Aprovado por:** Ezequias (02/12), com a opção (a) do PPGIRI

## Intenção

Os painéis do Power BI estão sendo trocados, um a um, por versões feitas à mão
em `/demo/*`. O painel de Unidades de Conservação (UCs) tem duas abas no Figma:
**Visão geral**, que um colega do time está fazendo, e **Visão por Unidade de
Conservação**, que é o assunto deste documento. A aba mostra uma UC por vez:
o que ela é, como é gerida e quanta gente mora nela.

Referência: Figma "Data Nordeste 2.0 (Copy)" (file key
`HKTmHR74U7k1oNSOoDveLy`), página "Novos painéis", seção **Unidades de
Conservação** (`19424:197129`). Os frames desta aba são o desktop
`19425:201578` e o mobile `19425:201701`. A Visão geral fica em `19425:201260`
e `19425:201392`. Leia os nós com o MCP do Figma (`get_design_context` por
filho, porque o frame inteiro volta esparso, e `get_screenshot`). Os
screenshots dos dois frames são a referência visual.

## Objetivos

- A aba igual ao Figma no desktop e no mobile, com os dados reais do banco
  (gamma, `DATA_DB_URL`).
- Os mesmos comportamentos dos outros painéis demo: filtro na URL, card
  esmaecido enquanto a nova UC chega, erro com "Tentar de novo", esqueleto no
  carregamento e menu do card (baixar imagem, compartilhar).
- Peças da aba prontas para entrar na página do painel sem retrabalho, seja ela
  feita pelo colega ou por nós.

## Fora do escopo

- A aba "Visão geral" (é do colega).
- O contorno da UC no mapa: não existe geometria de UC no banco nem na pasta
  "Mapas_painéis" do Drive (ver "Mapa").
- O card na lista `/demo`, a entrada no Contentful e a página-casca (rota,
  cabeçalho, abas, "Saiba mais", relacionados), até o acerto com o colega (ver
  "Coordenação").

## Anti-objetivos

- **Somar área ou população entre linhas da view.** A view tem uma linha por
  município × UC, e esses valores são da UC, repetidos em cada município. A
  APA Aldeia-Beberibe aparece 8 vezes. Somar daria 8 × 58.818 habitantes.
- **Desenhar algo no lugar do contorno que pareça o contorno**, como os
  municípios da UC pintados. O card fica em "sem dado" até haver polígono.
- **Criar uma segunda versão das abas, do cabeçalho ou do filtro** em paralelo
  com o colega (o retrabalho Lixo/Esgotamento de 01–02/12).

## Abordagens consideradas

- **A. Fazer a página inteira** (rota, cabeçalho, abas genéricas tiradas do
  `IdhViewTabs`, com a Visão geral como espaço reservado). Seria testável de
  ponta a ponta já, mas com risco alto de duplicar o que o colega está fazendo.
- **B. Só a aba, autocontida.** Zero conflito, mas só dá para ver a aba dentro
  da página quando a página existir.
- **C. B agora + combinar a casca com o colega.** **Escolhida (Ezequias,
  02/12).** O grosso do trabalho (dados, cards, filtro, mobile) não depende de
  quem faz a casca.

## Coordenação com a Visão geral

- Antes de abrir o PR, o desenvolvedor combina com o colega quem faz a casca:
  rota `/demo/unidades-de-conservacao`, `ProtoCover`, abas e "Saiba mais" com
  relacionados. Se for o colega, esta aba só se encaixa na casca dele. Se for
  este branch, a casca vira um PR pequeno e separado, que entra antes dos dois.
- A aba vive em `src/components/UcDashboard/` (prefixo `UcUnidade*`) e
  `src/features/panels/ucs/`. Esses nomes podem conflitar com o colega e devem
  ser combinados junto com a casca.
- **Contrato da aba com a casca** (mesmo formato do `IdhmDashboard`): o
  componente cliente `UcUnidadeDashboard` recebe `{ data, failed, loading }`.
  `data: UcUnidadePanelData` vem da página (server component), que chama
  `loadUcUnidadePanel` com o parâmetro já lido. A aba cuida dos próprios
  estados: um hook `useUcUnidadePanel` combina `usePendingFilters<{ uc }>`
  (genérico) com `useProtoRetry` e muda a UC trocando **só** o parâmetro `uc`
  da URL (`router.replace`), sem mexer nos outros (o da aba, por exemplo). A
  casca só precisa renderizar a aba e repassar `uc` à carga.
- **Parâmetro na URL:** `?uc=<cd_cnuc>`. `parseUcParam(searchParams.uc)`
  aceita `string | string[] | undefined`, pega o primeiro valor e só aceita
  dígitos (`/^\d+$/`). O resto vira `null`. `loadUcUnidadePanel(query, uc:
  string | null)` troca `null`, ou um código que não está nas opções, pela UC
  padrão. Esse é o nome a combinar com o colega.
- Até a casca existir, a aba é verificada por testes e por uma rota local de
  teste, que não é commitada.
- `git fetch origin main` antes de cada etapa compartilhada (ícone, tom) e de
  novo antes do PR.

## Dados

Fonte: `meio_ucs.vw_ucs` no gamma, conferida em 02/12/2026. São 2.770 linhas,
uma por município da área da Sudene × UC. Municípios sem UC aparecem com
`possui_uc = false` e `cd_cnuc` nulo, e ficam de fora. Há 833 UCs distintas
(`cd_cnuc`) e os atributos da UC são iguais em todas as linhas dela (conferido:
nenhum `cd_cnuc` com mais de uma variante).

Referência para validar (APA Aldeia-Beberibe, `cd_cnuc` 261928): 31.661,75 ha,
criada em 2010, Uso Sustentável, Área de Proteção Ambiental, Estadual, Mata
Atlântica, população 58.818 / 108 indígenas / 5 quilombolas. Plano de Manejo
"Portaria 166/2013 de 08/11/2013", Lei de Criação "Decreto 34.692/2010 de
17/03/2010", Conselho Gestor "Portaria 076/2018 de 08/06/2018", PPGIRI "Sem
informação". Tudo bate com o Figma.

Duas consultas via `queryDataDb` (cache de 24 h), no módulo
`src/features/panels/ucs/ucUnidadePanel.ts`, seguindo o `idhmPanel.ts`:

1. **Opções do filtro:** `cd_cnuc`, `nm_uc` de cada UC (`DISTINCT ON
   (cd_cnuc)`), ordenadas por nome em pt-BR.
2. **A UC escolhida:** uma linha (`DISTINCT ON (cd_cnuc) … WHERE cd_cnuc =
   $1`) com `nm_uc`, `ano_uc`, `grupo_manejo`, `cat_manejo`, `esfera`,
   `biomas`, `area_ha`, `pop_total`, `pop_ind`, `pop_quil`, `ppgiri`,
   `plano_manejo_1`, `ato_legal`, `doc_conselho`.

`loadUcUnidadePanel(query, uc)` devolve `{ opcoes, selecionada, unidade }`.
Sem `uc`, ou com um código que não está nas opções, a UC padrão é a primeira
da lista. `emptyUcUnidadePanel()` serve para a página mostrar erro
nos cards quando a consulta falha, como no IDHM.

Peculiaridades medidas nas 833 UCs (tratamento em "Cards"):

- `pop_total` nulo em 254, zero em 297. `pop_ind`/`pop_quil` nulos em 324: há
  70 UCs com total e sem a divisão.
- `biomas` com mais de um, separados por `" - "`, em 114 (ex.: "Área Marinha -
  Caatinga").
- Instrumentos: `plano_manejo_1` traz "Não possui", "Sem informação" ou o
  documento. `doc_conselho` traz "Sem informação" (303) ou o documento.
  `ato_legal` nunca é vazio. `ppgiri` traz "Sem informação" (730) ou os
  programas, **com o tipo repetido**: "Projeto Projeto GEF Mar…", "Mosaico
  Mosaico Jalapão", "Sítio Ramsar Sítio Ramsar…" (103 UCs). É defeito da carga,
  fora deste repositório.
- Nomes: 830 nomes para 833 códigos. "RPPN Fazenda Boa Vista" (×3) e "RPPN
  Fazenda Forte" (×2) são registros distintos do CNUC no mesmo município.
- `nm_uc` começa com `cat_manejo` em 819 das 833. As exceções vêm de grafias
  diferentes ("Area de…", "Arie…", "Reserva Particular de…").

## Layout (desktop 1440, grade de 80 de margem e 24 de gutter)

```
Barra de filtros: [folha] Unidades de Conservação | ......... | Unidade de Conservação [combobox 440 ▾] | [Limpar filtros ⨯]
Linha A: [Área (ha)]        [Ano de criação]        [Grupo de UC]
         [Categoria de UC]  [Esfera administrativa] [Bioma(s)]
Linha B: [Delimitação territorial da Unidade de Conservação ............ ⛶ ⓘ ⋮]  (560 de altura no miolo)
Linha C: [Instrumentos de Gestão (tabela)]   [População (barras)]
[Acessar o catálogo de dados]
```

Mobile (393): barra de filtros com a UC curta ("APA Aldeia-Beberibe" /
"Unidade de Conservação"), botão "Filtros" que abre a folha com o combobox e o
botão de limpar. Os seis big numbers em carrossel e os cards em uma coluna
(mapa com 340 de altura).

## Cards

Tom `aridez` (o verde do Meio Ambiente: `#758f21` / `#f1f6d1`). Ícone do tema:
o "Nest eco leaf" do Figma, baixado do MCP, como `ProtoIcon` (ver "Decisões").

**Big numbers:** `ProtoStatCards`, estilo `bigNumber` e variante `trio` (os
seis do IDHM em duas linhas, carrossel até 700 px). Cada card tem ⓘ e ⋮.

| Card | Valor | Formato |
|---|---|---|
| Área (ha) | `area_ha` | compacto: "31,7 Mil" (`formatNumberCompact` + `capitalizeScale`) |
| Ano de criação | `ano_uc` | como vem ("2010") |
| Grupo de Unidade de Conservação | `grupo_manejo` | como vem |
| Categoria de Unidade de Conservação | `cat_manejo` | como vem |
| Esfera administrativa | `esfera` | como vem |
| Bioma(s) | `biomas` | `" - "` vira `", "`; quebra em duas linhas se precisar |

Legenda de apoio: "<nome curto> · 2025". O ano 2025 é a edição do CNUC
(constante `UC_CNUC_EDICAO`), não o ano de criação.

**Delimitação territorial** (`ProtoCard`). Título "Delimitação territorial da
Unidade de Conservação". Subtítulo: o nome completo da UC no desktop e "<nome
curto> · CNUC 2025" no mobile. Fica sempre no estado "sem dado"
(`ProtoCardNotice`): "O contorno das Unidades de Conservação ainda não está
disponível." O miolo mantém 560 / 340 de altura, para o layout não pular
quando o mapa chegar. Sem botão de tela cheia, sem baixar imagem e sem legenda
enquanto não houver mapa. O ⓘ fica.

**Instrumentos de Gestão** (`ProtoCard` + tabela no padrão do
`RuaRankingCard`). Colunas "Instrumento de Gestão ↓" e "Ato Legal", com
zebra `#f4f3f4` e linhas de 56 de altura mínima. A seta é a ordem
(`aria-sort="descending"`), não um botão. Quatro linhas fixas, na ordem do
Figma:

| Instrumento | Campo |
|---|---|
| Programa Projeto Gestão Integrada e Reconhecimento Internacional | `ppgiri` |
| Plano de Manejo | `plano_manejo_1` |
| Lei de Criação | `ato_legal` |
| Formação do Conselho Gestor | `doc_conselho` |

Os valores aparecem como vêm, inclusive "Sem informação" e "Não possui".

**População** (`ProtoCard` + `ProtoHBarChart`). Linhas Total, Indígena e
Quilombola, barra `#1f290a` (do Figma) e valor em pt-BR ("58.818"). Subtítulo:
nome completo no desktop e "<nome curto> · Censo 2022" no mobile.
- `pop_total` nulo: o card mostra o aviso "sem dado de população para esta
  UC".
- Zero é valor real (UC marinha, RPPN sem moradores): mostra a barra vazia e
  "0".
- `pop_ind` ou `pop_quil` nulo com total presente: a linha some do gráfico, e
  uma frase abaixo dele diz o que falta ("Sem dado de população indígena e
  quilombola para esta UC."). O `ProtoHBarChart` só conhece valores
  numéricos, e uma barra "0" afirmaria um zero que a fonte não deu (ajuste do
  plano, 02/12).

**Filtro.** `MultiSelectCombobox` com `single` e `required` (busca nas 833).
Nomes repetidos ganham " (CNUC <código>)" no rótulo. "Limpar filtros" volta à
UC padrão.

**Menu dos cards (⋮).** O `useProtoCardMenuValue` compartilhado é
territorial: link com filtros de área e chips de lugar. A aba monta o próprio
valor do `ProtoCardMenuContext` num hook local (`useUcCardMenuValue`, em
`UcDashboard/`), com o link `…?uc=<cd_cnuc>`, um chip com o nome da UC e o
pôster de `buildPosterBase` (tom `aridez`, lugar = nome da UC). Não mexe nas
peças compartilhadas do menu nem do pôster. A fonte das imagens baixadas é uma
constante só para a aba (`UC_CARD_SOURCE`): "Cadastro Nacional de Unidades de
Conservação (CNUC, 2025) e Censo Demográfico do IBGE (2022)", o mesmo texto
da linha de fonte do Figma.

**Sem "Veja análise" e sem "Veja mais".** Os frames desta aba não têm nenhum
dos dois (conferido nos screenshots desktop e mobile).

**Rodapé da aba.** Só o botão "Acessar o catálogo de dados"
(`ProtoPanelFooter` sem `source`), pela decisão do time de 30/11/2026. A fonte
(CNUC 2025; Censo Demográfico do IBGE 2022 na População) vai nas imagens
baixadas dos cards. O Figma mostra a linha "Fonte dos dados", e isso será
sinalizado no PR, como no esgotamento (PR #471).

## Decisões tomadas por mim (corrija se discordar)

1. **UC padrão:** a primeira em ordem alfabética pt-BR. É determinística e é a
   primeira opção do combobox.
2. **Universo:** as 833 UCs da view (área da Sudene), sem filtro de área nem
   de estado nesta aba, como no Figma.
3. **Nome curto:** tira o prefixo `cat_manejo` quando o nome começa por ele
   (sem diferenciar maiúsculas nem acentos). Senão, usa o nome inteiro. Para
   Parque e Floresta, também tira "Nacional", "Estadual" ou "Natural
   Municipal" logo depois, e um "de/da/do/das/dos" que sobre no começo. A
   sigla do mobile vem de um mapa fixo por categoria (APA, ARIE, RPPN, REVIS,
   MONA, ESEC, RESEX, REBIO, RDS). **Parque e Floresta não ganham sigla** e
   mostram o nome inteiro: "PE", de Parque Estadual, se confundiria com
   Pernambuco (ajuste do plano, 02/12). Fica num módulo puro, com teste sobre
   nomes reais.
4. **PPGIRI repetido:** mostrar como vem e avisar o time de dados. A correção
   é na carga, não aqui.
5. **Ícone:** o "Nest eco leaf" do Figma como `ProtoIcon` novo, salvo se o
   colega já tiver trazido um (é peça compartilhada). O `aridez` atual é a
   folha da lucide, não o mesmo desenho.
6. **Textos do ⓘ:** definições curtas a partir da Lei do SNUC (9.985/2000), em
   `ucUnidadeTexts.ts` (no padrão do `idhmTexts.ts`, `info` do
   `ProtoStatCell` e do `ProtoCard`), para o time revisar no PR.
7. **Contrato com a casca e parâmetro `uc`:** conforme "Coordenação". É a
   minha proposta para levar ao colega, e muda se ele já tiver outra.

## Peças compartilhadas tocadas (opt-in, sem mudar os outros painéis)

- `ProtoIcon`: ícone `ecoLeaf` (o "Nest eco leaf" do Figma, desenhado em
  preenchimento, não em traço).
- `ProtoStatCell.wrapValue`: o valor em texto ("Reserva Particular do
  Patrimônio Natural") quebra linha em vez de vazar do card. Os números
  continuam numa linha só.
- `ProtoFilterBar.phoneSummary`: o resumo do celular mostra a UC em negrito e
  "Unidade de Conservação" embaixo, como no Figma. O padrão dos outros painéis
  é o contrário (nome do painel em negrito, lugar embaixo).

## Testes

- `ucUnidadePanel.test.ts`: SQL com `DISTINCT ON`, UC padrão, código inválido
  e mapeamento das colunas. Usa um fake nomeado de `SqlQuery`, sem rede.
- `ucNome.test.ts`: nome curto e sigla sobre os nomes reais citados acima e as
  exceções de grafia.
- `ucFormat.test.ts`: área compacta, biomas e população nula, zero e parcial.
- Componentes: a aba com a APA Aldeia-Beberibe (valores do Figma), o mapa em
  "sem dado", a tabela com "Sem informação" e o card de população sem dado.

## Deixado para quem constrói

- O nome exato dos arquivos dentro dos dois diretórios.
- Como a rota local de teste monta a aba.
- O texto exato dos avisos, no tom dos outros painéis.


## Adendo (02/12/2026): o contorno da UC no card "Delimitação territorial"

**Aprovado por:** Ezequias (02/12; abordagem A, GDAL via Docker). **Tamanho:** mudança média
(pipeline de mapas + carga no servidor + card).

### Por quê

O time de dados publicou o shapefile das UCs na pasta "Mapas_painéis" do
Drive (`unidades_conservacao/shapefile/ucs_2025.*`). O card deixa de ser
"sem dado" e mostra a silhueta da UC escolhida, como no Figma.

### O que o arquivo tem (conferido em 02/12)

- 844 polígonos, campos `cd_cnuc` ("0000.26.1928"), `uc_id` e `nome_unic`.
- **Chave:** tirar os pontos e os zeros à esquerda de `cd_cnuc` dá o código do
  banco ("0000.26.1928" → "261928"). As 833 UCs do banco casam. 8 polígonos
  não estão no banco (ficam no arquivo, sem uso). 3 UCs vêm em dois registros
  (Cavernas de Martins, Sete Salões, Sagarana) e viram uma geometria só.
- **Sem `.prj`** (nem no Drive). As coordenadas estão em graus (lon −47,9 a
  −29,3; lat −20,2 a 1,0): SIRGAS 2000, como o resto do pipeline. O build
  declara `EPSG:4674` na leitura (`-s_srs`) com um `WARNING:`, e o pedido de
  um `.prj` vai ao time de dados.
- A menor UC tem 0,11 ha (~33 m de lado): a simplificação dos mapas
  municipais (0,002°, ~200 m) a apagaria.

### Abordagem escolhida: silhueta em SVG (Ezequias, 02/12)

Considerei também o `PanelMap` (MapLibre, variante "flat"), com zoom e tela
cheia de verdade. Ficou de fora: o Figma é uma silhueta chapada, sem mapa de
fundo, e o `PanelMap` é feito para camadas de municípios. Adaptá-lo seria
mexer numa peça compartilhada grande para mostrar um polígono só.

### Como

1. **Pipeline (`scripts/geodata`).** As 5 entradas da pasta entram no
   `drive_manifest.json`. O `build` ganha `build_ucs_vectors`, que lê o
   shapefile sem simplificar, com 6 casas decimais e `-s_srs EPSG:4674`.
   Agrupa por código em Python (as partes viram um `MultiPolygon`, sem
   SpatiaLite) e grava **um arquivo por UC**: `vector/ucs/<cd_cnuc>.geojson`.
   O servidor lê só o arquivo da UC escolhida, não um GeoJSON de vários MB.
   Código repetido no shapefile vira uma linha em `data-issues.json`.
   Testes em `scripts/geodata/tests`, no padrão dos atuais.
2. **Servidor.** `src/lib/geodataReader.ts` lê um arquivo do `GEODATA_DIR` com
   o `resolveGeodataFile`, que já protege o caminho. Sem a variável ou sem o
   arquivo, devolve null. `src/features/panels/ucs/ucContorno.ts` é puro e faz
   o resto:
   - projeta lon/lat (equirretangular com o cosseno da latitude média, que é
     o bastante para a escala de uma UC);
   - encaixa num `viewBox` com a proporção do contorno;
   - simplifica em relação ao tamanho da própria UC (Douglas-Peucker);
   - devolve `{ viewBox, d }`.

   `loadUcUnidadePanel(query, uc, readGeodata = readGeodataFile)` ganha um
   terceiro parâmetro com padrão, então a chamada da página não muda, e
   `UcUnidadePanelData` ganha `contorno: UcContorno | null`. Uma falha ao ler
   o contorno não derruba a aba: o card volta ao "sem dado" e o log registra
   `uc_contorno_unavailable`.
3. **Card.**
   - Com contorno: o SVG ocupa o miolo inteiro (560 / 340 px), com fundo
     cinza, a forma no verde do Figma (cores tiradas do asset do nó
     `19425:201616`), 16 px de margem e a legenda "● Área da unidade".
   - Os botões voltam: tela cheia (`ProtoMapFullscreen` com a mesma silhueta
     maior), ⓘ e ⋮ com "Baixar imagem" (`useSvgChart`).
   - Sem contorno: o aviso atual.

### Fora do escopo

- Zoom, arrastar e mapa de fundo.
- Os 8 polígonos sem UC no banco.
- Publicar os arquivos nas VMs. O `rsync` para o `/opt/datane/geodata` do
  gamma e do beta é um passo manual, que fica com o desenvolvedor depois do
  merge.

### Pré-requisitos

- GDAL (`ogr2ogr`) na máquina que roda o `build`. Não está instalado nesta.

### Riscos

- A projeção simples distorce um pouco as UCs muito alongadas no sentido
  norte-sul. Aceitável para uma silhueta.
- O arquivo mais pesado (a APA com mais vértices) só é medido depois do
  build. Se passar de ~1 MB, o caminho entregue ao navegador continua pequeno
  (o servidor simplifica), mas a leitura e a projeção pesam a cada troca de
  UC. Nesse caso, o resultado passa a usar o `unstable_cache` que o
  `queryDataDb` já usa.
