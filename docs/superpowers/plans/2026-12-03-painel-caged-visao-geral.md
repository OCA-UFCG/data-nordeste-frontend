# Painel "CAGED" (Visão Geral) — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página `/demo/caged` com as abas Visão Geral, Setor e Demografia;
a Visão Geral com cinco números, dois rankings das UFs e duas séries mensais
lidos de `eco_caged.vw_caged_setor`; Setor e Demografia com aviso "em
preparação".

**Architecture:** Molde da Exportação (`src/features/panels/exportacao/`,
`src/components/ExportacaoDashboard/`, `src/app/demo/exportacao/`) — leia os
três antes de começar. Primeiro dois commits compartilhados: a lógica de mês
sai da Exportação para `periodoMensal.ts`/`ProtoMesField`, e os gráficos de
barras e colunas aprendem valores negativos. Depois o domínio puro em
`src/features/panels/caged/` e os componentes em
`src/components/CagedDashboard/`. Uma carga por filtro traz os dados de todas
as abas; a troca de aba é estado local (`replaceState`).

**Tech Stack:** Next.js App Router, TypeScript, Tailwind v4, Vitest + Testing
Library, `pg` via `queryDataDb`.

**Spec:** `docs/superpowers/specs/2026-12-03-painel-caged-visao-geral-design.md`

## Global Constraints

- Branch `feat/painel-caged-visao-geral` (já criada a partir do `main`).
  Commits só quando o Ezequias pedir, no formato do `CONTRIBUTING.md`
  (commitlint), **sem** `Co-Authored-By`, nunca `--no-verify`.
- O painel só lê `eco_caged.vw_caged_setor` (nunca `tb_caged_catalogo` nem
  `mvw_caged_<ano>`). Flags: `ne`, `semi_21`, `caat_25`, **`ass_21`**,
  aliasadas para `nordeste`, `semiarido`, `caatinga`, `sudene`; `cd_mun` é
  inteiro na view e vira texto no alias.
- Tom `pib` (como a Exportação); macrotema padrão "Economia e Renda";
  `loadDemoPanelContent("caged")`.
- Cores: barras positivas `#F79339`, negativas `#A3400F`; colunas do saldo
  `#F5791A` (negativas `#A3400F`); admissões `#758F21`; desligamentos
  `#BE4610`.
- Abas: `geral` "Visão Geral", `setor` "Setor", `demografia` "Demografia".
- Percentuais com duas casas (`formatPercent(v, 2)` → "28,01%"); contagens
  com `formatNumber` → "352.116".
- "Veja análise": `analysis={null}`, `emptyText="A análise deste painel ainda
está em preparação."`.
- Sem a linha "Fonte dos dados" na página; fonte só no cartaz
  (`CAGED_SOURCE`) e no "Saiba mais".
- Código: funções de 4–20 linhas, arquivos < 500 linhas, imports `@/`,
  comentários WHY, logs JSON com `event`. `npm run lint` e `npm test` verdes
  ao fim de cada task.

## Review Focus

1. Mês com saldo negativo (dezembro de 2025: todas as UFs negativas) → barras
   para a esquerda/para baixo em `#A3400F`, eixo com zero no meio, rótulo do
   valor sem cortar → testes nas Tasks 2 e 3; aviso no ranking percentual →
   teste na Task 6.
2. Painéis que já usam `ProtoHBarChart`/`ProtoColumnChart` só com positivos
   → geometria idêntica à de antes → testes nas Tasks 2 e 3.
3. Janeiro → variação compara com dezembro do ano anterior; janeiro de 2025
   (sem anterior) → "—" → teste na Task 6.
4. URL com `mes=13`, `mes=abc`, `ano=1999` ou `visao=xyz` → mês/ano/aba
   padrão, nada cru no SQL → teste na Task 4.
5. Município sem movimentação no mês → aviso com atalho para o padrão, não
   cards zerados → testes nas Tasks 6 e 8.

---

### Task 1: Lógica de mês compartilhada (refatoração)

