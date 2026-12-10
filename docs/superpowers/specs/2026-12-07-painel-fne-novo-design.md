# Painel FNE no modelo novo

**Data:** 07/12/2026 · **Tamanho:** projeto (refaz a tela de um painel demo que
já existe; a camada de dados fica) · **Responsável:** André

## Intenção

Os painéis do Power BI e do ArcGIS estão sendo trocados por versões feitas à mão
em `/demo/*`, no modelo do `ProtoPanel`. O FNE (`/demo/fne`) foi um dos
primeiros (#367, #383, #384, de 03–04/11) e ficou no modelo antigo:
`PanelPage`, `ChartCard`, ECharts e o mapa `LayeredMap`. Esta entrega refaz a
tela no modelo novo, seguindo o Figma.

**Referência visual:** export do Figma "FNE" (PDF com 4 telas: Quantidade e
Valor, no computador e no celular), entregue pelo André em 07/12/2026. Página
"Novos painéis" do Figma "Data Nordeste 2.0 (Copy)" (file key
`HKTmHR74U7k1oNSOoDveLy`). Sem o nó da seção, as medidas vêm do PDF e dos
painéis irmãos.

**Mapas:** o time de dados entregou dois qgz na pasta `fne` do Drive
(`23QntContrat.qgz`, atributo `qc<ano>`; `23ValorContrat.qgz`, `vc<ano>`). Os
cortes são os mesmos do `FNE_MAP_BUCKETS`. A cor da 1ª faixa no qgz era amarela
(`#E5B636`) e foi trocada para o verde do Figma (`#00BD47`) em 07/12; o qgz
corrigido foi para o Drive.

## Objetivos

- `/demo/fne` igual ao Figma no computador e no celular, nas duas abas, com os
  dados reais do banco (gamma, `DATA_DB_URL`).
- Os comportamentos dos outros painéis demo: filtros na URL, card esmaecido só
  onde o dado muda, erro com "Tentar de novo", esqueleto no `loading.tsx`, menu
  do card (baixar imagem, compartilhar), folha de filtros no celular, mapa com
  zoom e clique que filtram o painel.
- Mapa no `PanelMap` (indicador `valores`), o que resolve os dois erros do mapa
  antigo achados em 28/11: a seleção de municípios não isolava no mapa e o
  hover mostrava o código IBGE (handoff `HANDOFF-PAINEL-FNE-MAPA.md`, no
  Documentacao-OCA).
- Card do FNE na lista `/demo` (`src/features/experimental/panels.ts`), que hoje
  não tem o FNE.
- Apagar o `LayeredMap` e o `layeredMap.ts`: o FNE é o único usuário.

## Fora do escopo

- O "Veja análise": o Figma do FNE não tem o botão.
- Trocar a página de produção `/data-panel/fundo_financiamento` (ArcGIS).
- Levar o schema `instrsudene_fne` ao beta e à prod. O painel continua só com
  dado no gamma (ver "Ambientes").
- Mudar consultas, a não ser o que o Figma pedir de novo (nada, até aqui).

## Anti-objetivos

- Número diferente do banco para bater com o Figma. Os números do Figma são de
  exemplo (os subtítulos dizem "dados de exemplo" e "categorias de exemplo").
- Um componente de mapa próprio do FNE. O mapa é o `ProtoValuesMapCard`, como
  no CAGED, na Exportação e em mais 8 painéis.

## O que fica e o que muda

**Fica (camada de dados, `src/features/panels/fne/`):** `fnePanel.ts`,
`fneBreakdowns.ts`, `fneFilters.ts`, `fneSelection.ts`, `fneSql.ts`,
`fneContent.ts` e os testes deles. Já carregam as duas métricas de uma vez, então
trocar de aba não consulta o banco.

**Muda (tela):** `src/components/FneDashboard/` é refeito no formato dos painéis
novos (pasta de componentes + `fneTexts.ts` + `fneTheme.ts`), como a Exportação.
Saem `FneMap.tsx`, `fneMap.ts` (destaque do mapa antigo), `LayeredMap.tsx`,
`layeredMap.ts` e o teste dele.

## Abordagens

### Abas Quantidade × Valor

1. **Como a Exportação** (escolhida): `ProtoViewBar` acima da barra de filtros;
   a troca de aba é estado local e só atualiza `?visao=` com `replaceState`. O
   `loadFnePanel` já entrega as duas métricas, então não há consulta nova.
2. Como as Unidades de Conservação (troca de aba = navegação). Descartada: cada
   troca esperaria o servidor sem precisar.

### Mapa

1. **Indicador `valores` do `PanelMap`, dentro do `ProtoValuesMapCard`**
   (escolhida). O painel passa `values` (município → quantidade ou valor) e
   `classes` (`QgisClass[]` em `src/features/panels/fne/fneMapClasses.ts`,
   uma lista por aba). Padrão do `CagedMapaCard` + `cagedMapClasses.ts`.
   Variante `flat` (oceano, estados vizinhos em cinza, sem ladrilhos), como o
   Figma desenha.
2. Shapefile e qgz do FNE no `scripts/geodata`, como PIB/IDH. Descartada: o
   shapefile seria uma cópia do banco que fica velha, e os painéis novos não
   seguem mais esse caminho.

**Classes (do qgz e do Figma):**

| Faixa | Quantidade | Valor | Cor |
|---|---|---|---|
| 1 | 1 a 300 | Até R$ 5 mi | `#00BD47` |
| 2 | 301 a 600 | R$ 5 a 50 mi | `#018F39` |
| 3 | 601 a 900 | R$ 50 a 200 mi | `#E482A9` |
| 4 | 901 a 1.500 | R$ 200 a 350 mi | `#8D2744` |
| 5 | Mais de 1.500 | Acima de R$ 350 mi | `#47101F` |

O Figma mostra a legenda da maior faixa para a menor e não tem "Sem
contratações". No gamma (conferido em 07/12/2026), `fne_indicadores` tem uma
linha para cada um dos 2.074 municípios da área em todos os anos, e os
municípios com zero contratações são: 81 em 2021, 13 em 2022, 12 em 2023 e
nenhum em 2024 e 2025. No qgz a 1ª faixa começa em 0, então esses municípios
cairiam em "1 a 300" (ver decisão 4).

**Hover por estado:** soma dos municípios (quantidade e valor somam), como o
`somaPorUf` do CAGED.

### Filtros

Barra no `ProtoFilterBar` com marca "FNE": Ano, Semiárido, Bioma, Estado e
Município, nesta ordem, mais "Limpar filtros" (como o Figma). Ano, Semiárido e
Bioma são `ProtoSelectField`; Estado e Município são `MultiSelectCombobox`, como
na Exportação. O FNE não tem filtro de área (Nordeste/Semiárido/Caatinga/Sudene):
o recorte é sempre a área da Sudene, que inclui MG e ES.

## Cards (ordem do Figma, computador)

| # | Card | Componente | Dado (já existe) |
|---|---|---|---|
| 1 | Total de contratações (Quantidade) / Total de contratações (R$) (Valor) | `ProtoStatCards` | `totais.quantidade` / `totais.valor` |
| 2 | Top 20 municípios destaque em contratações (tabela: Município, Total; "Destaque para": Setor, Finalidade, Programa, Quant./Valor) | card novo, a partir do `RuaRankingCard` | `destaques[visao]` |
| 3 | Contratações por município / Valor das contratações por município | `ProtoValuesMapCard` | `mapa` |
| 4 | Acumulado de contratações por tipo de setor | `ProtoColumnChart` | `setores` |
| 5 | Percentual de contratações por porte empresarial | `ProtoPieChart`, novo (decisão 1) | `portes` |
| 6 | Contratações por estado (largura inteira) | `ProtoColumnChart` | `estados` |
| 7 | Contratações por inserção no semiárido | `ProtoHBarChart` | `semiarido` |
| 8 | Contratações por porte populacional | `ProtoHBarChart` | `portesPopulacionais` |
| 9 | Contratações por tipologia PNDR | `ProtoHBarChart` | `tipologias` |
| 10 | Contratações por RIDE | `ProtoHBarChart` | `rides` |

Depois dos cards: "Fonte dos dados: Banco do Nordeste (BNB).", botão "Acessar o
catálogo de dados", "Saiba mais sobre o FNE" (`ProtoSaibaMais`, textos do
Contentful que o `fneContent.ts` já lê) e "Conteúdos relacionados".

