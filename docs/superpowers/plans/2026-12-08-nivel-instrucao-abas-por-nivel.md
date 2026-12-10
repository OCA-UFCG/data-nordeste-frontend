# Nível de instrução — abas por etapa: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generalizar a aba Ensino Superior do painel `/demo/nivel-de-instrucao` em uma aba por etapa (PR 1, sem mudança visual) e habilitar com ela as abas Sem Instrução, Ensino Fundamental e Ensino Médio (PR 2).

**Architecture:** Uma etapa é um `NivelKey` (`"sem" | "fund" | "medio" | "sup"`). O domínio ganha `NivelEtapaData` e `loadNivelEtapa(query, nivel, filters)`; textos e classes do mapa viram tabelas `Record<NivelKey, …>`; os cards recebem `nivel`. O Superior passa a ser "etapa + card de áreas" por um slot na coluna da direita.

**Tech Stack:** Next.js App Router, TypeScript, React, Tailwind v4, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-08-nivel-instrucao-abas-por-nivel-design.md`

## Global Constraints

- Base: branch `refact/nivel-instrucao-aba-por-nivel`, empilhada em `origin/feat/painel-nivel-instrucao` (PR #505), **sem upstream**. Nunca `git push` sem `-u origin <nossa-branch>`; nunca empurrar para `feat/painel-nivel-instrucao`.
- PR 1 = Tasks 1–5, sem mudança visual no Superior. PR 2 = Tasks 6–7, na branch `feat/nivel-instrucao-abas-do-meio` criada a partir da do PR 1.
- Commits: `<tipo>: <descrição no imperativo em português>`, tipos `feat|fix|refactor|test|docs|chore|revert`; sem `Co-Authored-By`; nunca `--no-verify`.
- `CLAUDE.md`: funções de 4 a 20 linhas, arquivos < 500 linhas, imports por `@/`, sem `any`, manter os comentários existentes (`INTENTIONAL:`, `WARNING:`, `DO NOT CHANGE:`), docstring com `@example` em função pública, linha em branco antes de `return` e de comentário.
- `DO NOT CHANGE:` de `NIVEL_COLUMN` continua: a aba vira `NivelKey` por mapa fixo, nunca pelo texto de `?visao=`.
- Títulos de Sem Instrução sempre com "sem instrução ou fundamental incompleto" (decisão de 08/12/2026).
- Testes com dublês nomeados (classes `*Fake`), nunca rede.
- Antes de cada PR: `npm run lint && npm test && npm run build`.

## Review Focus

1. **Escala invertida em Sem Instrução**: 60,0% cai em "45,1% a 60%" (`#DD7402`) e 60,1% em "Acima de 60%" (`#943D0C`); em Fundamental 10,0% é "Até 10%" (`#943D0C`). Teste na Task 2.
2. **Recorte com adultos, mas ninguém da etapa** (ex.: médio completo num município pequeno em 2000): o gráfico por idade avisa "Não há adultos com ensino médio completo em …", não "superior". Teste na Task 4.
3. **Recorte sem adultos numa aba do meio**: aviso + só o mapa, e "Ver Nordeste · 2022" mantém `?visao=medio`. Teste na Task 7.
4. **Uma aba do meio não paga a consulta das áreas**: `?visao=medio` não roda SQL com `area_formacao`. Teste na Task 1 (loader) e na Task 6 (página).
5. **Tooltip e cartaz do mapa falam da etapa certa**: `valueLabel` do mapa em Sem Instrução é "Adultos sem instrução ou fundamental incompleto". Teste na Task 4.

---

## PR 1 — refactor (Superior vira etapa, sem mudança visual)

### Task 1: Dados de uma etapa (`NivelEtapaData`, `loadNivelEtapa`)