Move, sem mudar comportamento, o que é de mês e não de exportação.

**Files:**

- Create: `src/features/panels/periodoMensal.ts`, `src/features/panels/periodoMensal.test.ts`
- Create: `src/components/ProtoPanel/ProtoMesField.tsx`
- Modify: `src/features/panels/exportacao/exportacaoFilters.ts`, `exportacaoPeriodos.ts`, `exportacaoRows.ts` (`anoMes`), seus testes
- Modify: `src/components/ExportacaoDashboard/ExportacaoFilterBar.tsx` (troca o `MesField` local), `ExportacaoSeriesCards.tsx` (`MES_CURTO`, `describeMeses`), e os demais importadores (`grep -rln "ExportacaoPeriodos\|mesesDoAno\|describeMesAno\|mesLabel\|\bMESES\b\|periodosDe\|anoMes" src`)

**Interfaces:**

- Produces (`periodoMensal.ts`):
  - `type PeriodosMensais = { anos: number[]; meses: Record<number, number[]> }` (substitui `ExportacaoPeriodos` em todos os usos; sem alias)
  - `MESES` (os doze, minúsculos), `mesLabel(mes): string` ("Agosto"), `mesCurto(mes): string` ("Ago"), `describeMesAno(mes, ano): string` ("agosto de 2026"), `describeMeses(meses: readonly number[], ano): string` ("janeiro a agosto de 2026")
  - `anoMes(ano, mes): number` (202608), `periodosDe(anoMeses: readonly number[]): PeriodosMensais`
  - `mesesDoAno(periodos, ano): number[]`, `pickMes(periodos, ano, mes): number` (o pedido se o ano o tem; senão o último com dado)
  - `periodosYearRange(periodos): YearRange` (o atual `exportacaoYearRange`)
- Produces (`ProtoMesField.tsx`, client): `ProtoMesField({ periodos, ano, mes, onChange, look }: { periodos: PeriodosMensais; ano: number; mes: number; onChange: (mes: number) => void; look: ComboboxLook })` — o `MesField` da Exportação sem depender do modelo dela.

- [ ] **Step 1:** Mover os testes dessas funções de `exportacaoFilters.test.ts`/`exportacaoPeriodos.test.ts` para `periodoMensal.test.ts`, mais um para `mesCurto(8) === "Ago"` e `describeMeses([1, 8], 2026) === "janeiro a agosto de 2026"` e `describeMeses([3], 2026) === "março de 2026"`. Rodar: `npx vitest run src/features/panels/periodoMensal.test.ts` → FAIL (módulo não existe).
- [ ] **Step 2:** Criar `periodoMensal.ts` movendo os corpos atuais (docstrings junto) e `ProtoMesField.tsx`; a Exportação passa a importar deles. `exportacaoYearRange` e `exportacaoYears` continuam existindo só se ainda tiverem uso próprio; senão, saem.
- [ ] **Step 3:** Rodar `npx vitest run src/features/panels src/components/ExportacaoDashboard` → PASS sem mudar nenhuma asserção da Exportação; `npm run lint`; `npm run build`.
- [ ] **Step 4:** Commit `refactor: move a lógica de mês da exportação para periodoMensal`.

### Task 2: Colunas e eixo com valores negativos

**Files:**

- Modify: `src/features/panels/zeroAxis.ts` (+ teste), `src/features/panels/categoryAxis.ts` (+ teste), `src/features/panels/columnChart.ts` (+ teste), `src/components/ProtoPanel/ProtoColumnChart.tsx` (+ teste)

**Interfaces:**

