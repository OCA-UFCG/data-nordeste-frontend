# Painel de esgotamento sanitário — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** página `/demo/esgotamento-sanitario`, feita à mão a partir do Figma, no lugar do Power BI `/data-panel/saneamento`.

**Architecture:** mesmo formato do painel de Saúde: domínio puro em `src/features/panels/esgotamento/` (SQL + montagem, testado com um `SqlQuery` falso) e componentes em `src/components/EsgotamentoDashboard/` sobre o `ProtoPanel`. A rosca (`donutArcs` + `ProtoDonutChart`), o tom `infra` e o ícone `wrench` entram como peças compartilhadas, porque o painel do lixo vai usá-los.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind v4, SVG à mão (como os outros gráficos do `ProtoPanel`), `PanelMap` (MapLibre), Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-01-painel-esgotamento-design.md`. Leia antes de cada tarefa; as cores, os textos e os números de conferência vêm de lá.

## Global Constraints

- Branch `feat/painel-esgotamento` a partir de `main` (CONTRIBUTING.md). **Nada de commit** até o desenvolvedor pedir (CLAUDE.md); cada tarefa termina com testes verdes e uma mensagem de commit sugerida (`feat|test|docs(...)`, ver `commitlint.config.mjs`), sem `Co-Authored-By`.
- View: `infra_esgotamento_sanitario.esgotamento_sanitario_geral`; área usa `caat_24` (não `caat_25`).
- Anos: `{ first: 2000, last: 2022, available: [2022, 2010, 2000] }`, padrão 2022.
- Percentual = soma da categoria ÷ soma do `total` do recorte × 100; nunca média de percentuais.
- Cores literais (o SVG baixado não lê variáveis CSS): rede `#769FFF`, séptica `#A7C5FF`, rudimentar `#FABD77`, vala `#F5791A`, rio `#BE4610`, outra `#7E797B`, sem banheiro `#9E161F`; colunas `#769FFF`; ranking `#9E161F`.
- Tom `infra`: accent `#0625AC`, accentStrong `#001A72`, accentSoft `#E5EEFF`, accentLine `#CEE0FF`.
- Textos visíveis exatamente como no spec (títulos dos cards, fonte, "Saiba mais", nota de 2000, "A análise deste painel ainda está em preparação.").
- Funções de 4–20 linhas, arquivos < 500 linhas, `@/` nos imports, sem `any`, comentários WHY com os prefixos do CLAUDE.md, erros com o valor e o formato esperado, logs JSON com `event`.
- Testes nunca tocam rede nem banco.

## Review Focus

1. **Recorte sem domicílio (total 0) ou município sem linha:** percentual não pode virar `NaN`/`Infinity` nem quebrar o card → `sharePct(x, 0) === 0`, `resumo === null` e o aviso de sem dados. Teste na Task 4.
2. **Ano 2000 com categorias zeradas:** rosca sem fatias/linhas de 0% e com a nota; 2010/2022 sem a nota. Testes nas Tasks 2, 3 e 7.
3. **Estado ou município escolhido:** mapa ignora Estado/Município (todos os municípios da área); ranking ignora Município mas segue Estado; os outros seguem tudo. Testes de SQL (parâmetros) na Task 4 e de dependências na Task 5.
4. **Valores na borda das classes do mapa** (0, 25, 75, 100): 0 só em "0%", 25 em "0 a 25%", 100 em "Mais de 75%". Teste na Task 5.
5. **Rosca com uma só categoria** (município com 100% numa forma): anel inteiro, não um arco degenerado. Teste na Task 2.

---

### Task 1: Tom `infra` e ícone `wrench`

**Files:**
- Modify: `src/components/ProtoPanel/protoStyles.ts` (union `ProtoTone` e `PROTO_TONES`)
- Modify: `src/components/ProtoPanel/ProtoIcon.tsx` (`PATHS_24`)
- Modify: `src/features/panels/mapPoster.ts:81` (o `<g>` do ícone no cabeçalho do cartaz)
- Test: `src/components/ProtoPanel/protoStyles.test.ts`, `src/components/ProtoPanel/protoIconMarkup.test.ts`, `src/features/panels/mapPoster.test.ts`

**Interfaces:**
- Produces: `ProtoTone` inclui `"infra"`; `ProtoIconName` inclui `"wrench"`.