Na aba Valor, os títulos trocam "Contratações" por "Valor das contratações" e
os números ficam em reais (`R$ 50.199.931.548,40` no total; compacto, `R$ 389,5
mi`, nos gráficos).

**Grade (computador):** linha 1 com Total + Top 20 empilhados à esquerda e o
mapa à direita; linha 2 com setor e porte; linha 3 com estado; linhas 4 e 5 com
os quatro cards de barras, dois a dois. **Celular:** uma coluna, na mesma ordem,
com o mapa logo depois do Top 20.

**Some do painel atual:** os cards de ticket médio e de municípios atendidos
(o Figma só tem o Total; decisão 2).

## Ambientes

Como hoje: o schema `instrsudene_fne` só existe no gamma. No beta e na prod a
página abre e os cards mostram o erro com "Tentar de novo". Nada no código
esconde o painel por ambiente (mesma regra do CAGED).

## Decisões (07/12/2026, André)

1. **Porte empresarial em pizza**, como o Figma: componente novo no
   `ProtoPanel` (`ProtoPieChart`), com a mesma legenda em lista da rosca.
2. **Ticket médio e municípios atendidos saem.** O Figma é a fonte oficial.
   Os números continuam no `FneTotals`, sem card.
3. **Todos os filtros com uma escolha só** (Ano, Semiárido, Bioma, Estado e
   Município), como o painel antigo do ArcGIS em que o Figma se baseou. O
   recorte desce em cascata:
   - **Semiárido e Bioma são a "macroárea":** escolher "Semiárido" (ou um
     bioma) isola esses municípios no mapa (o resto fica cinza, como fora da
     área nos outros painéis), e todos os cards passam a somar só eles.
   - **Estado** isola o estado dentro da macroárea; as opções de Estado são só
     os que têm município no recorte (o `resolveFneSelection` já faz isso).
   - **Município** mostra o dado daquele município; as opções são só as do
     recorte. Hoje `muns` aceita vários: passa a aceitar um (`parseFneFilters`
     fica com o primeiro código da URL; o combobox vira `single`).
   - **Clique no mapa:** no estado, isola o estado; no município, escolhe o
     município (mesmo caminho do filtro, como o `usePanelMapFilters` dos irmãos).
   - **A conferir no passo 2:** como o `PanelMap` pinta de cinza o que está
     fora de Semiárido/Bioma. O recorte dele (`MapRecorte`) só conhece `uf` e
     `mun`; uma saída é mandar `values` só dos municípios do recorte (os outros
     ficam "sem dado"), outra é passar a lista de municípios do recorte.