- Produces: `buildSignedAxis(lowest: number, highest: number): ZeroAxis & { min: number }` em `zeroAxis.ts`. Com `lowest >= 0`, devolve `{ ...buildZeroAxis(highest), min: 0 }` (mesmos ticks). Com negativo: passo `roundStep((highest - lowest) / 4)`, `min = -ceil(-lowest / passo) * passo`, `max = ceil(highest / passo) * passo` (mínimo um passo acima de zero), ticks de `min` a `max` por passo (pode dar 5 intervalos), com `dropFloatNoise`.
- Produces: `CategoryAxisInput.lowest?: number` (padrão 0) e `lowestPlottedValue(values: readonly (number | null)[]): number` (min com 0) em `categoryAxis.ts`; `y` mapeia `[min, max]`; `base = y(0)`.
- Produces: `ColumnRect` de valor negativo começa em `y(0)` e desce (`y = y(0)`, `height = y(v) - y(0)`); `ColumnRect` ganha `negative: boolean`.
- Produces: no `ProtoColumnChart`, o rótulo do valor de coluna negativa fica abaixo dela (`column.y + column.height + 14`). A cor por coluna continua vindo de `ColumnGroup.color`.

- [ ] **Step 1:** Testes:
  - `buildSignedAxis(0, 1513)` igual a `{ ...buildZeroAxis(1513), min: 0 }`.
  - `buildSignedAxis(-63345, 59356)`: `min <= -63345`, `max >= 59356`, `ticks` inclui 0, passo redondo.
  - `buildCategoryAxis({ width: 600, height: 240, count: 5, highest: 1513 })` igual ao de antes (snapshot dos ticks e `base`), e com `lowest: -500` a `base` fica acima da borda de baixo.
  - `buildColumnGeometry` com `values: [-100]`: `columns[0].y === base`, `height > 0`, `negative === true`.
  - Render do `ProtoColumnChart` com um grupo negativo: o `<text>` do rótulo tem `y` maior que o `y` do `<rect>`.
- [ ] **Step 2:** Rodar os quatro arquivos de teste → FAIL.
- [ ] **Step 3:** Implementar. `buildColumnGeometry` passa `lowest: lowestPlottedValue(...)` das séries visíveis; o `ProtoLineChart` não muda.
- [ ] **Step 4:** Rodar `npx vitest run src/features/panels src/components/ProtoPanel` → PASS (todos os testes antigos de colunas e linhas sem mudar); `npm run lint`.
- [ ] **Step 5:** Commit `feat: desenha valores negativos no gráfico de colunas do ProtoPanel`.

### Task 3: Barras horizontais com valores negativos

**Files:**

- Modify: `src/features/panels/hbarChart.ts` (+ teste), `src/components/ProtoPanel/ProtoHBarChart.tsx` (+ teste em `ProtoCharts.test.tsx`)

**Interfaces:**

- Consumes: `buildSignedAxis` (Task 2).
- Produces: com algum `value < 0` e escala linear, `hbarScale` usa `buildSignedAxis(lowest, highest)`, reserva `valueRoom` também à esquerda do trilho, e cada linha vai de `xOf(0)` a `xOf(value)`. `HBarGeometry` ganha `zeroX: number` e `valueAnchor: "start" | "end"`; negativa: `barX = xOf(value)`, `barWidth = xOf(0) - xOf(value)`, `valueX = barX - 6`, `valueAnchor = "end"`. Sem negativos (ou com `scale: "log"`), geometria idêntica à de hoje, com `zeroX = barX` e `valueAnchor = "start"`.
- Produces: `ProtoHBarChart` usa `textAnchor={row.valueAnchor}` no valor e, havendo negativo, desenha uma linha vertical em `zeroX` (cor `AXIS_COLOR` de `chartBase.ts`).

- [ ] **Step 1:** Testes:
  - `buildHBarGeometry` com linhas só positivas: igual ao resultado atual (snapshot de um caso existente).
  - Com `[{ value: 13428 }, { value: -5825 }]`: a negativa termina em `zeroX` (`barX + barWidth === zeroX`), a positiva começa em `zeroX`, `valueAnchor` "end"/"start".
  - Render: o `<text>` do valor negativo tem `text-anchor="end"`, e existe a linha do zero.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** implementar. **Step 4:** `npx vitest run src/features/panels/hbarChart.test.ts src/components/ProtoPanel` → PASS; `npm run lint`.
- [ ] **Step 5:** Commit `feat: desenha valores negativos nas barras horizontais do ProtoPanel`.

