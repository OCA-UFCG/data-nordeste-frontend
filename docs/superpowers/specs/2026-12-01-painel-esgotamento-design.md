# Painel "Domicílios por tipo de esgotamento sanitário" feito à mão

**Data:** 01/12/2026 · **Tamanho:** projeto (um painel demo novo + peças
compartilhadas) · **Aprovado por:** Ezequias (01/12)

> **Atualização de 02/12/2026 (integração com o `main`):** o painel do
> destino do lixo chegou antes e trouxe o tom `infra`, o ícone `wrench` (em
> traço) e o `legend="table"` da rosca. Este painel usa os dele em vez das
> versões descritas abaixo em "Peças compartilhadas novas". A nota de 2000
> fica no card, abaixo da rosca. O furo mostra o total com uma casa decimal
> ("18,8 Mi"), como no lixo. O ranking usa `dropSelectedMunicipios` para o
> subtítulo.

## Intenção

Os painéis do Power BI estão sendo trocados, um a um, por versões feitas à mão
em `/demo/*`. Este substitui `/data-panel/saneamento` (Power BI) seguindo o
Figma "Data Nordeste 2.0 (Copy)" (file key `HKTmHR74U7k1oNSOoDveLy`, página
"Novos painéis", <https://www.figma.com/design/HKTmHR74U7k1oNSOoDveLy/?node-id=16969-50810>),
seção **Domicílios por tipo de esgotamento sanitário** (`19411:158924`):
desktop `19412:161277`, mobile `19412:161403`. Leia os nós com o MCP do Figma
(`get_design_context` / `get_screenshot`); os screenshots desses dois nós são
a referência visual.

O próximo da fila é **Domicílios por destino do lixo** (seção `19412:163070`),
que repete três dos quatro cards, inclusive a rosca. Por isso a rosca, o tom de
cor e o ícone nascem compartilhados.

## Objetivos

- Página `/demo/esgotamento-sanitario` igual ao Figma no desktop e no mobile,
  com os dados reais do banco (gamma/beta, `DATA_DB_URL`).
- Mesmos comportamentos dos outros painéis demo: filtros na URL, card esmaecido
  só onde o dado muda, erro com "Tentar de novo", esqueleto no `loading.tsx`,
  menu do card (baixar imagem, compartilhar), mapa com zoom que filtra o painel.
- Card na lista `/demo` com a capa do post do Power BI.

## Fora do escopo

- O painel do lixo (só deixamos prontas a rosca, o tom `infra` e o ícone).
- Painel genérico "domicílios por categoria" (abordagem 2, descartada).
- O texto do "Veja análise" (gerado a partir dos filtros, como
  `buildAridezAnalise`): o Figma não tem a redação. O botão entra; o texto, depois.
- Corrigir os dados de 2000 no banco (fora deste repo; ver "Dados").
- Trocar a página de produção `/data-panel/saneamento`.

## Anti-objetivos

- Número diferente do que o banco diz para "bater" com o protótipo. O
  protótipo mostra 1,8% para "Rio, lago, córrego ou mar"; o dado é 1,7%.
- Rosca de 2000 que finja ter categorias que a base não tem.

## Abordagens

1. **No formato do painel de Saúde** (escolhida, 01/12). Uma pasta de domínio
   `src/features/panels/esgotamento/` e uma de componentes
   `src/components/EsgotamentoDashboard/`, reaproveitando o `ProtoPanel`. Rosca,
   tom `infra` e ícone da chave inglesa viram compartilhados. É o padrão dos 8
   painéis existentes e dá um diff revisável. O lixo vai repetir a ligação dos
   cards, como Saúde, PIB e IDH já repetem.
2. Painel genérico guiado por configuração (esgotamento e lixo como duas
   configurações). Descartada: abstração desenhada com um exemplo só, o quarto
   card do lixo já é diferente (barra 100% empilhada por município), e seria um
   padrão novo e um diff maior.

## Dados

View `infra_esgotamento_sanitario.esgotamento_sanitario_geral` (6.214 linhas,
uma por município e ano; conferido no gamma em 01/12/2026). Pequena: sem
cuidado de desempenho além do cache de 24 h do `queryDataDb`.

- **Anos:** 2000, 2010, 2022 (só esses). Ano padrão 2022.
- **Colunas:** `cd_mun` (integer), `nm_mun` (sem a UF), `uf`, `sigla_uf`,
  marcas `ne`, `semi_21`, `caat_24`, `aas_21` ('Sim'/'Não'), `total` e as sete
  categorias, que somam exatamente `total` em todas as linhas:
  `rede_geral_ou_pluvial`, `fossa_septica_ou_fossa_filtro`,
  `fossa_rudimentar_ou_buraco`, `vala`, `rio_lago_corrego_ou_mar`,
  `outra_forma`, `nao_tinham_banheiro_e_ou_sanitario`.
- **Adaptação para os helpers territoriais** (`buildTerritorialWhere`,
  `resolveTerritorialSelection`): uma subconsulta que expõe `cd_mun` como texto,
  `nordeste`/`semiarido`/`caatinga`/`sudene` a partir de
  `ne`/`semi_21`/`caat_24`/`aas_21`, `estado_uf` = `uf` e `municipio_uf` =
  `nm_mun || ' (' || sigla_uf || ')'` (como "Fortaleza (CE)" nos outros
  painéis). Atenção: aqui é `caat_24`, não o `caat_25` da Saúde.
- **Percentuais** sempre como soma da categoria ÷ soma do total do recorte,
  nunca média de percentuais de municípios.
- **Conferência (Nordeste, gamma):** 2022 = 18.794.816 domicílios ("19 Mi"),
  rede 40,2%, séptica 19,3%, rudimentar 33,3%, vala 2,3%, rio 1,7%, outra 1,6%,
  sem banheiro 1,5%. Rede em 2000 = 25,6% e em 2010 = 34,0%. Ranking de sem
  banheiro 2022: Buriti (MA) 39,7%, Várzea Branca (PI) 36,7%… igual ao Figma.
  Essas contas viram os testes de regressão com dados de exemplo.
- **2000 (decisão de 01/12, opção A):** a base tem zero em fossa rudimentar,
  vala e rio/lago e 38,9% em "Outra forma". Não se sabe se é o Censo 2000 ou
  a ingestão (fora deste repo). O Ano 2000 fica no filtro. A rosca mostra só
  as categorias com valor > 0 e uma nota curta: "Em 2000, fossa rudimentar,
  vala e rio, lago ou mar estão somados em Outra forma." A nota só aparece
  quando o ano é 2000.

## Página

- `src/app/demo/esgotamento-sanitario/page.tsx` + `loading.tsx`, iguais aos da
  Saúde: `force-dynamic`, `robots: noindex`, `buildMetadata`, `HubTemplate`,
  consulta que falha vira painel vazio com erro e log JSON
  (`event: "esgotamento_demo_query_failed"`).
- Contentful: entrada "panels" `saneamento` (a mesma do Power BI) para texto de
  abertura, data e relacionados. Conferido em 01/12: ela é só do esgotamento
  ("O painel de Esgotamento Sanitário mostra…", macrotema "Infraestrutura e
  Saneamento"); o lixo tem a entrada própria `lixo`, então os dois cards de
  `/demo` não disputam o mesmo post. Como nos outros demos, a capa abre com o
  `abovePanelDescription` (mais longo que o texto do Figma); o texto do Figma
  é o padrão quando o Contentful não responde.
- `EXPERIMENTAL_PANELS`: `{ link: "/data-panel/saneamento", href:
  "/demo/esgotamento-sanitario" }`, depois de `estabelecimentos`.
- Capa (`ProtoCover`): macrotema "Infraestrutura e Saneamento", título
  "Domicílios por tipo de esgotamento sanitário", texto padrão "Veja quantos
  domicílios estão ligados à rede de esgoto, que outras formas de esgotamento
  são usadas e onde faltam banheiro e sanitário."
- Fonte: "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística
  (IBGE)." e o botão do catálogo (`ProtoPanelFooter`). A linha da fonte fica,
  como no Figma (decisão de 01/12). Diferente da decisão do time de 30/11
  seguida pelos painéis de alfabetização e de imunização (README); rever se
  ela valer para todos os painéis novos.
- "Saiba mais" (`ProtoSaibaMais`): título "Saiba mais sobre o esgotamento
  sanitário"; resumo do Figma: "O esgotamento sanitário é a forma como o
  domicílio afasta e destina os dejetos: rede geral ou pluvial, fossa, vala,
  corpos de água ou outra forma." O Figma não tem os parágrafos do "Ler mais":
  escrevo dois curtos (ver "Decisões minhas").
- **"Veja análise"** (decisão de 01/12: entra mesmo sem texto): o
  `ProtoVejaMais` de sempre, botão flutuante no tom `infra`, com
  `analysis={null}` e `state` = estado dos números de destaque. Hoje, sem
  análise, o cartão diz "Não há texto disponível para a combinação de filtros
  selecionada.", o que sugere que outro filtro teria texto. Por isso o
  `ProtoVejaMais` (e o `AnalysisText`) ganha um `emptyText` opcional; aqui:
  "A análise deste painel ainda está em preparação." O padrão continua o
  texto atual, então os outros painéis não mudam. Quando a redação existir,
  basta um `buildEsgotamentoAnalise` e trocar o `null`.

## Peças compartilhadas novas

- **Tom `infra`** em `PROTO_TONES` (do Figma): `accent` `#0625AC`,
  `accentStrong` `#001A72`, `accentSoft` `#E5EEFF`, `accentLine` `#CEE0FF`.
- **Ícone `wrench`** em `ProtoIcon`, a partir do SVG "Tools wrench" do Figma
  (path preenchido em caixa 28×28; os ícones atuais são traço em 24×24, então o
  ícone precisa renderizar com `fill` e o viewBox dele).
- **`ProtoDonutChart`**: o `main` ganhou uma rosca (`ProtoDonutChart` +
  `donutChart.ts`, painel de População quilombola) enquanto este design era
  escrito. Em vez de outra rosca, ela ganha `legend="table"` (traço sem
  número, tabela nome × % com uma casa ao lado da rosca no card largo e abaixo
  no celular, balão também na linha da tabela) e `note`; o padrão
  (`legend="below"`) continua igual para a População quilombola. A imagem
  baixada leva anel e tabela. Categoria com zero sai em `esgotamentoSlices`,
  não na geometria compartilhada.
- **Mapa:** o card usa o `ProtoValuesMapCard`, que também chegou no `main`.

## Cards (ordem e conteúdo do Figma)

Dependências de filtro (para esmaecer só o card que muda), no molde de
`saudeCardState.ts`:

| Card | Área | Estado | Município | Ano |
|---|---|---|---|---|
| Números de destaque | ✓ | ✓ | ✓ | ✓ |
| Série por ano | ✓ | ✓ | ✓ | — |
| Tipo de esgotamento (rosca) | ✓ | ✓ | ✓ | ✓ |
| Mapa | ✓ | — | — | ✓ |
| Ranking sem banheiro | ✓ | ✓ | — | ✓ |

1. **Números de destaque** (`ProtoStatCards`, `variant="pair"`, carrossel no
   celular): "Domicílios conectados à rede geral de esgoto ou à rede pluvial"
   (% rede) e "Domicílios sem banheiro e/ou sanitário" (% sem banheiro),
   ícone `wrench`, legenda `describeTerritorialSelection`. Só o % e a
   legenda ("Nordeste · 2022"): no Figma não há variação nem contagem.
2. **"Dinâmica temporal dos domicílios conectados à rede geral ou pluvial"**
   (`ProtoColumnChart`): uma coluna por ano (2000, 2010, 2022), % rede, rótulo
   acima ("25,6%"), eixo em % (0, 25, 50%), cor `#769FFF`. Subtítulo
   "{lugar} · 2000, 2010 e 2022".
3. **"Tipo de esgotamento sanitário"** (`ProtoDonutChart`): as sete
   categorias, cores do Figma: rede `#769FFF`, séptica `#A7C5FF`, rudimentar
   `#FABD77`, vala `#F5791A`, rio `#BE4610`, outra `#7E797B`, sem banheiro
   `#9E161F`. Subtítulo "{lugar} · {ano}". Nota de 2000 (ver "Dados").
4. **"Percentual de domicílios conectados à rede geral ou pluvial"** (mapa,
   `ProtoValuesMapCard` com `indicator="valores"`, como na População
   quilombola): valor por município = % rede; `stateValues` = % rede de
   cada UF só com os municípios da área (hover por estado; percentual não se
   soma). Classes (semântica QGIS: a 1ª fechada nos dois lados):
   `0%` [0, 0] `#EAF1FF`; `0 a 25%` `#A7C5FF`; `25 a 50%` `#769FFF`;
   `50 a 75%` `#3F6EFF`; `Mais de 75%` `#0625AC` (até 100). Subtítulo
   "Municípios · {área} · {ano}". A frase "Mapa de exemplo…" do Figma é nota de
   protótipo e não entra.
5. **"Percentual de domicílios sem banheiro e/ou sanitário"**
   (`ProtoHBarChart`): os 13 municípios com maior % sem banheiro na área (e nos
   estados escolhidos, se houver), do maior para o menor, rótulo
   "Nome (UF)", valor em % sem casa decimal ("40%"), cor `#9E161F`.
   Subtítulo "Municípios · {lugar} · {ano}".

Layout (como `SaudeGrids`): linha dos dois números; linha série + rosca lado a
lado; linha mapa + ranking lado a lado; uma coluna abaixo de 1000 px. Sem dado
no recorte e ano: aviso com atalho para o padrão e o mapa sozinho, como na
Saúde (`SaudeEmptyLayout`).

## Testes

- `esgotamentoPanel.test.ts`: SQL e montagem com um `SqlQuery` falso (classe
  nomeada, como em `saudePanel.test.ts`), incluindo os percentuais do
  Nordeste 2022 acima e o 2000 com categorias zeradas.
- `ProtoCharts.test.tsx`: a legenda em tabela, o balão na linha, a nota, o
  lado conforme a largura e o padrão da População quilombola intacto.
- `esgotamentoCardState.test.ts` e `esgotamentoClasses.test.ts` (0% e 100%
  caem na classe certa).
- `EsgotamentoDashboard.test.tsx` no molde de `SaudeDashboard.test.tsx`
  (renderiza os cards, erro com "Tentar de novo", aviso de sem dados, nota de
  2000, botão "Veja análise" abrindo com o texto de "em preparação").
- `ProtoVejaMais.test.tsx`: `emptyText` aparece quando não há análise; sem
  ele, continua o texto atual.
- `panels.test.ts` com a entrada nova.
- Validação: `npm run lint`, `npm test`, `npm run build`; conferência visual
  em `npm run dev` contra os screenshots do Figma (desktop 1440 e mobile 393).

## Documentação

`docs/README.md`: o painel na lista de demos e a nota sobre 2000 (dado fora do
repo).

## Decisões minhas (para revisar)

- Ranking com **13** municípios, como no Figma, ignorando o filtro de
  Município (com município escolhido, o ranking continua o da área/estado).
- Os textos dos ⓘ de cada card (o Figma não tem) e os dois parágrafos do "Ler
  mais", escritos por mim a partir das definições do IBGE.
- Rosca com a ordem fixa da legenda do Figma, não do maior para o menor.
- Rota `/demo/esgotamento-sanitario`.
- O `emptyText` novo no `ProtoVejaMais` e a frase "A análise deste painel
  ainda está em preparação."