- [ ] **Step 0:** `git switch -c feat/painel-esgotamento` (a partir de `main` limpa).
- [ ] **Step 1: Testes que falham**
  - `protoStyles.test.ts`: `it("defines the infra tone from the Figma")` → `PROTO_TONES.infra` igual a `{ accent: "#0625AC", accentStrong: "#001A72", accentSoft: "#E5EEFF", accentLine: "#CEE0FF" }`.
  - `protoIconMarkup.test.ts`: `it("writes the filled wrench scaled to the 24 grid")` → `protoIconMarkup("wrench")` contém `fill="currentColor"`, `stroke="none"` e `transform="scale(0.857143)"`.
  - `mapPoster.test.ts`: `it("lets filled icons take the header white")` → o SVG de `buildMapPosterSvg` (use a fixture que o arquivo já monta) contém `color="#ffffff"` no `<g` do ícone.
- [ ] **Step 2:** `npx vitest run src/components/ProtoPanel/protoStyles.test.ts src/components/ProtoPanel/protoIconMarkup.test.ts src/features/panels/mapPoster.test.ts` → FAIL nos três.
- [ ] **Step 3: Implementar**
  - `"infra"` na union e em `PROTO_TONES`, com comentário de origem ("Azul do painel de Infraestrutura e Saneamento, Figma Novos painéis").
  - `wrench`: um `<path>` com o `d` do SVG "Tools wrench" do Figma (viewBox 28; copie o `d` do nó `19412:161289` via `get_design_context`), `fill="currentColor" stroke="none" transform="scale(0.857143)"` (24/28). Comentário: único ícone preenchido; por isso o `fill`/`stroke` próprios.
  - `mapPoster.ts`: acrescentar `color="#ffffff"` ao `<g>` do ícone, com comentário WHY (ícone preenchido usa `currentColor`).
- [ ] **Step 4:** o mesmo comando → PASS; `npm run lint`.
- Commit sugerido: `feat(demo): tom infra e ícone de chave inglesa nos painéis`

### Task 2: Geometria da rosca

**Files:**
- Create: `src/features/panels/donutArcs.ts`
- Test: `src/features/panels/donutArcs.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type DonutSlice = { key: string; label: string; value: number; color: string };
  export type DonutRing = { cx: number; cy: number; outer: number; inner: number };
  export type DonutArc = DonutSlice & {
    share: number;       // 0–100
    startAngle: number;  // graus, 0 = topo, sentido horário
    endAngle: number;
    path: string;        // atributo `d`
  };
  export const buildDonutArcs: (slices: readonly DonutSlice[], ring: DonutRing) => DonutArc[];
  ```

- [ ] **Step 1: Testes que falham** (`describe("buildDonutArcs")`, anel `{ cx: 100, cy: 100, outer: 100, inner: 66 }`):
  - `it("covers the full circle in the given order")`: com rede 40,2 / séptica 19,3 / rudimentar 33,3 / outros 7,2 → `arcs.map(a => a.key)` na ordem de entrada, `arcs[0].startAngle === 0`, `arcs.at(-1)!.endAngle` ≈ 360, cada `startAngle` = `endAngle` anterior, `share` de rede ≈ 40,2.
  - `it("leaves out slices with no value")`: `vala: 0` e `rio: -1` não aparecem; os shares somam 100.
  - `it("draws a single slice as a whole ring")`: uma fatia → `startAngle 0`, `endAngle 360`, `path` com 4 comandos `A` (dois semicírculos fora, dois dentro).
  - `it("returns nothing when there is nothing to draw")`: `[]` e tudo zero → `[]`.
  - `it("starts at the top")`: `path` da 1ª fatia começa com `M100 0` (topo do raio externo).
- [ ] **Step 2:** `npx vitest run src/features/panels/donutArcs.test.ts` → FAIL ("buildDonutArcs is not a function").
- [ ] **Step 3: Implementar** `buildDonutArcs`. Setor anelar: `M` ponto externo inicial, `A outer outer 0 large 1` até o externo final, `L` interno final, `A inner inner 0 large 0` de volta ao interno inicial, `Z`; `large = end - start > 180 ? 1 : 0`; ponto em `θ` graus = `(cx + r·sin θ, cy − r·cos θ)`. Fatia única (≥ 359,999°): dois semicírculos externos + dois internos, para o `evenodd` furar o centro. Arredonde coordenadas a 3 casas.
- [ ] **Step 4:** mesmo comando → PASS.
- Commit sugerido: `feat(demo): geometria da rosca dos painéis`