**Files:**
- Create: `src/features/panels/nivelInstrucao/nivelInstrucaoEtapa.ts`, `src/features/panels/nivelInstrucao/nivelInstrucaoEtapa.test.ts`
- Create: `src/features/panels/nivelInstrucao/nivelDatabaseFake.ts` (o `NivelSuperiorDatabaseFake` de `nivelInstrucaoSuperior.test.ts:12-75`, movido e renomeado `NivelDatabaseFake`, com `RESUMO_NORDESTE`, `NORDESTE_2022`, `SALVADOR_2022` exportados)
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoSuperior.ts`, `nivelInstrucaoSuperior.test.ts` (importa o dublê)

**Interfaces:**
- Produces:
  - `type NivelEtapaData = TerritorialSelection & { resumo: NivelResumo | null; serie: NivelAno[]; mapa: NivelMapaMunicipio[]; estados: NivelEstado[]; corIdade: NivelFaixaShares[] }`
  - `emptyNivelEtapa(filters: TerritorialFilters): NivelEtapaData`
  - `loadNivelEtapaCards(query: SqlQuery, nivel: NivelKey, filters: TerritorialFilters): Promise<Omit<NivelEtapaData, keyof TerritorialSelection>>` — as cinco consultas em paralelo, filtros já resolvidos
  - `loadNivelEtapa(query: SqlQuery, nivel: NivelKey, requested: TerritorialFilters): Promise<NivelEtapaData>`
  - `NIVEL_ETAPA_ADULTOS: Record<NivelKey, string>` = `{ sem: "adultos sem instrução ou fundamental incompleto", fund: "adultos com fundamental completo", medio: "adultos com ensino médio completo", sup: "adultos com ensino superior completo" }` (frase da análise; os textos dos cards derivam dela)
  - `NivelInstrucaoSuperiorData = NivelEtapaData & { areas: NivelArea[] }` (mesmo nome de hoje)

- [ ] **Step 1: Escrever os testes que falham** em `nivelInstrucaoEtapa.test.ts`:
  - `"loadNivelEtapa reads the chosen level's column"`: com `NivelDatabaseFake`, `loadNivelEtapa(fake.query, "medio", NORDESTE_2022)`; `fake.callFor("SUM(medio) AS adultos")` existe; `fake.calls.some(c => c.sql.includes("area_formacao"))` é `false`; `result.resumo?.adultos` é 4494747 (vem do dublê).
  - `"emptyNivelEtapa keeps the filters and empties every card"`: `emptyNivelEtapa(NORDESTE_2022)` igual a `{ filters: NORDESTE_2022, ufs: [], municipios: [], resumo: null, serie: [], mapa: [], estados: [], corIdade: [] }`.
- [ ] **Step 2:** `npx vitest run src/features/panels/nivelInstrucao/nivelInstrucaoEtapa.test.ts` → FAIL (módulo não existe).
- [ ] **Step 3: Implementar** `nivelInstrucaoEtapa.ts`. `loadNivelInstrucaoSuperior` passa a ser `resolveTerritorialSelection` + `Promise.all([loadNivelEtapaCards(query, "sup", filters), loadAreas(query, filters)])` — uma rodada só, como hoje. `emptyNivelInstrucaoSuperior` = `{ ...emptyNivelEtapa(filters), areas: [] }`. Manter os comentários do tipo de dados do Superior (movê-los para `NivelEtapaData`, o das `areas` fica).
- [ ] **Step 4:** `npx vitest run src/features/panels/nivelInstrucao` → PASS (os testes do Superior seguem iguais, só com o dublê importado).
- [ ] **Step 5: Commit** — `refactor: separa os dados de uma etapa do nível de instrução`

### Task 2: Visão → etapa e classes do mapa por etapa

**Files:**
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoVisao.ts`, `nivelInstrucaoVisao.test.ts`
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoClasses.ts`, `nivelInstrucaoClasses.test.ts`

**Interfaces:**
- Produces:
  - `type NivelInstrucaoEtapaVisao = Exclude<NivelInstrucaoVisao, "geral">`
  - `NIVEL_VISAO_ETAPA: Record<NivelInstrucaoEtapaVisao, NivelKey>` = `{ sem: "sem", fund: "fund", medio: "medio", superior: "sup" }`
  - `NIVEL_MAP_CLASSES: Record<NivelKey, readonly QgisClass[]>` (substitui `NIVEL_SUPERIOR_MAP_CLASSES`)

- [ ] **Step 1: Testes que falham.**
  - `NIVEL_VISAO_ETAPA.superior` é `"sup"`, `.medio` é `"medio"`.
  - Classes com `classForValue` (já usado no teste atual), um `it` por etapa:
    - sem: 30,0 → "Até 30%" `#FFD65A`; 30,1 → "30,1% a 45%" `#FFBE20`; 60,0 → "45,1% a 60%" `#DD7402`; 60,1 → "Acima de 60%" `#943D0C`
    - fund: 10,0 → "Até 10%" `#943D0C`; 15,1 → "15,1% a 20%" `#FFBE20`; 20,1 → "Acima de 20%" `#FFD65A`
    - medio: 15,0 → "Até 15%" `#943D0C`; 20,0 → "15,1% a 20%" `#DD7402`; 30,1 → "Acima de 30%" `#FFD65A`
    - sup: os casos que o teste atual já tem, agora em `NIVEL_MAP_CLASSES.sup`
