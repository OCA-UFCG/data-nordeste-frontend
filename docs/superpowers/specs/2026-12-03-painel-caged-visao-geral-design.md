# Painel "CAGED" feito à mão — Visão Geral

**Data:** 03/12/2026 · **Tamanho:** projeto (um painel demo novo, uma
extração compartilhada de mês e valores negativos em dois gráficos do
`ProtoPanel`) · **Aprovado por:** Ezequias (03/12)

## Intenção

Os painéis do Power BI estão sendo trocados, um a um, por versões feitas à mão
em `/demo/*`. Este substitui `/data-panel/caged` (Power BI), seguindo o
protótipo navegável (`Painéis · Protótipo navegável · Data Nordeste.html`,
blocos `renderCg`/`cgContent`/`CG_*`), que é a referência de layout, textos e
comportamento. Logos e capas (thumbs) ficam como estão.

O painel tem três abas: **Visão Geral**, **Setor** e **Demografia**. Esta
entrega cobre a casca do painel com as três abas e o conteúdo **só da Visão
Geral** (decisão de 03/12). Setor e Demografia aparecem na barra, mas mostram
um aviso "em preparação" até a próxima entrega.

## Objetivos

- Página `/demo/caged` com os dados reais do banco (`DATA_DB_URL`, gamma).
- Os números do protótipo batem com a página em Nordeste · agosto de 2026
  (são os do Power BI; ver "Conferência").
- Os comportamentos dos outros painéis demo: filtros na URL, card esmaecido só
  onde o dado muda, erro com "Tentar de novo", esqueleto no `loading.tsx`,
  menu do card (baixar imagem, compartilhar), folha de filtros e carrossel dos
  números no celular.
- Card na lista `/demo` (`src/features/experimental/panels.ts`) com a capa do
  post do Power BI.

## Ambientes (decisão de 03/12)

As views só existem no gamma, e por enquanto o painel só vai existir lá. O PR
pode ser mergeado assim: no beta e na prod a página e o card da lista `/demo`
aparecem, mas os cards mostram o erro com "Tentar de novo" até as views serem
criadas nesses bancos. Nada no código esconde o painel por ambiente.

## Fora do escopo

- O conteúdo das abas Setor (saldo por setor com detalhamento por seção,
  admissões × desligamentos por setor, ranking de ocupações) e Demografia
  (mapa por município, escolaridade, faixa etária, raça/cor, saldo por sexo).
  Elas ganham o próprio design depois.
- O texto do "Veja análise": fica "em preparação", como nas Unidades de
  Conservação (decisão de 02/12 naquele painel).
- Trocar a página de produção `/data-panel/caged`.
- Criar ou mudar matviews: já existem no gamma (ver "Dados").

## Anti-objetivos

- Ler os microdados (`tb_caged_catalogo`, `mvw_caged_<ano>`): passam dos 15 s
  do `statement_timeout`. O painel só lê as views agregadas.
- Mudar o desenho dos painéis que já usam `ProtoHBarChart` e
  `ProtoColumnChart` só com valores positivos.
- Mudar o comportamento da Exportação ao extrair a lógica de mês.

## Abordagens

### Como as abas buscam os dados (decisão de 03/12)

1. **Como a Exportação** (escolhida): a página consulta o banco uma vez por
   filtro e entrega os dados de todas as abas. A troca de aba é estado local e
   só atualiza `?visao=` com `replaceState`. Nesta entrega a carga tem só as
   consultas da Visão Geral; Setor e Demografia acrescentam as delas.
   Escolhida porque o CAGED é irmão da Exportação (mesmo tema, filtro de Mês,
   abas acima da barra, mapa por município) e as consultas custam 40–110 ms
   cada, o que não justifica uma ida ao servidor por troca de aba.
2. Como as Unidades de Conservação: o servidor carrega só a aba aberta e a
   troca de aba é uma navegação. Descartada: cada troca de aba esperaria o
   servidor sem necessidade.

### Abas Setor e Demografia nesta entrega (decisão de 03/12)

1. **Barra com as três abas; Setor e Demografia com aviso "em preparação"**
   (escolhida). A URL (`?visao=geral|setor|demografia`) e a barra ficam
   prontas; a próxima entrega só pluga o conteúdo. Mesmo caminho das UCs.