### Task 3: `ProtoDonutChart`

**Files:**
- Create: `src/components/ProtoPanel/ProtoDonutChart.tsx`
- Test: `src/components/ProtoPanel/ProtoCharts.test.tsx` (novo `describe`, mesmo `stubChartWidth`)

**Interfaces:**
- Consumes: `buildDonutArcs`, `DonutSlice` (Task 2); `ProtoTooltip`, `TooltipRow`; `useElementWidth`.
- Produces:
  ```ts
  export type ProtoDonutChartProps = {
    label: string;                       // aria-label do <svg> e título da imagem
    slices: readonly DonutSlice[];
    centerValue: string;                 // "19 Mi"
    centerCaption: string;               // "domicílios"
    valueLabel: string;                  // "Domicílios" no tooltip
    formatValue: (value: number) => string;
    formatShare: (share: number) => string;
    note?: string;
    svgRef?: Ref<SVGSVGElement>;
  };
  export const ProtoDonutChart: (props: ProtoDonutChartProps) => JSX.Element;
  ```

- [ ] **Step 1: Testes que falham**
  - `it("shows the total in the middle and one legend row per slice with value")`: slices com `vala: 0` → texto "19 Mi" e "domicílios"; "Rede geral ou pluvial" com "40,2%"; "Vala" ausente.
  - `it("shows the households of a slice on hover")`: `fireEvent.mouseEnter` na linha da legenda "Fossa séptica ou fossa filtro" → tooltip com "Domicílios" e o `formatValue` do valor.
  - `it("renders the note only when given")`: com `note="Em 2000, …"` aparece; sem `note`, não.
  - `it("puts ring and legend in the same svg")`: o `svgRef` aponta para o `<svg>` que contém os `<path>` das fatias e os `<text>` da legenda (a imagem baixada leva os dois).
- [ ] **Step 2:** `npx vitest run src/components/ProtoPanel/ProtoCharts.test.tsx` → FAIL.
- [ ] **Step 3: Implementar.** Um `<svg>` só com anel + legenda: legenda à direita quando a largura medida ≥ 560 px, abaixo quando menor (o mobile do Figma). Anel ~240 px de diâmetro no desktop (Figma), total em `text-[28px] font-bold`, legenda 12/16 px como "Gráfico/Legenda" do Figma, % alinhado à direita. Fatias e linhas da legenda focáveis (`tabIndex=0`, `role="img"` com `aria-label` "Nome: 40,2%") e com o mesmo tooltip no hover/foco. `note` como `<p className="text-xs text-grey-800">` abaixo do SVG. Sem largura medida ainda, não desenha (como os outros gráficos).
- [ ] **Step 4:** mesmo comando → PASS; `npm run lint`.
- Commit sugerido: `feat(demo): gráfico de rosca compartilhado (ProtoDonutChart)`

### Task 4: Dados do painel

**Files:**
- Create: `src/features/panels/esgotamento/esgotamentoPanel.ts`
- Test: `src/features/panels/esgotamento/esgotamentoPanel.test.ts`

**Interfaces:**
- Consumes: `buildTerritorialWhere`, `toNumber`, `SqlQuery`, `NumericCell` (`territorialSql`); `resolveTerritorialSelection`, `TerritorialSelection` (`territorialOptions`); `TerritorialFilters`, `YearRange`.
- Produces:
  ```ts
  export const ESGOTAMENTO_YEAR_RANGE: YearRange;
  // DO NOT CHANGE: `column` vira literal no SQL.
  export const ESGOTAMENTO_CATEGORIAS: readonly { key: EsgotamentoCategoria; column: string; label: string }[];
  export type EsgotamentoCategoria = "rede" | "septica" | "rudimentar" | "vala" | "rio" | "outra" | "semBanheiro";
  export type EsgotamentoResumo = Record<EsgotamentoCategoria | "total", number>; // contagens de domicílios
  export type EsgotamentoAno = { ano: number; redePct: number };
  export type EsgotamentoMunicipio = { cdMun: string; uf: string; nome: string; redePct: number };
  export type EsgotamentoEstado = { uf: string; redePct: number };
  export type EsgotamentoRankingItem = { nome: string; semBanheiroPct: number };
  export type EsgotamentoPanelData = TerritorialSelection & {
    resumo: EsgotamentoResumo | null; serie: EsgotamentoAno[]; mapa: EsgotamentoMunicipio[];
    estados: EsgotamentoEstado[]; ranking: EsgotamentoRankingItem[];
  };
  export const ESGOTAMENTO_RANKING_SIZE = 13;
  export const sharePct: (part: number, total: number) => number; // 0 quando total ≤ 0
  export const emptyEsgotamentoPanel: (filters: TerritorialFilters) => EsgotamentoPanelData;
  export const loadEsgotamentoPanel: (query: SqlQuery, requested: TerritorialFilters) => Promise<EsgotamentoPanelData>;
  ```
  Ordem e rótulos de `ESGOTAMENTO_CATEGORIAS` = legenda do Figma (spec, card 3).