### Task 4: Filtros e períodos do CAGED

**Files:**

- Create: `src/features/panels/caged/cagedFilters.ts` (+ teste), `src/features/panels/caged/cagedPeriodos.ts` (+ teste)

**Interfaces:**

- Consumes: `periodoMensal.ts` (Task 1), `parseTerritorialFilters`, `buildTerritorialSearch`, `firstValue` de `territorialFilters.ts`.
- Produces (`cagedFilters.ts`):
  - `CAGED_VISOES = [{ key: "geral", label: "Visão Geral" }, { key: "setor", label: "Setor" }, { key: "demografia", label: "Demografia" }] as const`; `type CagedVisao`
  - `type CagedFilters = TerritorialFilters & { mes: number; visao: CagedVisao }`
  - `CAGED_FALLBACK_PERIODOS: PeriodosMensais = { anos: [2026, 2025], meses: { 2025: [1..12], 2026: [1..8] } }` (comentário: conferido no gamma em 03/12/2026, só vale quando a consulta falha)
  - `defaultCagedFilters(periodos): CagedFilters`, `parseCagedFilters(params: SearchParams, periodos): CagedFilters`, `buildCagedSearch(filters, periodos): string`, `isDefaultCagedFilters(filters, periodos): boolean` — mesmas regras das funções da Exportação, sem seção.
- Produces (`cagedPeriodos.ts`): `CAGED_PERIODOS_SQL` (`SELECT DISTINCT ano * 100 + co_mes AS ano_mes FROM eco_caged.vw_caged_setor ORDER BY 1`) e `loadCagedPeriodos(query: SqlQuery): Promise<PeriodosMensais>` (via `periodosDe`).

- [ ] **Step 1:** Testes:
  - `parseCagedFilters({}, periodos)` → `{ ano: 2026, area: "nordeste", mes: 8, visao: "geral" }`.
  - `{ mes: "13" }`, `{ mes: "abc" }` → `mes: 8`; `{ ano: "2025", mes: "12" }` → 2025/12; `{ ano: "1999" }` → 2026; `{ visao: "xyz" }` → "geral"; `{ visao: "setor" }` → "setor".
  - `buildCagedSearch(default)` → `""`; com `mes: 3, visao: "demografia"` → `"?mes=3&visao=demografia"`.
  - `isDefaultCagedFilters({ ...default, visao: "setor" })` → `true`.
  - `loadCagedPeriodos` com uma `SqlQuery` fake que devolve `[{ ano_mes: 202512 }, { ano_mes: 202601 }]` → `{ anos: [2026, 2025], meses: { 2025: [12], 2026: [1] } }`.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** implementar. **Step 4:** `npx vitest run src/features/panels/caged` → PASS.
- [ ] **Step 5:** Commit `feat: adiciona os filtros e os períodos do painel do CAGED`.

### Task 5: SQL e carga da Visão Geral

**Files:**

- Create: `src/features/panels/caged/cagedRows.ts` (+ teste), `src/features/panels/caged/cagedPanel.ts` (+ teste)

**Interfaces:**

- Consumes: Task 4; `buildTerritorialWhere`, `resolveTerritorialSelection`, `toNumber`, `SqlQuery`.
- Produces (`cagedRows.ts`):
  - `CAGED_ROWS`: subconsulta `(SELECT s.ano, s.co_mes AS mes, s.cd_mun::text AS cd_mun, s.sigla_uf, e.no_uf AS estado_uf, s.ne AS nordeste, s.semi_21 AS semiarido, s.caat_25 AS caatinga, s.ass_21 AS sudene, s.admissoes, s.desligamentos, s.saldo FROM eco_caged.vw_caged_setor s JOIN eco_comercio_exterior.estados e ON e.sg_uf_mun = s.sigla_uf) AS caged`, com o comentário `IMPORTANT:` sobre `ass_21`.
  - `CAGED_MUNICIPIOS`: `DISTINCT` de `cd_mun::text`, `nm_mun || ' (' || sigla_uf || ')' AS municipio_uf`, `sigla_uf`, `estado_uf`, `ano` e as quatro áreas aliasadas, da mesma view + `estados`.
  - `type CagedPeriodo = { kind: "ano" } | { kind: "mes" } | { kind: "anoMes"; ano: number; mes: number }`; `buildCagedWhere(filters: CagedFilters, scope: { periodo: CagedPeriodo; byUf: boolean; byMunicipality: boolean }): SqlWhere` (forma do `buildExportacaoWhere`, com `ano = $n AND mes = $m`).