- [ ] **Step 2:** `npx vitest run src/features/panels/nivelInstrucao/nivelInstrucaoClasses.test.ts src/features/panels/nivelInstrucao/nivelInstrucaoVisao.test.ts` → FAIL.
- [ ] **Step 3: Implementar.** Limites `lower/upper` como no Superior (30/45/60/`MAX_PCT`; 10/15/20; 15/20/30). Manter o `INTENTIONAL:` do tom escuro e acrescentar: "Sem Instrução inverte (escuro = maior %), como o analfabetismo: ali mais é pior." `NIVEL_INSTRUCAO_VISOES` continua com as três desabilitadas neste PR.
- [ ] **Step 4:** mesmo comando → PASS.
- [ ] **Step 5: Commit** — `refactor: deixa as classes do mapa do nível de instrução por etapa`

### Task 3: Estados dos cards e "Veja análise" por etapa

**Files:**
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoCardState.ts`, `.test.ts`
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoAnalise.ts`, `.test.ts`

**Interfaces:**
- Consumes: `NivelEtapaData`, `NIVEL_ETAPA_ADULTOS` (Task 1)
- Produces:
  - `NivelEtapaCardStates = Record<"bigNumbers" | "serie" | "map" | "corIdade", PanelCardState>`; `resolveNivelEtapaCardStates(status, current): NivelEtapaCardStates`
  - `NivelSuperiorCardStates = NivelEtapaCardStates & { areas: PanelCardState }`; `resolveNivelSuperiorCardStates` (mesma assinatura) — dependências do Superior = `{ ...NIVEL_ETAPA_CARD_DEPENDENCIES, areas: [...] }`
  - `buildNivelEtapaAnalise(input: NivelAnaliseInput<NivelEtapaData>, nivel: NivelKey): PanelAnalysis | null` (substitui `buildNivelSuperiorAnalise`)

- [ ] **Step 1: Testes que falham.**
  - `resolveNivelEtapaCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie` é `"ok"` e não tem a chave `areas`.
  - Os testes de `buildNivelSuperiorAnalise` passam a chamar `buildNivelEtapaAnalise(input, "sup")` com as mesmas expectativas.
  - Novo: com `resumo: { adultos: 10_208_364, total: 34_529_135, pct: 29.56 }` e `nivel: "medio"`, `blocks[0].text` é `"Em 2022, o recorte selecionado (Nordeste) tinha 10.208.364 adultos com ensino médio completo, ou 30% do total."`
- [ ] **Step 2:** `npx vitest run src/features/panels/nivelInstrucao/nivelInstrucaoCardState.test.ts src/features/panels/nivelInstrucao/nivelInstrucaoAnalise.test.ts` → FAIL.
- [ ] **Step 3: Implementar.** O Panorama troca o literal "adultos com ensino superior completo" por `NIVEL_ETAPA_ADULTOS[nivel]`; o resto igual.
- [ ] **Step 4:** mesmo comando → PASS.
- [ ] **Step 5: Commit** — `refactor: generaliza os estados e a análise da aba de etapa`

### Task 4: Textos e cards por etapa