- [ ] **Step 1: Testes que falham** com `class EsgotamentoDatabaseFake` (molde de `SaudeDatabaseFake`: grava `{ sql, params }`, responde por fragmento de SQL, `callFor(fragment)`), dados do Nordeste 2022 do spec:
  - `it("turns the sums into the panel numbers")`: resumo com `total: "18794816"` e as sete contagens → `resumo.total === 18794816`, `sharePct(resumo.rede, resumo.total)` ≈ 40,2 e `semBanheiro` ≈ 1,5.
  - `it("returns no summary when the territory has no households")`: soma 0 → `resumo === null`.
  - `it("reads the series for every year")`: SQL da série não tem `ano = $`; `serie` = `[{ ano: 2000, redePct: 25.6 }, { ano: 2010, redePct: 34.0 }, { ano: 2022, redePct: 40.2 }]` (arredonde o esperado com `toBeCloseTo(…, 1)`).
  - `it("maps every municipality of the area, ignoring state and municipality")`: filtros `{ ano: 2022, area: "nordeste", uf: ["CE"], mun: ["2304400"] }` → params do mapa e dos estados são só `[2022]`; `cdMun` sem espaços.
  - `it("ranks the municipalities without bathroom within the chosen states")`: mesmos filtros → SQL do ranking tem `LIMIT 13`, params contêm `"CE"` e não `"2304400"`; `ranking[0]` = `{ nome: "Buriti (MA)", semBanheiroPct: 39.7 }`.
  - `it("keeps the 2000 zeros as zeros")`: resumo de 2000 com rudimentar/vala/rio `"0"` → `resumo.vala === 0` (quem omite é a rosca).
  - `it("never divides by zero")`: `sharePct(5, 0) === 0`.
- [ ] **Step 2:** `npx vitest run src/features/panels/esgotamento/esgotamentoPanel.test.ts` → FAIL.
- [ ] **Step 3: Implementar.** Subconsulta `ESGOTAMENTO_VIEW` com as colunas que os helpers esperam (`TRIM(cd_mun::text) AS cd_mun`, `uf AS estado_uf`, `nm_mun || ' (' || sigla_uf || ')' AS municipio_uf`, `ne AS nordeste, semi_21 AS semiarido, caat_24 AS caatinga, aas_21 AS sudene`, `ano`, `total` e as sete colunas), com o comentário de origem e a data da conferência (gamma, 01/12/2026). Uma função `load*` por consulta, em paralelo como em `loadSaudePanel`:
  - `loadResumo` (todos os filtros): `SUM(total)` + `SUM(<coluna>) AS <key>` gerado de `ESGOTAMENTO_CATEGORIAS`.
  - `loadSerie` (sem ano): `ano, SUM(rede_geral_ou_pluvial), SUM(total) GROUP BY ano ORDER BY ano`.
  - `loadMapa` (só área + ano): uma linha por município, rede e total → `redePct`.
  - `loadEstados` (só área + ano): por `sigla_uf`, `HAVING SUM(total) > 0`.
  - `loadRanking` (área + UF + ano, `byMunicipality: false`): `ORDER BY nao_tinham_banheiro_e_ou_sanitario::numeric / NULLIF(total, 0) DESC NULLS LAST, municipio_uf LIMIT 13`.
  Percentuais calculados em TS com `sharePct` a partir das somas (um só lugar para a regra).
- [ ] **Step 4:** mesmo comando → PASS.
- Commit sugerido: `feat(demo): consultas do painel de esgotamento sanitário`

### Task 5: Regras dos cards (estados e classes do mapa)