- Produces (`cagedPanel.ts`):
  - `type CagedMes = { mes: number; admissoes: number; desligamentos: number; saldo: number }`
  - `type CagedEstado = { sigla: string; nome: string; saldo: number }`
  - `type CagedGeral = { serie: CagedMes[]; dezembroAnterior: number | null; estados: CagedEstado[]; saldoArea: number }` — `estados` já recortados pelas UFs filtradas, do maior saldo para o menor; `saldoArea` = soma de **todas** as UFs da área no mês.
  - `type CagedPanelData = Omit<TerritorialSelection, "filters"> & { filters: CagedFilters; periodos: PeriodosMensais; geral: CagedGeral }`
  - `loadCagedPanel(query, requested: CagedFilters, periodos): Promise<CagedPanelData>` e `emptyCagedPanel(filters, periodos): CagedPanelData`.
- Três consultas, em paralelo depois do `resolveTerritorialSelection`:

  1. série: `GROUP BY mes` no ano, com UF e município;
  2. dezembro anterior: `SUM(saldo)` em `anoMes(ano - 1, 12)` com UF e município, só se `periodos.meses[ano - 1]` tem 12 (senão `null`, sem consulta);
  3. estados: `GROUP BY sigla_uf, estado_uf` no mês, **sem** UF e sem município (a soma vira `saldoArea`; depois filtra pelas UFs pedidas).

- [ ] **Step 1:** Testes com uma `SqlQuery` fake que grava SQL e parâmetros:
  - `buildCagedWhere` com Nordeste/2026/8, `periodo: { kind: "mes" }` → `sql === "nordeste = 'Sim' AND ano = $1 AND mes = $2"`, `params === [2026, 8]`; com `uf: ["PE"]` e `byUf: false`, sem `sigla_uf`.
  - `CAGED_ROWS` contém `ass_21 AS sudene` e não contém `aas_21` nem `mvw_caged_20`.
  - `loadCagedPanel` com `uf: ["PE"]`: a consulta dos estados não tem parâmetro "PE", `saldoArea` soma todas as linhas fake, `estados` só tem PE.
  - Janeiro de 2025 com períodos sem 2024 → `dezembroAnterior === null` e nenhuma consulta de dezembro.
  - `emptyCagedPanel(filters, periodos).geral.serie` → `[]`.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** implementar. **Step 4:** `npx vitest run src/features/panels/caged` → PASS.
- [ ] **Step 5:** Conferir no gamma (túnel na 5433, `DATA_DB_URL` do `.env`) com um script descartável no scratchpad que chama `loadCagedPanel(queryDataDb, default, periodos)`: série de 2026 com saldos `11013, 14702, 27676, 19489, 25989, 34610, 19080, 59356`; PE 13428 em agosto. Não commitar o script.
- [ ] **Step 6:** Commit `feat: adiciona as consultas da visão geral do painel do CAGED`.

### Task 6: Números, percentuais e estado dos cards

**Files:**

- Create: `src/features/panels/caged/cagedIndicadores.ts` (+ teste), `src/features/panels/caged/cagedCardState.ts` (+ teste)

**Interfaces:**