2. Só a Visão Geral, sem barra. Descartada: a página mudaria de cara depois.

### Lógica de mês compartilhada (chamada minha)

A Exportação já tem tudo o que o CAGED precisa de mês, mas dentro de
`src/features/panels/exportacao/`. Copiar seria duplicar.

1. **Extrair para `src/features/panels/periodoMensal.ts`** (escolhida), num
   commit de refatoração antes do painel: `MESES`, `mesLabel`,
   `describeMesAno`, `mesesDoAno`, a escolha do último mês com dado (`pickMes`),
   `periodosDe` e o tipo de períodos (hoje `ExportacaoPeriodos`, vira
   `PeriodosMensais`). A Exportação passa a importar de lá; os testes dela
   (movidos junto com as funções) provam que nada mudou. Também o `MesField`
   do `ExportacaoFilterBar` pode subir para `src/components/ProtoPanel/` se
   ficar idêntico no CAGED.
2. Copiar para `features/panels/caged/`. Descartada pela regra de não duplicar.

### Valores negativos nos gráficos (chamada minha)

O saldo é negativo com frequência: em 9 dos 20 meses da base pelo menos uma
UF do Nordeste fecha negativa, e em dezembro de 2025 as nove fecham. O
`ProtoHBarChart` (`hbarChart.ts`) e o `ProtoColumnChart` (`columnChart.ts`)
hoje partem do zero para cima (`buildZeroAxis`).

1. **Ensinar os dois a desenhar negativos** (escolhida): linha do zero, barra
   negativa para a esquerda/para baixo, na cor `#A3400F` (positiva `#F79339`
   nas barras horizontais, `#F5791A` nas colunas, como no protótipo `cgCor`).
   Sem nenhum valor negativo, a geometria fica idêntica à de hoje (teste
   prova). A aba Demografia vai precisar das mesmas barras divergentes (faixa
   etária, raça/cor), então o trabalho é reaproveitado.
2. Gráficos próprios do CAGED. Descartada: duplicaria o eixo, o tooltip, o
   cartaz e o menu do card.

## Dados

Views no schema `eco_caged` do gamma, criadas pelo time a partir da proposta
"Matviews agregadas do CAGED" (conferido em 03/12/2026: existem, populadas,
com índice único começando por `(ano, co_mes)`).

- **Grão:** `vw_caged_setor` tem uma linha por ano × mês × município × seção
  CNAE, com `admissoes`, `desligamentos` e `saldo` (bigint). A Visão Geral só
  precisa dela. `vw_caged_perfil` e `vw_caged_ocupacao` ficam para as outras
  abas.
- **Colunas territoriais:** `ne`, `semi_21`, `caat_25`, `ass_21` ('Sim'/'Não')
  e `sigla_uf`; `cd_mun` é inteiro. O `buildTerritorialWhere` espera
  `nordeste`/`semiarido`/`caatinga`/`sudene` e compara `cd_mun` com texto,
  então as consultas leem de uma subconsulta com alias, como o painel de
  Saúde: `ne AS nordeste, semi_21 AS semiarido, caat_25 AS caatinga,
ass_21 AS sudene, cd_mun::text AS cd_mun`. IMPORTANT: é `ass_21` (com dois
  "s"), não o `aas_21` de outras views.
- **Município:** `cd_mun` é o código IBGE de 7 dígitos (2100055 a 3205176,
  conferido em 03/12), o mesmo que os outros painéis põem em `?mun=`.
  `nm_mun` vem com acento ("Ribeirão do Largo").
- **Opções de Estado e Município:** o `resolveTerritorialSelection` precisa de
  `estado_uf` e `municipio_uf`, que as views não têm. A subconsulta junta
  `eco_comercio_exterior.estados` (`sg_uf_mun` → `no_uf AS estado_uf`, como a
  Exportação) e monta `nm_mun || ' (' || sigla_uf || ')' AS municipio_uf`, no
  formato da Exportação. As opções são os municípios com movimentação no ano
  (`DISTINCT` na `vw_caged_setor`: 182 ms para 2026 no Nordeste). Os rankings
  mostram o nome do estado ("Pernambuco"), como o protótipo; a Conferência
  abaixo usa as siglas só por brevidade. A view traz 11 UFs (a área da Sudene
  inclui MG e ES).