**Files:**
- Create: `src/features/panels/esgotamento/esgotamentoCardState.ts`, `src/features/panels/esgotamento/esgotamentoClasses.ts`
- Test: `src/features/panels/esgotamento/esgotamentoCardState.test.ts`, `src/features/panels/esgotamento/esgotamentoClasses.test.ts`

**Interfaces:**
- Consumes: `resolveDependentCardStates`, `PanelLoadRequest`, `PanelCardState` (`panelCardState`); `QgisClass`, `classForValue` (`panelMap`).
- Produces: `ESGOTAMENTO_CARD_DEPENDENCIES` (tabela do spec: `bigNumbers`, `serie`, `tipos`, `map`, `ranking`), `type EsgotamentoCardStates`, `resolveEsgotamentoCardStates(status, current)`; `ESGOTAMENTO_MAP_CLASSES: readonly QgisClass[]` (5 classes e cores do spec).

- [ ] **Step 1: Testes que falham**
  - `it("keeps the series when only the year changes")`: pendente `{ ...filters, ano: 2010 }` → `serie` `"ok"`; `bigNumbers`, `tipos`, `map` e `ranking` esmaecidos (o valor que `resolveDependentCardStates` dá; copie o padrão de `saudeCardState.test.ts`).
  - `it("keeps the map and the ranking when only the municipality changes")`: pendente com `mun: ["2304400"]` → `map` e `ranking` `"ok"`.
  - `it.each([[0, "0%"], [0.1, "0 a 25%"], [25, "0 a 25%"], [25.1, "25 a 50%"], [75, "50 a 75%"], [100, "Mais de 75%"]])` → `classForValue([...ESGOTAMENTO_MAP_CLASSES], v)?.label`.
- [ ] **Step 2:** `npx vitest run src/features/panels/esgotamento` → FAIL nos novos.
- [ ] **Step 3: Implementar** no molde de `saudeCardState.ts` e `saudeClasses.ts`; classe 1 `{ lower: 0, upper: 0 }`, última `upper: 100`. Comentário com a semântica QGIS (1ª fechada nos dois lados).
- [ ] **Step 4:** mesmo comando → PASS.
- Commit sugerido: `feat(demo): estados dos cards e classes do mapa do esgotamento`

### Task 6: `emptyText` no "Veja análise"

**Files:**
- Modify: `src/components/ProtoPanel/ProtoVejaMais.tsx`, `src/components/ProtoPanel/ProtoVejaMaisText.tsx`
- Test: `src/components/ProtoPanel/ProtoVejaMais.test.tsx`

**Interfaces:**
- Produces: `ProtoVejaMais` aceita `emptyText?: string`, repassado a `AnalysisText`; sem ele, continua `NO_TEXT`.

- [ ] **Step 1: Testes que falham**
  - `it("shows the panel's own message when there is no analysis yet")`: `analysis={null} state="ok" emptyText="A análise deste painel ainda está em preparação."`, abrir o botão → essa frase.
  - `it("keeps the default message without emptyText")`: → "Não há texto disponível para a combinação de filtros selecionada."
- [ ] **Step 2:** `npx vitest run src/components/ProtoPanel/ProtoVejaMais.test.tsx` → FAIL no primeiro.
- [ ] **Step 3: Implementar:** prop opcional e `{state === "error" ? ERROR_TEXT : (emptyText ?? NO_TEXT)}`; atualizar o docstring com um `@example` usando `emptyText`.
- [ ] **Step 4:** mesmo comando → PASS.
- Commit sugerido: `feat(demo): mensagem própria no Veja análise sem texto`

### Task 7: Cards do painel (sem o mapa)

**Files (em `src/components/EsgotamentoDashboard/`):**
- Create: `esgotamentoTheme.ts` (título, ícone `wrench`, macrotema "Infraestrutura e Saneamento", fonte, `ESGOTAMENTO_CATEGORIA_COLORS: Record<EsgotamentoCategoria, string>`, cor das colunas e do ranking), `esgotamentoTexts.ts` (lead, `CARD_SOURCE` "Fonte: IBGE · Data Nordeste", `ESGOTAMENTO_CARD_TITLES`, `ESGOTAMENTO_CARD_INFO`, nota de 2000, `ESGOTAMENTO_VEJA_ANALISE_EMPTY`, "Saiba mais"), `esgotamentoCardProps.ts`, `EsgotamentoBigNumbers.tsx`, `EsgotamentoSerieCard.tsx`, `EsgotamentoTiposCard.tsx`, `EsgotamentoRankingCard.tsx`
- Test: `src/components/EsgotamentoDashboard/EsgotamentoCards.test.tsx`