- Consumes: `CagedGeral`, `CagedEstado`, `CagedFilters` (Tasks 4–5); `resolveDependentCardStates`, `PanelCardState`.
- Produces (`cagedIndicadores.ts`):
  - `type CagedNumeros = { admissoes: number; desligamentos: number; saldo: number; participacao: number | null; variacao: number | null }`
  - `cagedNumeros(geral: CagedGeral, mes: number): CagedNumeros | null` — `null` quando o mês não está na série ou tem admissões e desligamentos zero (recorte vazio).
  - `participacaoNoAno(serie: readonly CagedMes[], mes): number | null` — `saldo(mes) / Σ saldo(1..mes) × 100`; `null` se o acumulado ≤ 0.
  - `variacaoMensal(atual: number, anterior: number | null): number | null` — `(atual − anterior) / |anterior| × 100`; `null` se `anterior` é `null` ou 0.
  - `saldoAnterior(geral, mes): number | null` — `mes > 1` → saldo de `mes − 1` na série (ou `null`); janeiro → `geral.dezembroAnterior`.
  - `type CagedEstadoPercentual = CagedEstado & { percentual: number }`; `percentuaisDosEstados(estados, saldoArea): CagedEstadoPercentual[] | null` — `null` quando `saldoArea ≤ 0`.
- Produces (`cagedCardState.ts`): `CAGED_CARD_DEPENDENCIES = { geralNumeros: ["ano", "mes", "area", "uf", "mun"], geralEstados: ["ano", "mes", "area", "uf"], geralSerie: ["ano", "area", "uf", "mun"] }`, `type CagedCardKey`, `type CagedCardStates`, `resolveCagedCardStates(status, current)`, `allCagedCards(state)`.

- [ ] **Step 1:** Testes com os números reais (série 2026 NE: saldos acima; admissões de agosto 352116, desligamentos 292760):
  - `participacaoNoAno(serie, 8)` ≈ `28.009` (`toBeCloseTo(28.01, 2)`); `variacaoMensal(59356, 19080)` ≈ `211.09`.
  - `variacaoMensal(10, -20)` → `150`; `variacaoMensal(10, 0)` e `(10, null)` → `null`.
  - `saldoAnterior({ ...geral, dezembroAnterior: -63345 }, 1)` → `-63345`.
  - Dezembro de 2025 (regressão): `percentuaisDosEstados(nove UFs negativas, -63345)` → `null`; `participacaoNoAno` com acumulado negativo → `null`.
  - `percentuaisDosEstados([{ sigla: "PE", saldo: 13428 }, …], 59356)[0].percentual` ≈ `22.62`.
  - `cagedNumeros(geral sem o mês 8, 8)` → `null`.
  - `resolveCagedCardStates({ failed: false, retrying: false, pending: { ...f, mes: 7 } }, f)` → `geralSerie: "ok"`, `geralNumeros: "stale"`; com `pending.mun = ["2611606"]` → `geralEstados: "ok"`.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** implementar. **Step 4:** `npx vitest run src/features/panels/caged` → PASS.
- [ ] **Step 5:** Commit `feat: calcula os números e o estado dos cards do painel do CAGED`.

### Task 7: Cards da Visão Geral

**Files:**

- Create: `src/components/CagedDashboard/cagedTexts.ts`, `cagedTheme.ts`, `CagedBigNumbers.tsx`, `CagedEstadosCards.tsx`, `CagedSeriesCards.tsx`, `CagedViews.tsx`, `CagedViews.test.tsx`
- Modify: `src/components/ProtoPanel/ProtoIcon.tsx` (cinco ícones)

**Interfaces:**