- **Períodos:** 2025-01 a 2026-08. Os meses com dado vêm do banco
  (`SELECT DISTINCT ano, co_mes FROM eco_caged.vw_caged_setor`), no mesmo
  formato da Exportação. Fallback quando o banco falha: 2025 com os doze meses
  e 2026 de janeiro a agosto.
- **Tempo:** as consultas da Visão Geral levam 40–110 ms no gamma (medido em
  03/12); a view inteira de um ano cabe em ~110 mil linhas.

### Consultas da Visão Geral

Todas filtram pelo recorte territorial (`buildTerritorialWhere`).

| Consulta                                                                        | Recorte de tempo                                   | Usa                       |
| ------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------- |
| Série mensal: `SUM(admissoes)`, `SUM(desligamentos)`, `SUM(saldo)` por `co_mes` | ano filtrado, todos os meses com dado              | linhas, colunas e números |
| Saldo de dezembro do ano anterior                                               | `ano - 1`, `co_mes = 12`                           | variação de janeiro       |
| Saldo por UF                                                                    | ano e mês filtrados, **sem** o filtro de município | os dois rankings          |

Os cinco números saem da série mensal, sem consulta própria.

## Filtros

Ano, Mês, Área, Estado e Município (a barra territorial de sempre mais o
campo Mês da Exportação), na barra abaixo das abas.

- **Padrão:** Nordeste, o ano mais recente e o último mês com dado dele
  (hoje agosto de 2026), aba Visão Geral.
- **URL:** só o que difere do padrão; `mes` sai quando é o padrão do ano
  padrão; `visao` sai quando é `geral`. Mesma regra de `buildExportacaoSearch`.
- "Limpar filtros" mantém a aba.

## Visão Geral