**Files:**
- Modify: `src/components/NivelInstrucaoDashboard/nivelInstrucaoTexts.ts`
- Rename: `nivelSuperiorCardProps.ts` → `nivelEtapaCardProps.ts`; `NivelSuperiorBigNumbers.tsx` → `NivelEtapaBigNumbers.tsx`; `NivelSuperiorCards.test.tsx` → `NivelEtapaCards.test.tsx` (usar `git mv`)
- Modify: `NivelSerieCard.tsx`, `NivelMapCard.tsx`, `NivelCorIdadeCard.tsx`, `NivelEmptyNotice.tsx`, `NivelAreasCard.tsx`

**Interfaces:**
- Consumes: `NivelEtapaData`, `NIVEL_ETAPA_ADULTOS` (Task 1), `NIVEL_MAP_CLASSES` (Task 2)
- Produces:
  - `type NivelEtapaTexts = { bigNumber: string; bigNumberInfo: string; bigNumberPct: string; serie: string; map: string; corIdade: string; valueLabel: string }`
  - `NIVEL_ETAPA_TEXTS: Record<NivelKey, NivelEtapaTexts>` — valores da tabela "Textos" do spec; `sup` com os títulos atuais de `NIVEL_SUPERIOR_CARD_TITLES`; `bigNumber` e `valueLabel` = `NIVEL_ETAPA_ADULTOS[nivel]` com inicial maiúscula
  - `NIVEL_ETAPA_CARD_INFO = { bigNumberPct, serie, map, corIdade }` (os ⓘ comuns de hoje); `NIVEL_AREAS_TEXTS = { title, info }` (as áreas)
  - `type NivelEtapaCardProps<Data extends NivelEtapaData = NivelEtapaData> = { nivel: NivelKey; data: Data; place: string; state: ProtoCardState; onRetry: () => void }`
  - `NivelEtapaBigNumbers`, `nivelEtapaBigNumbers(data, nivel)`, `NivelSerieCard`, `NivelMapCard`, `NivelCorIdadeCard` recebem `nivel`
  - `NivelSemEtapaNotice({ nivel, placeYear })` — "Não há {NIVEL_ETAPA_ADULTOS[nivel]} em **{placeYear}**." (substitui `NivelSemSuperiorNotice`)
  - O nome do cartaz do mapa = título do mapa em minúscula
- [ ] **Step 1: Testes que falham** em `NivelEtapaCards.test.tsx` (os atuais com `nivel="sup"`, e o texto `SEM_SUPERIOR` igual), mais:
  - `"paints the map with the level's own classes"`: `NivelMapCard` com `nivel="sem"` → `panelMapRenders.at(-1)?.classes` é `NIVEL_MAP_CLASSES.sem` e `valueLabel` é `"Adultos sem instrução ou fundamental incompleto"`.
  - `"names the level in the no-adults notice"`: `NivelCorIdadeCard` com `nivel="medio"` e `ROTEIRO_2000` → texto `"Não há adultos com ensino médio completo em Roteiro (AL) · 2000."`
  - `"titles the cards for the level"`: `nivelEtapaBigNumbers(SUPERIOR, "fund").map(c => c.label)` é `["Adultos com fundamental completo", "Percentual de adultos com fundamental completo"]`.
- [ ] **Step 2:** `npx vitest run src/components/NivelInstrucaoDashboard/NivelEtapaCards.test.tsx` → FAIL.
- [ ] **Step 3: Implementar.** Os cards trocam `NIVEL_SUPERIOR_*` por `NIVEL_ETAPA_TEXTS[nivel]` / `NIVEL_ETAPA_CARD_INFO`; `NivelAreasCard` usa `NivelEtapaCardProps<NivelInstrucaoSuperiorData>` e `NivelSemEtapaNotice nivel="sup"`. Manter os `INTENTIONAL:`/`WARNING:` de textos e cards (o `WARNING:` das áreas vai junto de `NIVEL_AREAS_TEXTS`).
- [ ] **Step 4:** `npx vitest run src/components/NivelInstrucaoDashboard` → PASS (o Dashboard ainda não compila se usar nomes antigos: ajustar só os imports necessários aqui; o layout vem na Task 5).
- [ ] **Step 5: Commit** — `refactor: deixa os cards da aba de etapa por nível`

### Task 5: Layout e dashboard da etapa (fecha o PR 1)

