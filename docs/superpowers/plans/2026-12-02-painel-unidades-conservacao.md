# Painel "Unidades de Conservação" (Visão geral) — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página `/demo/unidades-de-conservacao` com a aba "Visão geral" do
Figma (6 cards), dados reais de `meio_ucs.vw_ucs`, filtros Ano ("até o
ano"/Todos), Área, Estado, Município e Esfera.

**Architecture:** Domínio puro em `src/features/panels/conservacao/` (filtros
da URL, SQL com deduplicação por `cd_cnuc`, estado dos cards, conteúdo do
Contentful); componentes em `src/components/ConservacaoDashboard/` sobre o
`ProtoPanel`; o `ProtoTerritorialFilters` e o `useTerritorialPanel` ganham
extensões opcionais que não mudam os outros painéis. Molde: o painel de
esgotamento (`src/features/panels/esgotamento/`,
`src/components/EsgotamentoDashboard/`) — leia os dois antes de começar.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind v4, Vitest + Testing
Library, `pg` via `queryDataDb`.

**Spec:** `docs/superpowers/specs/2026-12-02-painel-unidades-conservacao-design.md`

## Global Constraints

- Branch `feat/painel-unidades-conservacao` a partir do `main`. Commits só
  quando o Paulo pedir, mensagens no formato do `CONTRIBUTING.md`/commitlint,
  **sem** `Co-Authored-By`, nunca `--no-verify`.
- Regra de dados: filtrar as linhas do recorte e **depois** deduplicar por
  `cd_cnuc` (`DISTINCT ON`), só então `COUNT`/`SUM`. Linhas com `cd_cnuc`
  nulo nunca entram nas contas.
- Ano = "até o ano": `ano_uc::int <= $n`; `ano = 0` (`CONSERVACAO_ALL_YEARS`)
  significa "Todos" e não filtra. Ano padrão: Todos.
- Esfera: só `"Federal" | "Estadual" | "Municipal"`; valor da URL fora disso
  vira "Todos". Nenhum texto da URL vai cru para o SQL.
- ⓘ com os textos do protótipo, em `CONSERVACAO_CARD_INFO` (chaves
  `total`, `area`, `acumulado`, `maiores`, `plano`, `integral`,
  `sustentavel`), copiados literalmente da spec ("Página" → "ⓘ").
- Texto da capa: `CONSERVACAO_LEAD` (texto da spec, literal), usado sempre —
  a página **não** troca pelo `abovePanelDescription` do Contentful.
- "Veja análise": `analysis={null}`, `emptyText="A análise deste painel ainda
  está em preparação."`.
- Tom `aridez` de `PROTO_TONES`; macrotema padrão "Meio Ambiente".
- Cores: acumulado `#596E1D`; área por UC `#758F21`; grupos `#596E1D`; plano
  de manejo Sim `#97B42E`, Não `#F5791A`, Sem informação `#7E797B`.
- Hectares compactos: `capitalizeScale(formatNumberCompact(v))` → "2,63 Mi",
  "823,83 Mil". Número de destaque da área: `formatNumber(v)` → "25.058.850".
- Código: funções de 4–20 linhas, arquivos < 500 linhas, `@/` nos imports,
  comentários WHY, logs JSON com `event`.

## Review Focus

1. UC que atravessa dois municípios escolhidos/da área conta 1 vez na
   contagem e na área → teste na Task 2.
2. Recorte sem nenhuma UC (município com `possui_uc = false`, ou Esfera +
   Ano que zeram) → aviso de sem dados com atalho para o padrão, sem cards
   quebrados → testes nas Tasks 2 e 6.
3. URL com `ano=1800`, `ano=abc` ou `esfera=<script>` → volta a Todos, sem ir
   ao SQL → teste na Task 1.
4. Painéis existentes com o `ProtoTerritorialFilters` sem as props novas → a
   barra renderiza igual (sem "Todos", sem campo extra) → teste na Task 4.
5. Nome de UC muito longo no celular → "…" e nome inteiro no tooltip, sem
   estourar o card → teste na Task 6 (rótulo inteiro no `aria-label`/tooltip).

---

### Task 1: Filtros da URL do painel

**Files:**
- Create: `src/features/panels/conservacao/conservacaoFilters.ts`
- Test: `src/features/panels/conservacao/conservacaoFilters.test.ts`

**Interfaces:**
- Produces:
  - `CONSERVACAO_ALL_YEARS = 0`
  - `CONSERVACAO_ESFERAS = ["Federal", "Estadual", "Municipal"] as const`;
    `type ConservacaoEsfera = (typeof CONSERVACAO_ESFERAS)[number]`
  - `type ConservacaoFilters = TerritorialFilters & { esfera?: ConservacaoEsfera }`
  - `CONSERVACAO_DEFAULT_FILTERS: ConservacaoFilters = { ano: 0, area: "nordeste" }`
  - `parseConservacaoFilters(params: SearchParams, years: readonly number[]): ConservacaoFilters`
    — `years` = anos válidos vindos do banco; ano fora deles → 0.
  - `buildConservacaoSearch(filters: ConservacaoFilters): string` — omite
    `ano` quando 0, `area` quando "nordeste", `esfera` quando ausente;
    `uf`/`mun` como `buildTerritorialSearch`.
  - `describeConservacaoYear(ano: number): string` → `"todos os anos"` /
    `"até 2010"`.

- [ ] **Step 1: Write the failing tests**

```ts
it("lê Todos quando não há ano ou o ano é inválido", () => {
  expect(parseConservacaoFilters({}, [2025, 2010]).ano).toBe(0);
  expect(parseConservacaoFilters({ ano: "1800" }, [2025, 2010]).ano).toBe(0);
  expect(parseConservacaoFilters({ ano: "abc" }, [2025]).ano).toBe(0);
  expect(parseConservacaoFilters({ ano: "2010" }, [2025, 2010]).ano).toBe(2010);
});
it("aceita só as três esferas", () => {
  expect(parseConservacaoFilters({ esfera: "Federal" }, []).esfera).toBe("Federal");
  expect(parseConservacaoFilters({ esfera: "<script>" }, []).esfera).toBeUndefined();
});
it("mantém área, uf e mun como o filtro territorial", () => {
  expect(parseConservacaoFilters({ area: "caatinga", uf: "PE", mun: "2611606" }, []))
    .toEqual({ ano: 0, area: "caatinga", uf: ["PE"], mun: ["2611606"] });
});
it("monta a URL só com o que difere do padrão", () => {
  expect(buildConservacaoSearch({ ano: 0, area: "nordeste" })).toBe("");
  expect(buildConservacaoSearch({ ano: 2010, area: "nordeste", esfera: "Estadual" }))
    .toBe("?ano=2010&esfera=Estadual");
});
it("descreve o ano", () => {
  expect(describeConservacaoYear(0)).toBe("todos os anos");
  expect(describeConservacaoYear(2010)).toBe("até 2010");
});
```

- [ ] **Step 2: Run** `npx vitest run src/features/panels/conservacao/conservacaoFilters.test.ts` — Expected: FAIL (módulo não existe).
- [ ] **Step 3: Implement** reaproveitando `parseTerritorialFilters` para área/uf/mun (passe um `YearRange` qualquer e sobrescreva `ano`) e `buildTerritorialSearch` para uf/mun; nada de copiar o parse de códigos.
- [ ] **Step 4: Run** o mesmo comando — Expected: PASS.

### Task 2: Consultas e montagem do painel

**Files:**
- Create: `src/features/panels/conservacao/conservacaoPanel.ts`
- Test: `src/features/panels/conservacao/conservacaoPanel.test.ts`

**Interfaces:**
- Consumes: Task 1 (`ConservacaoFilters`, `CONSERVACAO_ALL_YEARS`);
  `resolveTerritorialSelection`, `buildTerritorialWhere`, `SqlQuery`,
  `toNumber` de `@/features/panels/territorialSql`/`territorialOptions`.
- Produces:
  - `type ConservacaoBar = { label: string; areaHa: number }`
  - `type ConservacaoPlano = { sim: number; nao: number; semInfo: number }`
  - `type ConservacaoPanelData = Omit<TerritorialSelection, "filters"> & {
      filters: ConservacaoFilters; anos: number[];
      resumo: { total: number; areaHa: number } | null;
      acumulado: { ano: number; areaHa: number }[];
      maiores: ConservacaoBar[]; plano: ConservacaoPlano;
      integral: ConservacaoBar[]; sustentavel: ConservacaoBar[] }`
  - `CONSERVACAO_MAIORES_SIZE = 15`
  - `emptyConservacaoPanel(filters: ConservacaoFilters): ConservacaoPanelData`
  - `loadConservacaoAnos(query: SqlQuery): Promise<number[]>` — anos com
    criação, do mais recente ao mais antigo (a página usa para validar a URL).
  - `loadConservacaoPanel(query: SqlQuery, requested: ConservacaoFilters): Promise<ConservacaoPanelData>`

Decisões que o teste fixa:
- **View base** (comentário DO NOT CHANGE explicando o grão UC × município):
  subconsulta sobre `meio_ucs.vw_ucs` expondo `cd_mun`, `sigla_uf` (de
  `RIGHT(mun_uf, 3)` sem o ")" — ou prefixo IBGE; escolha e teste),
  `estado AS estado_uf`, `mun_uf AS municipio_uf`, as quatro áreas,
  `0 AS ano` (só para `resolveTerritorialSelection`, que filtra `ano = $n`:
  chame-o com `ano: 0` e devolva o ano pedido nos filtros), e as colunas da UC.
- **Where:** `buildTerritorialWhere({ ...filters, ano: 0 }, { byYear: false, byMunicipality })`
  + `cd_cnuc IS NOT NULL` + `ano_uc::int <= $k` (se ano ≠ 0) + `esfera = $k`
  (se houver), em `buildConservacaoWhere(filters, { byYear, byMunicipality })`.
- **Deduplicação:** CTE `ucs AS (SELECT DISTINCT ON (cd_cnuc) cd_cnuc, nm_uc,
  ano_uc, area_ha, grupo_manejo, cat_manejo, plano_manejo FROM <view> WHERE …)`;
  todo card lê de `ucs`.
- **Acumulado:** ignora o Ano; `SUM(area_ha)` por `ano_uc` e soma corrida em
  TS; uma entrada por ano de `primeiro` a `último` (anos sem criação repetem o
  valor anterior), para o eixo ser proporcional ao tempo.
- **Resumo null** quando `COUNT = 0` (vira o aviso de sem dados).
- `maiores`: `ORDER BY area_ha DESC, nm_uc LIMIT 15`. Grupos: `GROUP BY
  cat_manejo` filtrando `grupo_manejo = 'Proteção Integral'` /
  `'Uso Sustentável'` (literais), `ORDER BY SUM DESC`.
- `plano`: `COUNT(*) FILTER (WHERE plano_manejo = 'Sim'|'Não'|'Sem informação')`.

- [ ] **Step 1: Write the failing tests** com uma classe nomeada
  `ConservacaoQueryFake` (molde: o `SqlQuery` falso de
  `esgotamentoPanel.test.ts`) que guarda SQL/params e devolve linhas por
  trecho de SQL. Casos:
  - `"conta e soma cada UC uma vez"`: o SQL do resumo contém
    `DISTINCT ON (cd_cnuc)` e `cd_cnuc IS NOT NULL`, e o resumo com a linha
    `{ total: "738", area_ha: "25058850.15" }` vira `{ total: 738, areaHa: 25058850.15 }`.
  - `"filtra até o ano e pela esfera"`: com `{ ano: 2010, esfera: "Estadual" }`
    os params contêm `2010` e `"Estadual"` e o SQL contém `ano_uc::int <=`;
    com `ano: 0` o SQL não contém `ano_uc::int <=`.
  - `"o acumulado ignora o Ano e preenche os anos sem criação"`: linhas
    `[{ano_uc:"1946", area:"70000"},{ano_uc:"1948", area:"30000"}]` →
    `[{ano:1946,areaHa:70000},{ano:1947,areaHa:70000},{ano:1948,areaHa:100000}]`
    e o SQL do acumulado não tem `ano_uc::int <=` mesmo com `ano: 2010`.
  - `"monta grupos e plano como o Figma"`: linhas do Nordeste da spec
    (Parque 3782170.88 …; Sim 140, Não 473, Sem informação 125) saem na ordem
    e com os números da spec.
  - `"recorte sem UC devolve resumo null e listas vazias"`.
  - `"devolve o ano pedido, não o 0 usado nas opções"`.
- [ ] **Step 2: Run** `npx vitest run src/features/panels/conservacao/conservacaoPanel.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** os tipos e funções acima; um loader por card,
  todos em `Promise.all` depois do `resolveTerritorialSelection`. Comentário
  junto do SQL: `area_ha` é a área inteira da UC (ver spec, "Dados").
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Conferir no banco** (túnel ativo): um script de uso único em
  scratchpad chamando `loadConservacaoPanel` com o `pg` e os filtros padrão
  deve dar 738 / 25.058.850,15 / plano 140-473-125. Não versionar o script.

### Task 3: Estado dos cards e conteúdo do Contentful

**Files:**
- Create: `src/features/panels/conservacao/conservacaoCardState.ts`,
  `conservacaoContent.ts`
- Test: `src/features/panels/conservacao/conservacaoCardState.test.ts`

**Interfaces:**
- Produces: `resolveConservacaoCardStates(status: PanelLoadRequest<ConservacaoFilters>, current: ConservacaoFilters): Record<"bigNumbers"|"acumulado"|"maiores"|"plano"|"integral"|"sustentavel", PanelCardState>`;
  `loadConservacaoPanelContent(): Promise<PanelContent | null>` =
  `loadDemoPanelContent("unidades_conservacao")`.
- Dependências: todas `["area","uf","mun","esfera","ano"]`, exceto
  `acumulado: ["area","uf","mun","esfera"]`.

- [ ] **Step 1: Test** `"trocar só o Ano não esmaece o acumulado"` (pending
  com `ano: 2010` → `acumulado` "ok", `bigNumbers` diferente de "ok") e
  `"trocar a Esfera esmaece todos"`.
- [ ] **Step 2: Run** `npx vitest run src/features/panels/conservacao` — FAIL.
- [ ] **Step 3: Implement** no molde de `esgotamentoCardState.ts`. Confira no
  Contentful (ou via `npm run dev`) que a entrada `unidades_conservacao`
  existe; se não, deixe o comentário dizendo que a página cai nos textos
  padrão.
- [ ] **Step 4: Run** — PASS.

### Task 4: Extensões compartilhadas dos filtros

**Files:**
- Modify: `src/components/ProtoPanel/ProtoTerritorialFilters.tsx`
- Modify: `src/components/ProtoPanel/useTerritorialPanel.ts`
- Test: `src/components/ProtoPanel/ProtoTerritorialFilters.test.tsx`

**Interfaces:**
- Produces (todas opcionais; sem elas, nada muda):
  - `ProtoTerritorialFilters` props `allYearsLabel?: string` (põe a opção de
    valor `"0"` e esse rótulo no topo do Ano; o campo aparece mesmo com
    `years` vazio se houver `allYearsLabel`), `extraFields?: (look: ComboboxLook) => ReactNode`
    (renderizado depois do Município, na barra e na folha, recebendo o
    `placeLook`), `summaryTitle?: string` (substitui o
    `describeTerritorialSelection` no resumo do celular).
  - `onChange` passa a aceitar o filtro estendido: torne `FieldsProps` e o
    componente genéricos em `<F extends TerritorialFilters>` (`data:
    Omit<TerritorialSelection,"filters"> & { filters: F }`, `onChange: (f: F) => void`),
    sempre espalhando `...filters` para a Esfera sobreviver à troca de lugar.
  - `useTerritorialPanel<Card, F extends TerritorialFilters = TerritorialFilters>`
    com opções novas `buildSearch?: (f: F) => string` e `defaults?: F`
    (padrão: `buildTerritorialSearch(f, range)` e `defaultTerritorialFilters(range)`).

- [ ] **Step 1: Tests**:
  `"sem allYearsLabel o Ano não tem Todos"` (render como o PIB; a lista de
  opções do Ano não contém "Todos"); `"com allYearsLabel escolher Todos manda ano 0"`;
  `"extraFields aparece na barra e na folha"`; `"trocar o Estado mantém campos extras do filtro"`
  (`onChange` recebe `esfera` intacta).
- [ ] **Step 2: Run** `npx vitest run src/components/ProtoPanel` — os novos
  FAIL, os antigos PASS.
- [ ] **Step 3: Implement.** Mantenha os comentários INTENTIONAL existentes.
- [ ] **Step 4: Run** `npx vitest run src/components` — tudo PASS (prova que
  os outros painéis não mudaram).

### Task 5: Ícone `leaf`

**Files:** Modify `src/components/ProtoPanel/ProtoIcon.tsx`; Test `ProtoIcon.test.tsx`.

- [ ] **Step 1: Test** `"desenha a folha"`: `<ProtoIcon name="leaf" />` renderiza um `path` com
  `d="M20 4C9 4 4 9 4 15a5 5 0 0 0 5 5c6 0 11-5 11-16zM4 20c3-6 7-9 11-11"` (o `IC.ucleaf` do protótipo).
- [ ] **Step 2: Run** `npx vitest run src/components/ProtoPanel/ProtoIcon.test.tsx` — FAIL.
- [ ] **Step 3: Implement** a entrada `leaf` (traço 24×24, como os outros).
- [ ] **Step 4: Run** — PASS.

### Task 6: Componentes do painel

**Files (Create, em `src/components/ConservacaoDashboard/`):**
- `conservacaoTexts.ts` — `CONSERVACAO_LEAD`, títulos, rótulos,
  `CONSERVACAO_CARD_INFO`, fonte, Saiba mais (textos do `ucContent()` do
  protótipo e da spec), `CONSERVACAO_EMPTY_ANALYSIS`.
- `conservacaoTheme.ts` — `CONSERVACAO_MACROTHEME = "Meio Ambiente"`, tom
  `"aridez"`, cores da seção Global Constraints, `formatHectares`.
- `ConservacaoViewTabs.tsx` — `role="tablist"`; "Visão geral"
  `aria-selected="true"`; "Visão por Unidade de Conservação"
  `aria-disabled="true"`, sem `onClick`. Visual do Figma (sublinhado no tom).
- `ConservacaoBigNumbers.tsx` — `ProtoStatCards variant="pair"`, ícone `leaf`, `info` de `CONSERVACAO_CARD_INFO`.
- `ConservacaoAcumuladoCard.tsx` — `ProtoLineChart`, eixo "Mi", subtítulo
  `"{lugar} · em hectares, {primeiro} a {último}"`.
- `ConservacaoBarCard.tsx` — **um** card de barras para Área por UC e os dois
  grupos (props: título, linhas, cor, `scroll?: boolean`); com `scroll`, o
  corpo rola com `max-h-[360px]` (340 no celular).
- `ConservacaoPlanoCard.tsx` — `ProtoDonutChart`, furo "N unidades", legenda
  "Sim 140 (18,97%)".
- `ConservacaoLayout.tsx` — grade da spec; uma coluna abaixo de 1000 px; aviso de sem dados.
- `ConservacaoDashboard.tsx` — liga `useTerritorialPanel` (com
  `buildSearch`/`defaults` da Task 1), `ProtoTerritorialFilters` (com
  `allYearsLabel="Todos"`, `extraFields` da Esfera com "Todos" + as três,
  `summaryTitle` com `describeConservacaoYear`), abas, cards, `ProtoVejaMais`, `ProtoPanelFooter`.
- `ConservacaoPageFrame.tsx` — capa, como `EsgotamentoPageFrame`.
- Tests: `ConservacaoDashboard.test.tsx`, `ConservacaoCards.test.tsx`.

**Interfaces:**
- Consumes: Tasks 1–5.
- Produces: `ConservacaoDashboard({ data, failed, catalogHref, macroTheme, updatedAt, loading? })`
  e `ConservacaoPageFrame({ macroTheme, lead, updatedAt, children })`, com as
  mesmas props dos equivalentes do esgotamento.

- [ ] **Step 1: Tests** no molde de `EsgotamentoDashboard.test.tsx`/`EsgotamentoCards.test.tsx`:
  `"renderiza os seis cards do Figma"` (títulos exatos da spec);
  `"mostra 738 e 25.058.850 nos números de destaque"`;
  `"subtítulo diz todos os anos e, com ano, até o ano"`;
  `"aba por unidade fica desabilitada"`;
  `"erro mostra Tentar de novo"`; `"sem UC mostra o aviso com atalho para o padrão"`;
  `"Veja análise abre com o texto em preparação"`;
  `"o ⓘ do acumulado mostra o texto do protótipo"`;
  `"nome longo de UC aparece inteiro no tooltip"`.
- [ ] **Step 2: Run** `npx vitest run src/components/ConservacaoDashboard` — FAIL.
- [ ] **Step 3: Implement** os arquivos acima, copiando a ligação do
  esgotamento e não a lógica (filtros, estado e SQL já estão no domínio).
- [ ] **Step 4: Run** — PASS.

### Task 7: Página, lista de demos e documentação

**Files:**
- Create: `src/app/demo/unidades-de-conservacao/page.tsx`, `loading.tsx`
- Modify: `src/features/experimental/panels.ts` (+ `panels.test.ts`),
  `docs/README.md`

**Interfaces:** Consumes Tasks 1–3 e 6.

- [ ] **Step 1: Test** em `panels.test.ts`: a entrada
  `{ link: "/data-panel/unidades_conservacao", href: "/demo/unidades-de-conservacao" }` está no fim.
- [ ] **Step 2: Run** `npx vitest run src/features/experimental` — FAIL.
- [ ] **Step 3: Implement** a página no molde de
  `src/app/demo/esgotamento-sanitario/page.tsx`: `loadConservacaoAnos` →
  `parseConservacaoFilters(params, anos)` → `loadConservacaoPanel`; a capa
  recebe `lead={CONSERVACAO_LEAD}` (comentário INTENTIONAL: decisão de 02/12,
  não usa o `abovePanelDescription`); falha
  (inclusive dos anos) loga `{ event: "conservacao_demo_query_failed", filters, message }`
  e usa `emptyConservacaoPanel`; metadata com `buildMetadata` e `robots: noindex`;
  `loading.tsx` com todos os cards em esqueleto. README: o painel na lista de
  demos, a deduplicação por `cd_cnuc`, a ressalva da área inteira e a aba
  "por unidade" pendente.
- [ ] **Step 4: Run** `npx vitest run src/features/experimental` — PASS.

### Task 8: Validação final

- [ ] `npm run lint` — sem erros.
- [ ] `npm test` — tudo PASS.
- [ ] `npm run build` — sem erros de tipo/rota.
- [ ] `npm run dev` e abrir `/demo/unidades-de-conservacao` em 1440 e 393 px,
  comparando com os screenshots do Figma (`22:2400`, `22:2532`): totais,
  ordem dos cards, aba desabilitada, carrossel dos números e folha de filtros
  no celular, Ano "Todos" e Esfera funcionando.
- [ ] Resumo da mudança em formato de descrição de PR para o Paulo conferir.