Subtítulo dos cards de mês: `<lugar> · <mês> de <ano>` (ex.: "Nordeste ·
agosto de 2026"). Subtítulo dos cards do ano: `<lugar> · janeiro a <último
mês com dado> de <ano>`.

1. **Cinco números** (carrossel no celular), subtítulo do mês:
   - Total de admissões no período.
   - Total de desligamentos no período.
   - Saldo líquido de empregos.
   - Participação do saldo no acumulado do ano: saldo do mês ÷ soma dos
     saldos de janeiro até o mês. Ago/2026 NE: 59.356 ÷ 211.915 = 28,01%.
   - Variação mensal do saldo em relação ao mês anterior: (saldo do mês −
     saldo do mês anterior) ÷ |saldo do mês anterior|. Ago/2026 NE: (59.356 −
     19.080) ÷ 19.080 = 211,09%. Janeiro compara com dezembro do ano anterior.
2. **Ranking dos estados por saldo absoluto de emprego** (barras horizontais
   `#F79339`, negativas `#A3400F`), subtítulo do mês.
3. **Ranking dos estados por saldo percentual de emprego**: saldo da UF ÷
   saldo da **área inteira** (o filtro de Estado não muda o divisor), em %,
   subtítulo do mês + " · % do saldo do Nordeste" (ou da área filtrada). A cor
   de cada barra segue o sinal do saldo da UF. Os dois rankings ficam lado a
   lado no desktop.
4. **Evolução mensal das admissões e desligamentos** (`ProtoLineChart`, duas
   séries: admissões `#758F21`, desligamentos `#BE4610`), subtítulo do ano.
5. **Evolução mensal do saldo de empregos** (`ProtoColumnChart`, `#F5791A`,
   negativas `#A3400F`), subtítulo do ano.

Textos de título e "i" de cada card: os do protótipo (`renderCg`).

### Casos de borda

- **Divisor zero ou negativo (decisão de 03/12):** uma porcentagem sobre um
  total negativo inverte o sinal (em dezembro de 2025 as nove UFs fecham
  negativas, e uma UF que perdeu vagas apareceria com % positiva). Então:
  - ranking percentual: quando o saldo da área no mês é ≤ 0, o card mostra um
    aviso no lugar das barras ("o saldo do Nordeste em dezembro de 2025 foi
    negativo; a participação percentual não se aplica");
  - participação no acumulado do ano: "—" quando o acumulado é ≤ 0;
  - variação mensal: "—" quando o mês anterior é 0 ou não existe (janeiro de
    2025). Com mês anterior negativo, o divisor é o valor absoluto.
    Vira teste de regressão com os números de dezembro de 2025.
- **Recorte sem movimentação** (município pequeno num mês parado): o aviso
  com atalho para o padrão no lugar dos cards, como o `EmptyNotice` da
  Exportação.
- **Município filtrado:** números e séries recortam pelo município; os
  rankings mostram as UFs do recorte de área e estado, ignorando o município
  (como o `geralEstados` da Exportação).

### Estado de cada card

Dependências (no formato de `EXPORTACAO_CARD_DEPENDENCIES`):

- números: ano, mês, área, UF, município;
- rankings: ano, mês, área, UF;
- séries mensais: ano, área, UF, município (trocar só o mês não as esmaece).

## Estrutura

No molde da Exportação.

- `src/app/demo/caged/page.tsx` e `loading.tsx`: capa (`ProtoCover`,
  `tone="pib"`), o dashboard, "Saiba mais" e relacionados
  (`loadDemoPanelContent("caged")`). Metadata `noindex` como as outras demos.
- `src/features/panels/caged/`: filtros (`cagedFilters`), períodos
  (`cagedPeriodos`), SQL e linhas (`cagedRows`), carga (`cagedPanel`),
  números (participação e variação, funções puras), estado dos cards
  (`cagedCardState`). Cada um com teste.
- `src/components/CagedDashboard/`: `CagedDashboard`, `useCagedDashboard`,
  `CagedFilterBar`, `CagedViews` (Visão Geral + o aviso das outras duas),
  `cagedTexts`, `cagedTheme`.
- Ícones dos cinco números: os do protótipo (`cgbag`, `cgdoc`, `cgbal`,
  `cgbox`, `cgcal`), acrescentados ao `ProtoIcon`, se nenhum existente servir.

Textos da página (do protótipo, `cgContent`):

- Título: "Cadastro Geral de Empregados e Desempregados (CAGED)".
- Lead: "Acompanhe a geração de empregos formais no Nordeste, os setores que
  mais contratam e o perfil de quem ocupa as vagas."
- "Saiba mais sobre o CAGED", com o resumo e os dois parágrafos do protótipo.
- Fonte da imagem baixada: "Fonte: Ministério do Trabalho e Emprego (MTE) ·
  Data Nordeste". **Sem** a linha "Fonte dos dados" acima do catálogo (chamada
  minha): o protótipo a mostra, mas o time a tirou de alfabetização,
  imunização e mortalidade infantil (decisão de 30/11) e a Exportação a deixa
  de fora de propósito (`exportacaoTexts.ts`). A fonte segue no cartaz da
  imagem baixada e no "Saiba mais". Se o time fechar a questão ao contrário, é
  uma linha.

## Conferência

Em Nordeste · agosto de 2026 a página tem de mostrar: 352.116 admissões,
292.760 desligamentos, saldo 59.356, participação 28,01%, variação 211,09%;
UFs PE 13.428, BA 11.647, CE 9.295, PB 8.852, RN 4.890, AL 3.791, MA 3.188,
SE 2.382, PI 1.883; saldo mensal 11.013, 14.702, 27.676, 19.489, 25.989,
34.610, 19.080, 59.356. Dezembro de 2025 serve para ver os negativos.

## Documentação

- Seção do painel no `docs/README.md` (rota, fonte, views, a armadilha do
  `ass_21`, a dependência das matviews: só no gamma por enquanto, com erro
  esperado no beta e na prod).

## Fica para quem constrói

- Nomes internos, divisão em arquivos dentro do limite de 500 linhas e de
  20 linhas por função.
- O texto exato do aviso das abas em preparação.
- Se o `MesField` sobe para o `ProtoPanel` ou fica duplicado por enquanto
  (sobe se ficar idêntico).