4. **Faixa "Sem contratações"** em branco (`#FFFFFF`) antes das cinco, sempre na
   legenda: em 2021–2023 há municípios com zero, e eles não podem aparecer como
   "1 a 300".

## Testes e conferência

- Testes por card no formato dos irmãos (`ExportacaoDashboard.test.tsx`,
  `EsgotamentoCards.test.tsx`); teste das classes do mapa (cortes e cores
  iguais à tabela acima).
- Os testes de `src/features/panels/fne/` continuam passando sem mudança.
- Conferência na tela contra o gamma (túnel na 5434, `DEMOS_HABILITADAS=1`,
  `GEODATA_DIR` com a malha do gamma), no computador e no celular, nas duas
  abas: total de 2025 igual ao de hoje, mapa isolando 2 municípios
  selecionados (o risco do `resolveRecorte` com municípios distantes, anotado
  no handoff de 28/11), hover com "Nome (UF)".
- `npm run lint`, `npm test` e `npm run build`.

## Passos

1. Esta spec.
2. Mapa: `fneMapClasses.ts` + card do mapa no `ProtoValuesMapCard`.
3. Casca: página, `ProtoViewBar`, barra de filtros, `loading.tsx`.
4. Cards 1, 2 e 4 a 10, rodapé e card na lista `/demo`.
5. Conferência na tela; apagar `LayeredMap`, `layeredMap.ts` e o
   `FneDashboard` antigo; PR.