**Interfaces:**
- Consumes: Tasks 1–5; `ProtoStatCards` (`variant="pair"`), `ProtoColumnChart`, `ProtoHBarChart`, `ProtoCard`, `ProtoCardInfo`, `ProtoCardMenu`/`useSvgChart`, `formatPercent`, `formatNumberCompact`, `capitalizeScale`, `formatPessoas` (`@/features/panels/format`), `describeTerritorialSelection`, `withYear`.
- Produces (puros, exportados para teste):
  ```ts
  export const esgotamentoBigNumbers: (data: EsgotamentoPanelData) => ProtoStatCell[];   // 2 células
  export const esgotamentoSlices: (data: EsgotamentoPanelData) => DonutSlice[];          // 7, ordem do Figma
  export const esgotamentoRankingRows: (data: EsgotamentoPanelData) => HBarRow[];        // "Buriti (MA)", 39.7, #9E161F
  export const esgotamentoNoteFor: (ano: number) => string | undefined;                  // só 2000
  ```
  Cada card recebe `EsgotamentoCardProps = { data; place; state; onRetry }` (molde de `saudeCardProps.ts`).

- [ ] **Step 1: Testes que falham**
  - `it("shows the two Figma big numbers")`: com o resumo Nordeste 2022 → labels do spec, valores "40,2%" e "1,5%", `caption` "Nordeste · 2022"; resumo `null` → valores `null`.
  - `it("orders the donut like the Figma legend")`: `esgotamentoSlices(...).map(s => s.label)` = os sete rótulos do spec, cores do spec.
  - `it("only adds the 2000 note in 2000")`: `esgotamentoNoteFor(2000)` = frase do spec; 2010 e 2022 → `undefined`.
  - `it("labels the ranking with whole percentages")`: renderizar `EsgotamentoRankingCard` → "Buriti (MA)" e "40%".
  - `it("labels each year column with one decimal")`: renderizar `EsgotamentoSerieCard` → "25,6%", "34,0%", "40,2%" e subtítulo "Nordeste · 2000, 2010 e 2022".
- [ ] **Step 2:** `npx vitest run src/components/EsgotamentoDashboard` → FAIL.
- [ ] **Step 3: Implementar** no molde de `SaudeBigNumbers`, `SaudeEvolucaoCard` (`ProtoColumnChart` com `showValues`, `formatTick` em %, `minMax={50}` para o eixo 0/25/50% do Figma), `SaudeTiposCard` (aqui com `ProtoDonutChart`, `centerValue = capitalizeScale(formatNumberCompact(total, 0))` → "19 Mi") e um card de ranking com `ProtoHBarChart` (sem rolagem: são 13 linhas). Textos dos ⓘ e parágrafos do "Ler mais": curtos, a partir das definições do IBGE, marcados no PR para revisão.
- [ ] **Step 4:** mesmo comando → PASS; `npm run lint`.
- Commit sugerido: `feat(demo): cards do painel de esgotamento sanitário`

### Task 8: Mapa, grade e painel

**Files (em `src/components/EsgotamentoDashboard/`):**
- Create: `EsgotamentoMapCard.tsx`, `EsgotamentoLayout.tsx` (`EsgotamentoGrids`, `EsgotamentoEmptyLayout`), `EsgotamentoDashboard.tsx`, `EsgotamentoPageFrame.tsx`
- Test: `src/components/EsgotamentoDashboard/EsgotamentoDashboard.test.tsx`

**Interfaces:**
- Consumes: Task 7; `SaudeMapCard` como molde, com `stateValues` como em `AnalfabetismoMapCard`; `ProtoVejaMais` com `emptyText` (Task 6); `useTerritorialPanel`, `ProtoTerritorialFilters`, `useProtoCardMenuValue` (`tone: "infra"`, `icon: "wrench"`), `ProtoPanelFooter`, `ProtoCover`, `ProtoSaibaMais`.
- Produces: `EsgotamentoDashboard({ data, failed?, loading?, catalogHref, macroTheme?, updatedAt? })` e `EsgotamentoPageFrame({ macroTheme, lead, updatedAt?, children })`, mesmas props das versões da Saúde.