**Files:**
- Rename: `NivelSuperiorLayout.tsx` → `NivelEtapaLayout.tsx`
- Modify: `NivelInstrucaoDashboard.tsx`, `NivelInstrucaoDashboard.test.tsx`, `useNivelInstrucaoPanel.ts` (só o `@example`), `docs/README.md` (nomes citados, se houver)

**Interfaces:**
- Consumes: Tasks 1–4
- Produces:
  - `NivelEtapaGrids(props: NivelEtapaGridsProps)` e `NivelEtapaEmptyLayout`, com `NivelEtapaGridsProps = Omit<NivelEtapaCardProps, "state"> & { states: NivelEtapaCardStates; selection: TerritorialFilters; onFiltersChange: (f: TerritorialFilters) => void; belowCorIdade?: ReactNode }`
  - `NivelEtapaDashboard(props: NivelTabProps<NivelEtapaData> & { visao: NivelInstrucaoEtapaVisao; belowCorIdade?: ... })` — o Superior a usa com `<NivelAreasCard … />` em `belowCorIdade` e `resolveNivelSuperiorCardStates`

- [ ] **Step 1:** Os testes de `NivelInstrucaoDashboard.test.tsx` · Ensino Superior ficam como estão (são o critério de "sem mudança visual"); acrescentar `"stretches the race chart to the map without the areas slot"`: `NivelEtapaGrids` sem `belowCorIdade` renderiza um único card na coluna da direita (consulta por `getAllByRole("article")` dentro da coluna).
- [ ] **Step 2:** `npx vitest run src/components/NivelInstrucaoDashboard` → FAIL no teste novo.
- [ ] **Step 3: Implementar.** Coluna da direita: `NivelCorIdadeCard` + `belowCorIdade`; manter `STACK` e o comentário dela. O `NivelInstrucaoDashboard` continua despachando só `geral` e `superior` neste PR.
- [ ] **Step 4:** `npm run lint && npm test && npm run build` → tudo verde. `grep -rn "NivelSuperiorGrids\|NIVEL_SUPERIOR_CARD\|NivelSemSuperiorNotice\|nivelSuperiorCardProps" src` → nada.
- [ ] **Step 5: Conferência visual** (se o túnel do gamma estiver no ar: `DATA_DB_URL`, `DEMOS_HABILITADAS=1`): `/demo/nivel-de-instrucao?visao=superior` mostra 4.494.747 e 13%, e o card de áreas embaixo do gráfico por idade. Sem túnel, registrar no PR que só os testes conferiram.
- [ ] **Step 6: Commit** — `refactor: monta a aba Ensino Superior como uma aba de etapa`
- [ ] **Step 7: PR 1** (só quando o desenvolvedor pedir): `git push -u origin refact/nivel-instrucao-aba-por-nivel`; `gh pr create --base feat/painel-nivel-instrucao`; corpo com o porquê (spec), a lista de renomeações e "sem mudança visual".

## PR 2 — feat (habilita as três abas)

Criar `feat/nivel-instrucao-abas-do-meio` a partir de `refact/nivel-instrucao-aba-por-nivel` (`git switch -c … && git branch --unset-upstream`).

### Task 6: Abas habilitadas e carregamento por etapa