- Consumes: Tasks 1–6; `ProtoStatCards` (`variant="row"`), `ProtoCard`, `ProtoCardInfo`, `ProtoCardMenu`, `ProtoHBarChart`, `ProtoLineChart`, `ProtoColumnChart`, `ProtoCardNotice`, `useSvgChart`.
- Produces:

  - `cagedTexts.ts`: `CAGED_PANEL_ID = "caged"`, `CAGED_TITLE = "Cadastro Geral de Empregados e Desempregados (CAGED)"`, `CAGED_LEAD`, `CAGED_MACROTHEME = "Economia e Renda"`, `CAGED_SOURCE = "Fonte: Ministério do Trabalho e Emprego (MTE) · Data Nordeste"`, `CAGED_SAIBA_MAIS_TITLE = "Saiba mais sobre o CAGED"`, `CAGED_SAIBA_MAIS_SUMMARY`, `CAGED_SAIBA_MAIS_PARAGRAPHS`, `CAGED_CARD_TITLES`, `CAGED_INFO`, `CAGED_VALUE_LABEL = "Saldo de empregos"`, `CAGED_EM_PREPARACAO`. Textos literais do protótipo (`cgContent`, `CG_BN`, `renderCg`; ver a spec).
  - `cagedTheme.ts`: `CAGED_ICON: ProtoIconName = "usd"`, `CAGED_COLORS = { positivo, negativo, saldo, admissoes, desligamentos }` (Global Constraints), `corDoSaldo(value): string`.
  - Ícones novos no `PATHS_24`, com os traços do protótipo (números com zeros à direita limpos, `2.600` → `2.6`): `cagedAdmissoes` (`cgbag`), `cagedDesligamentos` (`cgdoc`), `cagedSaldo` (`cgbal`), `cagedParticipacao` (`cgbox`), `cagedVariacao` (`cgcal`). O `protoIconMarkup.test.ts` precisa continuar verde.
  - `cagedBigNumbers(numeros: CagedNumeros | null, caption: string): ProtoStatCell[]` (cinco células; `null` → valores `null`, que viram "—") e `<CagedBigNumbers numeros caption state onRetry />`.
  - `<CagedEstadosCards data place state onRetry />`: os dois rankings lado a lado (`grid-cols-2`, uma coluna até 1100 px, como `al-c` no protótipo), linhas com `corDoSaldo`; o percentual mostra `ProtoCardNotice` com "O saldo de <lugar> em <mês de ano> foi negativo; a participação percentual não se aplica." quando `percentuaisDosEstados` é `null`.
  - `<CagedFluxoCard data place state onRetry />` (linhas: admissões e desligamentos, `mesCurto` nas categorias) e `<CagedSaldoMensalCard … />` (colunas com `color: corDoSaldo(saldo)` por grupo), subtítulo `describeMeses`.
  - Subtítulo do card percentual: o do mês + " · % do saldo de <área>" ("Nordeste", "Semiárido"… pelo `areaLabel`), já que o divisor é a área inteira.
  - `CagedGeralView({ data, states, onRetry }: { data: CagedPanelData; states: CagedCardStates; onRetry: () => void })` e `CagedEmPreparacaoView()`. Sem depender do hook da Task 8: o dashboard passa `dashboard.states` e `dashboard.retry`.

- [ ] **Step 1:** `CagedViews.test.tsx` (Testing Library, dados fake de agosto de 2026):
  - mostra "352.116", "292.760", "59.356", "28,01%", "211,09%";
  - mostra "Pernambuco" e "22,62%";
  - com `estados` todos negativos e `saldoArea: -63345`, o card percentual mostra o aviso e nenhum `<rect>`;
  - `CagedEmPreparacaoView` mostra o texto de `CAGED_EM_PREPARACAO`.
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** implementar. **Step 4:** `npx vitest run src/components/CagedDashboard src/components/ProtoPanel` → PASS; `npm run lint`.
- [ ] **Step 5:** Commit `feat: adiciona os cards da visão geral do painel do CAGED`.

### Task 8: Dashboard, barra de filtros e abas

**Files:**

- Create: `src/components/CagedDashboard/useCagedDashboard.ts`, `CagedFilterBar.tsx`, `CagedDashboard.tsx`, `CagedDashboard.test.tsx`

**Interfaces:**