- [ ] **Step 1: Testes que falham** (molde de `SaudeDashboard.test.tsx`: mocks de `next/navigation` e `PanelMap`, `stubPanelBrowserApis`):
  - `it("renders the five cards of the Figma")`: os títulos do spec presentes.
  - `it("paints the map with the municipal share and the state share")`: última `PanelMapProps` → `indicator: "valores"`, `values.get("2304400")` = `redePct`, `stateValues.get("CE")` = `redePct` do estado, `classes` = `ESGOTAMENTO_MAP_CLASSES`.
  - `it("shows the error with retry when the query failed")`: `failed` → "Tentar de novo".
  - `it("warns when there is no data and keeps the map")`: `resumo: null` → aviso "não há dados" e o mapa.
  - `it("opens Veja análise with the in-preparation message")`: clicar "Veja análise" → "A análise deste painel ainda está em preparação."
  - `it("shows the 2000 note in 2000")`: dados com `filters.ano = 2000` → a nota do spec.
- [ ] **Step 2:** `npx vitest run src/components/EsgotamentoDashboard` → FAIL nos novos.
- [ ] **Step 3: Implementar** no molde de `SaudeDashboard`/`SaudeLayout`/`SaudePageFrame`: linha dos números; `PAIR_GRID` com série + rosca; `PAIR_GRID` com mapa + ranking; `ProtoVejaMais` como no `AnalfabetismoDashboard` (fora do estado vazio); `ProtoToneContext` `"infra"`. Mapa: `formatValue = formatPercent`, `valueLabel` "Domicílios na rede geral ou pluvial", `MAP_BOX_CLASS` igual ao da Saúde, cartaz "Mapa do percentual de domicílios conectados à rede geral ou pluvial".
- [ ] **Step 4:** mesmo comando → PASS; `npm run lint`.
- Commit sugerido: `feat(demo): painel de esgotamento sanitário`

### Task 9: Página, catálogo `/demo` e documentação

**Files:**
- Create: `src/app/demo/esgotamento-sanitario/page.tsx`, `src/app/demo/esgotamento-sanitario/loading.tsx`, `src/features/panels/esgotamento/esgotamentoContent.ts`
- Modify: `src/features/experimental/panels.ts`, `src/features/experimental/panels.test.ts`, `docs/README.md` (nova seção depois de "Health Facilities Panel Demo")

**Interfaces:**
- Consumes: Task 8; `loadDemoPanelContent("saneamento")`; `queryDataDb`; `parseTerritorialFilters(…, ESGOTAMENTO_YEAR_RANGE)`.
- Produces: `loadEsgotamentoPanelContent(): Promise<PanelContent | null>`; rota `/demo/esgotamento-sanitario`.

- [ ] **Step 1: Teste que falha:** em `panels.test.ts`, incluir `post("/data-panel/saneamento")` e esperar `"/demo/esgotamento-sanitario"` depois de `"/demo/estabelecimentos-de-saude"`. `npx vitest run src/features/experimental` → FAIL.
- [ ] **Step 2: Implementar** a entrada em `EXPERIMENTAL_PANELS`, `esgotamentoContent.ts`, `page.tsx` e `loading.tsx` copiando a forma dos da Saúde (metadata `noindex` com título "Painel de Domicílios por tipo de esgotamento sanitário (demonstração)", `force-dynamic`, log `event: "esgotamento_demo_query_failed"`, lead do Contentful com o do Figma como padrão). `npx vitest run src/features/experimental` → PASS.
- [ ] **Step 3: README:** seção "Sewage Panel Demo (`/demo/esgotamento-sanitario`)" no tom das vizinhas: view e colunas, `caat_24`, anos, a nota de 2000 (dado fora do repo, origem não confirmada), dependências dos cards, ranking de 13, Contentful `saneamento`, linha da fonte mantida (decisão de 01/12).
- [ ] **Step 4: Validação completa:** `npm run lint`, `npm test`, `npm run build` → todos verdes (cole a saída final no resumo).
- [ ] **Step 5: Conferência visual:** com o túnel e `DATA_DB_URL`, `npm run dev`, abrir `http://localhost:3000/demo/esgotamento-sanitario` em 1440 px e 393 px e comparar com `get_screenshot` de `19412:161277` e `19412:161403`; conferir os números do Nordeste 2022 do spec, o ano 2000 (rosca com 4 fatias + nota), um estado (CE) e o "Veja análise". Anotar diferenças fora do escopo sem corrigi-las.
- Commit sugerido: `feat(demo): página do painel de esgotamento sanitário em /demo`