**Files:**
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoVisao.ts`, `.test.ts`
- Modify: `src/features/panels/nivelInstrucao/nivelInstrucaoTab.ts`, `.test.ts`
- Modify: `src/app/demo/nivel-de-instrucao/page.test.tsx`
- Modify: `src/components/NivelInstrucaoDashboard/NivelInstrucaoVisaoTabs.tsx` (comentário)

**Interfaces:**
- Consumes: `loadNivelEtapa`, `emptyNivelEtapa` (Task 1), `NIVEL_VISAO_ETAPA` (Task 2)
- Produces: `NivelInstrucaoTab` ganha `| { visao: "sem" | "fund" | "medio"; data: NivelEtapaData }`

- [ ] **Step 1: Testes que falham.**
  - Visão: `"tem as cinco abas do Figma, todas habilitadas"` (nenhuma com `disabled`); `parseNivelInstrucaoVisao({ visao: "medio" })` é `"medio"`; `{ visao: "sup" }` (desconhecida) é `"geral"`.
  - Tab: `loadNivelInstrucaoTab(fake.query, "fund", filters)` → `visao: "fund"`, roda `SUM(fund) AS adultos` e nenhuma SQL com `area_formacao`; `emptyNivelInstrucaoTab("sem", filters)` → `{ visao: "sem", data: emptyNivelEtapa(filters) }`.
  - Página: `"falls back to Geral for a disabled tab (?visao=medio)"` vira `"loads only the Médio tab for ?visao=medio"` (aba `medio`), e um novo `"falls back to Geral for an unknown tab (?visao=sup)"`.
- [ ] **Step 2:** `npx vitest run src/features/panels/nivelInstrucao src/app/demo/nivel-de-instrucao` → FAIL.
- [ ] **Step 3: Implementar.** Tirar `disabled`; trocar o `INTENTIONAL:` por um comentário que conte a ordem das entregas (#505: Geral e Superior; este PR: as três do meio). `loadNivelInstrucaoTab`/`emptyNivelInstrucaoTab`: `geral` → Geral; `superior` → Superior; demais → etapa via `NIVEL_VISAO_ETAPA` (função pequena por ramo, sem `if` aninhado). Atualizar "só Geral e Ensino Superior" nos comentários de `nivelInstrucaoTab.ts` e `NivelInstrucaoVisaoTabs.tsx`.
- [ ] **Step 4:** mesmo comando → PASS.
- [ ] **Step 5: Commit** — `feat: habilita as abas Sem Instrução, Fundamental e Médio do nível de instrução`

### Task 7: Dashboard das abas do meio, docs e conferência

**Files:**
- Modify: `src/components/NivelInstrucaoDashboard/NivelInstrucaoDashboard.tsx`, `NivelInstrucaoDashboard.test.tsx`
- Modify: `docs/README.md` (seção do painel de nível de instrução)

**Interfaces:**
- Consumes: `NivelEtapaDashboard` (Task 5), `NivelInstrucaoTab` (Task 6)

- [ ] **Step 1: Testes que falham** em `describe("NivelInstrucaoDashboard · etapas do meio")`, com um `NivelEtapaData` de Médio (Nordeste 2022: `resumo { adultos: 10_208_364, total: 34_529_135, pct: 29.56 }`, série 2.9/6.3/10.2 mi):
  - `"renders the Médio cards with the Nordeste numbers and no areas card"`: aparecem "10.208.364", "30%", o título "Série temporal do número de adultos com médio completo"; não aparece "Áreas de formação".
  - `"keeps ?visao=medio when a filter changes"` (mesmo padrão do teste do Superior).
  - `"without adults shows the notice and only the map; reset keeps ?visao=medio"`.
  - `"titles Sem Instrução with the full level name"`: aba `sem` → título do mapa "Percentual de adultos sem instrução ou fundamental incompleto".
- [ ] **Step 2:** `npx vitest run src/components/NivelInstrucaoDashboard/NivelInstrucaoDashboard.test.tsx` → FAIL.
- [ ] **Step 3: Implementar** o ramo das etapas em `NivelInstrucaoDashboard` (sem `belowCorIdade`, com `resolveNivelEtapaCardStates`). Atualizar `docs/README.md`: as três abas, a escala invertida de Sem Instrução e a decisão do título completo.
- [ ] **Step 4:** `npm run lint && npm test && npm run build` → tudo verde.
- [ ] **Step 5: Conferência no gamma** (túnel no ar): Nordeste · 2022 em `?visao=sem|fund|medio` mostra 15.410.166 / 45%, 4.415.858 / 13%, 10.208.364 / 30%; série 15,7·17,0·15,4 Mi, 1,9·3,5·4,4 Mi, 2,9·6,3·10,2 Mi; legenda do mapa com as classes da Task 2. Sem túnel, dizer isso no PR.
- [ ] **Step 6: Commit** — `feat: mostra as abas Sem Instrução, Fundamental e Médio do nível de instrução`
- [ ] **Step 7: PR 2** (só quando o desenvolvedor pedir), base `refact/nivel-instrucao-aba-por-nivel` enquanto o PR 1 não entrar. No corpo: os títulos de Sem Instrução diferem do Figma de propósito (avisar o design), e o "Dinâmica temporal" do Figma virou "Série temporal".