- Consumes: Tasks 1–7; `ProtoViewBar`, `ProtoTerritorialFilters` (`extraFields.afterYear` com `ProtoMesField`), `usePanelNavigation`, `usePendingFilters`, `useProtoRetry`, `useProtoSticky`, `useProtoCardMenuValue`, `ProtoVejaMais`.
- Produces: `useCagedDashboard(data, failed, loading)` → `{ tab, selectTab, selection, states, retry, pathname, share, changeFilters, changeTerritorial, reset }` (mesma forma do `useExportacaoDashboard`, sem seção); `type CagedDashboardModel`; `<CagedFilterBar data dashboard top stuck barRef />`; `<CagedDashboard data failed? loading? catalogHref macroTheme? updatedAt? />` com `ProtoToneContext` `pib`, `ProtoViewBar` com `CAGED_VISOES`, a barra, "Veja análise" (`analysis={null}` + `emptyText`), o painel da aba (`geral` → `CagedGeralView`; recorte vazio → aviso com "Ver Nordeste · agosto de 2026" que chama `reset`; `setor`/`demografia` → `CagedEmPreparacaoView`) e o botão do catálogo. Chips extras do menu: `["Mês: <mês>"]`.

- [ ] **Step 1:** `CagedDashboard.test.tsx` (mesmo esquema do `ExportacaoDashboard.test.tsx`, com os fakes de navegação dele):
  - renderiza as três abas, "Visão Geral" selecionada;
  - clicar em "Setor" mostra o aviso de preparação e chama `history.replaceState` com `?visao=setor`, sem navegar;
  - `cagedNumeros` nulo (fake sem o mês) mostra o aviso com o botão "Ver Nordeste · agosto de 2026";
  - `failed` mostra "Tentar de novo".
- [ ] **Step 2:** Rodar → FAIL. **Step 3:** implementar. **Step 4:** `npx vitest run src/components/CagedDashboard` → PASS; `npm run lint`.
- [ ] **Step 5:** Commit `feat: monta o painel do CAGED com abas e filtros`.

### Task 9: Rota, lista de demos, documentação e conferência

**Files:**

- Create: `src/app/demo/caged/page.tsx`, `src/app/demo/caged/loading.tsx`
- Modify: `src/features/experimental/panels.ts` (+ `panels.test.ts` se ele listar as entradas), `docs/README.md`

**Interfaces:**

- Consumes: tudo acima; `ProtoCover` (`tone="pib"`, `icon={CAGED_ICON}`), `ProtoSaibaMais`, `RelatedPanelsSection`, `loadDemoPanelContent`, `queryDataDb`.
- Produces: página no formato de `src/app/demo/exportacao/page.tsx` (`force-dynamic`, `robots: { index: false, follow: false }`, `loadCagedPeriodos` → `parseCagedFilters` → `loadCagedPanel`; erro → `console.error` com `event: "caged_demo_query_failed"` e `emptyCagedPanel` com `CAGED_FALLBACK_PERIODOS`); `loading.tsx` com `allCagedCards("loading")`; entrada `{ link: "/data-panel/caged", href: "/demo/caged" }` depois da Exportação.

- [ ] **Step 1:** Escrever a rota, o loading e a entrada da lista; `npm run build` → sem erro de tipo/rota.
- [ ] **Step 2:** Seção "CAGED" no `docs/README.md`, junto das outras demos: rota, fonte (MTE, Novo CAGED), `eco_caged.vw_caged_setor` (e as outras duas para as próximas abas), a armadilha do `ass_21`, `cd_mun` inteiro, as views só no gamma por enquanto (beta e prod mostram o erro até existirem — decisão de 03/12/2026), e a regra do divisor ≤ 0.
- [ ] **Step 3:** `npm run dev` com o túnel do gamma e conferir em `http://localhost:3000/demo/caged`, desktop (1440) e celular (393): os números da seção "Conferência" da spec em Nordeste · agosto de 2026; dezembro de 2025 com barras e colunas negativas e o aviso do percentual; janeiro de 2026 com a variação contra dezembro; um município pequeno sem movimentação; trocar o mês não esmaece as séries; trocar de aba não recarrega.
- [ ] **Step 4:** `npm run lint`, `npm test`, `npm run build` → verdes.
- [ ] **Step 5:** Commit `feat: publica o painel do CAGED em /demo/caged` e `docs: registra o painel do CAGED` (ou um só, se o Ezequias preferir).
