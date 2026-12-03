# Aba "Visão por Unidade de Conservação": plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a aba "Visão por Unidade de Conservação" do painel demo de UCs
(desktop e mobile, Figma "Novos painéis"), com os dados de
`meio_ucs.vw_ucs`, pronta para entrar na página do painel.

**Architecture:** módulos puros em `src/features/panels/ucs/` (parâmetro da
URL, carga do banco, nome curto, formatos) e componentes cliente em
`src/components/UcDashboard/`. O `UcUnidadeDashboard` recebe
`{ data, failed, loading }` como o `IdhmDashboard` e cuida dos próprios
estados (pendente, erro, tentar de novo). Três peças compartilhadas ganham
opções opt-in (ícone, valor que quebra linha, resumo do celular).

**Tech Stack:** Next.js App Router, TypeScript, Tailwind v4, Vitest +
Testing Library, `pg` via `queryDataDb`.

**Spec:** `docs/superpowers/specs/2026-12-02-uc-por-unidade-design.md` (leia
inteiro antes da Task 1).

## Global Constraints

- Uma UC é `cd_cnuc`. Área e população são da UC, repetidas por município:
  sempre `DISTINCT ON (cd_cnuc)`, nunca `SUM`.
- Parâmetro da URL: `uc`, só dígitos (`/^\d+$/`). Trocar a UC muda só `uc` e
  preserva os outros parâmetros.
- UC padrão: a primeira das opções em ordem `localeCompare(…, "pt-BR", {
  sensitivity: "base" })`.
- Edição do CNUC: `UC_CNUC_EDICAO = 2025`. Censo: 2022.
- Tom `aridez`, ícone `ecoLeaf`, nome do painel "Unidades de Conservação",
  macrotema padrão "Meio Ambiente".
- Fonte das imagens baixadas (`UC_CARD_SOURCE`): "Cadastro Nacional de
  Unidades de Conservação (CNUC, 2025) e Censo Demográfico do IBGE (2022)".
- Sem linha "Fonte dos dados" (`ProtoPanelFooter` sem `source`). Sem "Veja
  análise" e sem "Veja mais".
- Cor das barras de população: `#1f290a`. Zebra da tabela: `#f4f3f4`.
- Mapa: só o estado "sem dado", com 560 px (desktop) e 340 px (≤ 700 px) de
  miolo. Sem tela cheia, sem baixar imagem e sem legenda.
- Valores de `ppgiri` aparecem como vêm (decisão (a) do PPGIRI).
- CLAUDE.md vale inteiro: funções de 4 a 20 linhas, imports por `@/`, nada de
  `any`, comentários explicam o PORQUÊ, sem `Co-Authored-By`, commits sem
  `--no-verify`.
- Commits: `<tipo>: <descrição no imperativo>` em português, com os tipos de
  `commitlint.config.mjs`.

## Review Focus

1. UC cujo `nm_uc` não começa pela categoria ("Arie Mangue de Santa Teresa",
   "Reserva Particular de Patrimônio Natural Quizanga"): o nome curto cai no
   nome inteiro ou tira a variante, nunca corta pela metade. Testado na Task 2.
2. `?uc=` com lixo (`abc`, array, código que não existe): a página abre na UC
   padrão, sem erro. Testado nas Tasks 1 e 6.
3. Valor de big number longo ("Reserva de Desenvolvimento Sustentável", biomas
   "Área Marinha, Caatinga, Mata Atlântica") a 410 px e a 345 px: quebra
   linha, sem vazar do card. Testado na Task 3 e conferido na tela na Task 6.
4. UC com `pop_total` 0 (297 UCs) e com total, mas sem a divisão (70 UCs):
   zero aparece como barra "0", e o que é nulo some com a frase. Testado na
   Task 2 e no card da Task 5.
5. Nomes repetidos ("RPPN Fazenda Boa Vista", 3 códigos): cada opção do
   combobox é distinguível. Testado na Task 2.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/features/panels/ucs/ucUnidadeParams.ts` | ler e escrever `uc` na URL |
| `src/features/panels/ucs/ucUnidadePanel.ts` | tipos, SQL, carga, painel vazio, UC padrão |
| `src/features/panels/ucs/ucNome.ts` | nome curto, sigla, rótulo curto, rótulos do combobox |
| `src/features/panels/ucs/ucFormat.ts` | área, biomas, linhas de população |
| `src/components/ProtoPanel/ProtoIcon.tsx` | + `ecoLeaf` |
| `src/components/ProtoPanel/ProtoStatCards.tsx`, `ProtoBigNumberCell.tsx` | + `ProtoStatCell.wrapValue` |
| `src/components/ProtoPanel/ProtoFilterBar.tsx` | + `phoneSummary` |
| `src/components/UcDashboard/ucUnidadeTexts.ts` | títulos, ⓘ, avisos, fonte |
| `src/components/UcDashboard/useUcUnidadePanel.ts` | navegação, pendente, estados, tentar de novo |
| `src/components/UcDashboard/useUcCardMenuValue.ts` | contexto do menu ⋮ |
| `src/components/UcDashboard/UcUnidadeFilterBar.tsx` | barra de filtros com o combobox |
| `src/components/UcDashboard/UcBigNumbers.tsx` | os seis big numbers |
| `src/components/UcDashboard/UcMapaCard.tsx` | delimitação em "sem dado" |
| `src/components/UcDashboard/UcInstrumentosCard.tsx` | tabela de instrumentos |
| `src/components/UcDashboard/UcPopulacaoCard.tsx` | barras de população |
| `src/components/UcDashboard/UcUnidadeDashboard.tsx` | monta a aba |
| `src/components/UcDashboard/ucTestFixtures.ts` | APA Aldeia-Beberibe para os testes |
| `docs/README.md` | seção nova da aba |

---

### Task 1: Parâmetro `uc` e carga do banco

**Files:**
- Create: `src/features/panels/ucs/ucUnidadeParams.ts`, `src/features/panels/ucs/ucUnidadeParams.test.ts`
- Create: `src/features/panels/ucs/ucUnidadePanel.ts`, `src/features/panels/ucs/ucUnidadePanel.test.ts`
- Commit junto: `docs/superpowers/specs/2026-12-02-uc-por-unidade-design.md` e este plano (commit `docs:` separado, antes do código)

**Interfaces:**
- Consumes: `SqlQuery`, `NumericCell`, `toNullableNumber` de `@/features/panels/territorialSql`
- Produces:
  ```ts
  // ucUnidadeParams.ts
  export const parseUcParam: (value: string | string[] | undefined) => string | null;
  export const withUcParam: (search: string, uc: string) => string; // "?…&uc=…"
  // ucUnidadePanel.ts
  export const UC_CNUC_EDICAO = 2025;
  export type UcOpcao = { cdCnuc: string; nome: string };
  export type UcUnidade = {
    cdCnuc: string; nome: string; ano: string; grupo: string; categoria: string;
    esfera: string; biomas: string; areaHa: number;
    popTotal: number | null; popIndigena: number | null; popQuilombola: number | null;
    ppgiri: string; planoManejo: string; atoLegal: string; conselhoGestor: string;
  };
  export type UcFilters = { uc: string };
  export type UcUnidadePanelData = { filters: UcFilters; opcoes: UcOpcao[]; unidade: UcUnidade | null };
  export const ucPadrao: (opcoes: readonly UcOpcao[]) => string; // "" sem opções
  export const emptyUcUnidadePanel: (uc: string | null) => UcUnidadePanelData;
  export const loadUcUnidadePanel: (query: SqlQuery, uc: string | null) => Promise<UcUnidadePanelData>;
  ```

- [ ] **Step 1: Commit da documentação**

```bash
git add docs/superpowers/specs/2026-12-02-uc-por-unidade-design.md docs/superpowers/plans/2026-12-02-uc-por-unidade.md
git commit -m "docs: registra o design e o plano da aba por unidade das UCs"
```

- [ ] **Step 2: Testes de `ucUnidadeParams`**

```ts
describe("parseUcParam", () => {
  it("accepts a numeric code", () => expect(parseUcParam("261928")).toBe("261928"));
  it("takes the first value of an array", () => expect(parseUcParam(["261928", "1"])).toBe("261928"));
  it.each([undefined, "", "abc", "26 19", "261928;"])("rejects %j", (value) =>
    expect(parseUcParam(value)).toBeNull());
});
describe("withUcParam", () => {
  it("keeps the other parameters", () =>
    expect(withUcParam("visao=unidade", "261928")).toBe("?visao=unidade&uc=261928"));
  it("replaces an existing uc", () =>
    expect(withUcParam("uc=1&visao=x", "2")).toBe("?uc=2&visao=x"));
});
```

- [ ] **Step 3: Testes de `loadUcUnidadePanel`**, com a classe nomeada
`UcDatabaseFake` (mesmo formato do `IdhmDatabaseFake`: `calls`, `query`,
`callFor(fragment)`). As linhas falsas trazem os valores do gamma como
strings, como o `pg` devolve `numeric`:
`{ cd_cnuc: "261928", nm_uc: "Área de Proteção Ambiental Aldeia-Beberibe", ano_uc: "2010", grupo_manejo: "Uso Sustentável", cat_manejo: "Área de Proteção Ambiental", esfera: "Estadual", biomas: "Mata Atlântica", area_ha: "31661.75", pop_total: "58818", pop_ind: "108", pop_quil: "5", ppgiri: "Sem informação", plano_manejo_1: "Portaria 166/2013 de 08/11/2013", ato_legal: "Decreto 34.692/2010 de 17/03/2010", doc_conselho: "Portaria 076/2018 de 08/06/2018" }`.
As opções: `Reserva Biológica Guaribas` (`"9"`), `Arie Mangue de Santa Teresa`
(`"5"`) e a APA (`"261928"`).

  - `it("sorts the options in pt-BR")`: `opcoes.map((o) => o.nome)` começa por
    "Área de Proteção Ambiental Aldeia-Beberibe", depois "Arie Mangue…" e
    depois "Reserva Biológica Guaribas".
  - `it("loads the requested unit with numbers parsed")`: com `uc = "261928"`,
    `unidade` iguala o objeto esperado (`areaHa: 31661.75`, `popTotal: 58818`,
    `popIndigena: 108`, `popQuilombola: 5`, `planoManejo: "Portaria 166/2013
    de 08/11/2013"`, `conselhoGestor: "Portaria 076/2018 de 08/06/2018"`).
    `callFor("WHERE cd_cnuc = $1").params` é `["261928"]`, e as duas SQL
    contêm `DISTINCT ON (cd_cnuc)`.
  - `it.each([null, "999"])("falls back to the first option for %j")`:
    `filters.uc` é `"261928"`, e o parâmetro da consulta da UC também.
  - `it("keeps missing populations as null")`: com `pop_total: null`,
    `pop_ind: null`, `pop_quil: null`, os três ficam `null`, não `0`.
  - `it("skips the unit query without options")`: sem opções, `unidade` é
    `null`, `filters.uc` é `""` e só uma consulta roda.
  - `it("builds an empty panel for the error state")`:
    `emptyUcUnidadePanel("261928")` dá `{ filters: { uc: "261928" }, opcoes:
    [], unidade: null }`, e `emptyUcUnidadePanel(null).filters.uc` é `""`.

- [ ] **Step 4: Rodar e ver falhar**

Run: `npx vitest run src/features/panels/ucs`
Expected: FAIL, os módulos não existem.

- [ ] **Step 5: Implementar os dois módulos**

SQL das opções: `SELECT DISTINCT ON (cd_cnuc) cd_cnuc, nm_uc FROM
meio_ucs.vw_ucs WHERE cd_cnuc IS NOT NULL ORDER BY cd_cnuc`. A ordem pt-BR é
feita no JS, porque a collation do banco não é garantida. SQL da UC: as
colunas da linha falsa, `WHERE cd_cnuc = $1 ORDER BY cd_cnuc`, com `LIMIT 1`
implícito no `DISTINCT ON`. Ponha um comentário `IMPORTANT:` no `DISTINCT ON`
explicando o anti-objetivo (repetição por município, nunca somar).
`withUcParam` usa `URLSearchParams.set`.

- [ ] **Step 6: Rodar e ver passar**

Run: `npx vitest run src/features/panels/ucs`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/features/panels/ucs
git commit -m "feat: adiciona a carga da aba por unidade das Unidades de Conservação"
```

---

### Task 2: Nome curto, sigla e formatos

**Files:**
- Create: `src/features/panels/ucs/ucNome.ts`, `src/features/panels/ucs/ucNome.test.ts`
- Create: `src/features/panels/ucs/ucFormat.ts`, `src/features/panels/ucs/ucFormat.test.ts`

**Interfaces:**
- Consumes: `UcOpcao`, `UcUnidade` (Task 1). `formatNumber`, `formatNumberCompact`, `capitalizeScale` de `@/features/panels/format`. `HBarRow` de `@/features/panels/hbarChart`.
- Produces:
  ```ts
  // ucNome.ts
  export const ucNomeCurto: (nome: string, categoria: string) => string;
  export const ucSigla: (categoria: string) => string | null;
  export const ucRotuloCurto: (uc: Pick<UcUnidade, "nome" | "categoria">) => string;
  export const ucOpcoesRotuladas: (opcoes: readonly UcOpcao[]) => { value: string; label: string }[];
  // ucFormat.ts
  export const UC_POPULACAO_COR = "#1f290a";
  export const formatUcArea: (hectares: number) => string;
  export const formatUcBiomas: (biomas: string) => string;
  export const ucPopulacaoRows: (uc: UcUnidade) => HBarRow[];
  export const ucPopulacaoFaltante: (uc: UcUnidade) => string | null;
  ```

- [ ] **Step 1: Testes de `ucNome`** (nomes reais do gamma, 02/12/2026)

```ts
it.each([
  ["Área de Proteção Ambiental Aldeia-Beberibe", "Área de Proteção Ambiental", "Aldeia-Beberibe"],
  ["Area de Proteção Ambiental de Jenipabu", "Área de Proteção Ambiental", "Jenipabu"],
  ["Arie Mangue de Santa Teresa", "Área de Relevante Interesse Ecológico", "Mangue de Santa Teresa"],
  ["Reserva Particular de Patrimônio Natural Quizanga", "Reserva Particular do Patrimônio Natural", "Quizanga"],
  ["Parque Estadual Alto do Cariri", "Parque", "Alto do Cariri"],
  ["Floresta Municipal Mata do Ronca", "Floresta", "Mata do Ronca"],
  ["Reserva Estadual de Desenvolvimento Sustentável Veredas do Acari", "Reserva de Desenvolvimento Sustentável", "Veredas do Acari"],
  ["Estação Ecologica Bita e Utinga", "Estação Ecológica", "Bita e Utinga"],
  ["Área de Proteção Ambiental da Foz do Rio das Preguiças - Pequenos Lençóis - Região Lagunar Adjacente", "Área de Proteção Ambiental", "Foz do Rio das Preguiças - Pequenos Lençóis - Região Lagunar Adjacente"],
  ["Mata do Junco", "Refúgio de Vida Silvestre", "Mata do Junco"],
])("ucNomeCurto(%j) is %j", (nome, categoria, curto) =>
  expect(ucNomeCurto(nome, categoria)).toBe(curto));
```
Mais:
  - `ucSigla("Área de Proteção Ambiental")` é `"APA"`. As nove siglas: APA,
    ARIE, RPPN, REVIS, MONA, ESEC, RESEX, REBIO, RDS. `ucSigla("Parque")` e
    `ucSigla("Floresta")` são `null`.
  - `ucRotuloCurto({ nome: "Área de Proteção Ambiental Aldeia-Beberibe",
    categoria: "Área de Proteção Ambiental" })` é `"APA Aldeia-Beberibe"`. Com
    "Parque Estadual Alto do Cariri" / "Parque", devolve o nome inteiro.
  - `ucOpcoesRotuladas` com os códigos 1389, 1391 ("…Fazenda Boa Vista") e
    261928 ("…Aldeia-Beberibe") dá os rótulos
    `"Reserva Particular do Patrimônio Natural Fazenda Boa Vista (CNUC 1389)"`,
    `"… (CNUC 1391)"` e o da APA sem sufixo. A ordem de entrada é mantida.

- [ ] **Step 2: Testes de `ucFormat`**

```ts
it.each([
  [31661.75, "31,7 Mil"], [1234567, "1,2 Mi"], [31.31, "31,3"], [0.45, "0,5"],
])("formatUcArea(%d) is %j", (ha, text) => expect(formatUcArea(ha)).toBe(text));
it("lists biomes with commas", () =>
  expect(formatUcBiomas("Área Marinha - Caatinga - Mata Atlântica")).toBe("Área Marinha, Caatinga, Mata Atlântica"));
```
  - `ucPopulacaoRows(aldeia)` dá `[{ label: "Total", value: 58818 }, {
    label: "Indígena", value: 108 }, { label: "Quilombola", value: 5 }]`, todos
    com `color: UC_POPULACAO_COR`. `ucPopulacaoFaltante(aldeia)` é `null`.
  - Com `popTotal: 0, popIndigena: 0, popQuilombola: 0`: três linhas de valor
    0. Zero é valor.
  - Com `popIndigena: null, popQuilombola: null`: só a linha Total, e a frase
    é "Sem dado de população indígena e quilombola para esta UC.". Só
    indígena nulo: "Sem dado de população indígena para esta UC.".
  - Com `popTotal: null`: `[]` (o card troca o gráfico pelo aviso, Task 5).

- [ ] **Step 3: Rodar e ver falhar**

Run: `npx vitest run src/features/panels/ucs`
Expected: FAIL nos dois arquivos novos.

- [ ] **Step 4: Implementar**

`ucNomeCurto`: compara sem acento e sem maiúsculas (`normalize("NFD")` sem
os diacríticos). Monta os prefixos a partir de `categoria` mais as variantes
de grafia vistas no banco: "Area…", "Arie", "Reserva Particular de
Patrimônio Natural", "Reserva Estadual de Desenvolvimento Sustentável". Para
Parque e Floresta, a categoria seguida de "Nacional", "Estadual", "Natural
Municipal", "Municipal" ou nada, o mais longo primeiro. Depois de tirar o
prefixo, tira um `de|da|do|das|dos` inicial. Se sobrar vazio ou nada casar,
devolve `nome`. `formatUcArea`: `capitalizeScale(formatNumberCompact(v, 1))`
a partir de 1.000. Abaixo disso, `formatNumber(v, 1)`.

- [ ] **Step 5: Rodar e ver passar**

Run: `npx vitest run src/features/panels/ucs`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/features/panels/ucs
git commit -m "feat: adiciona o nome curto e os formatos das Unidades de Conservação"
```

---

### Task 3: Opções nas peças compartilhadas

Antes de começar: `git fetch origin main` e `git log HEAD..origin/main --
src/components/ProtoPanel`. Se alguém já trouxe um ícone de folha ou uma
opção equivalente, use a dele e ajuste os Interfaces abaixo.

**Files:**
- Modify: `src/components/ProtoPanel/ProtoIcon.tsx` (+ `ecoLeaf` em `PATHS_24`)
- Modify: `src/components/ProtoPanel/protoIconMarkup.test.ts`
- Modify: `src/components/ProtoPanel/ProtoStatCards.tsx` (`ProtoStatCell`), `src/components/ProtoPanel/ProtoBigNumberCell.tsx` (`BigNumberValue`)
- Modify: `src/components/ProtoPanel/ProtoStatCards.test.tsx`
- Modify: `src/components/ProtoPanel/ProtoFilterBar.tsx` (`ProtoFilterBarProps`, `PhoneBrandSummary`), `src/components/ProtoPanel/ProtoFilterBar.test.tsx`

**Interfaces:**
- Produces:
  ```ts
  ProtoIconName // inclui "ecoLeaf"
  ProtoStatCell.wrapValue?: boolean
  ProtoFilterBarProps.phoneSummary?: { title: string; caption: string }
  ```

- [ ] **Step 1: Testes que falham**
  - `protoIconMarkup.test.ts`, `it("writes the filled eco leaf")`:
    `protoIconMarkup("ecoLeaf")` contém `fill="currentColor"` e
    `stroke="none"`.
  - `ProtoStatCards.test.tsx`, `it("wraps text values when wrapValue is set")`:
    a célula `{ label: "Categoria…", value: "Reserva Particular do
    Patrimônio Natural", wrapValue: true }` com `cellStyle="bigNumber"` tem o
    valor sem a classe `whitespace-nowrap`. A mesma célula sem `wrapValue`
    mantém a classe.
  - `ProtoFilterBar.test.tsx`, `it("shows the phone summary instead of brand and place")`:
    com `brand={{ icon: "ecoLeaf", title: "Unidades de Conservação" }}` e
    `phoneSummary={{ title: "APA Aldeia-Beberibe", caption: "Unidade de
    Conservação" }}`, o botão "Filtros selecionados…" contém os dois textos do
    `phoneSummary`, nessa ordem, e não contém o `summaryTitle`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/components/ProtoPanel`
Expected: FAIL nos três casos novos.

- [ ] **Step 3: Implementar**
  - `ecoLeaf`: o `<path>` do asset do Figma "Nest eco leaf" (viewBox 48;
    cópia em `/tmp/claude-1002/-home-ezequias-oca-data-nordeste-frontend/1757853c-6cff-4fe8-b725-b34dabb937fa/scratchpad/figma/assets/eco-leaf-bn.svg`;
    se sumiu, baixe de novo pelo `get_design_context` no nó `19425:201609`),
    com
    `transform="scale(0.5)"`, `fill="currentColor"` e `stroke="none"`. Um
    comentário diz que é o único ícone preenchido e por quê (desenho do
    Figma, não da lucide).
  - `wrapValue`: troca `whitespace-nowrap tabular-nums` por
    `text-balance break-words`. O cartão cresce para baixo, como diz a
    descrição do componente no Figma.
  - `phoneSummary`: quando existe, o `PhoneBrandSummary` mostra
    `phoneSummary.title` no `<b>` e `phoneSummary.caption` no `<small>`.

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/components/ProtoPanel`
Expected: PASS, inclusive os testes antigos.

- [ ] **Step 5: Commit**

```bash
git add src/components/ProtoPanel
git commit -m "feat: adiciona folha, valor em várias linhas e resumo do celular às peças dos painéis"
```

---

### Task 4: Textos, estado da aba, menu e barra de filtros

**Files:**
- Create: `src/components/UcDashboard/ucUnidadeTexts.ts`
- Create: `src/components/UcDashboard/useUcUnidadePanel.ts`
- Create: `src/components/UcDashboard/useUcCardMenuValue.ts`
- Create: `src/components/UcDashboard/UcUnidadeFilterBar.tsx`, `src/components/UcDashboard/UcUnidadeFilterBar.test.tsx`
- Create: `src/components/UcDashboard/ucTestFixtures.ts`

**Interfaces:**
- Consumes: Tasks 1 a 3. `usePanelNavigation` (`@/components/Panel/filters/useTerritorialNavigation`), `usePendingFilters`, `useProtoRetry`, `resolveDependentCardStates`, `ProtoFilterBar`, `MultiSelectCombobox`, `protoFieldLook`, `ProtoCardMenuContextValue`.
- Produces:
  ```ts
  // ucUnidadeTexts.ts
  export const UC_TITLE = "Unidades de Conservação";
  export const UC_MACROTHEME = "Meio Ambiente";
  export const UC_ICON = "ecoLeaf";
  export const UC_CARD_SOURCE: string;        // Global Constraints
  export const UC_BIG_NUMBER_INFO: Record<"area" | "ano" | "grupo" | "categoria" | "esfera" | "biomas", string>;
  export const UC_CARD_INFO: Record<"mapa" | "instrumentos" | "populacao", string>;
  // useUcUnidadePanel.ts
  export type UcCard = "bigNumbers" | "mapa" | "instrumentos" | "populacao";
  export const useUcUnidadePanel: (data: UcUnidadePanelData, status: { failed: boolean; loading: boolean }) => {
    pathname: string; search: string; selection: UcFilters;
    states: Record<UcCard, PanelCardState>;
    request: (next: UcFilters) => void; reset: () => void; retry: () => void;
  };
  // useUcCardMenuValue.ts
  export const useUcCardMenuValue: (data: UcUnidadePanelData, location: { pathname: string; search: string }, catalogHref: string | null) => ProtoCardMenuContextValue;
  // UcUnidadeFilterBar.tsx
  export const UcUnidadeFilterBar: (props: {
    data: UcUnidadePanelData; selection: UcFilters; disabled: boolean;
    onChange: (next: UcFilters) => void; onClear: () => void;
    top: number; stuck: boolean; barRef: Ref<HTMLDivElement>;
  }) => JSX.Element;
  // ucTestFixtures.ts
  export const ALDEIA_BEBERIBE: UcUnidade;                // valores da Task 1
  export const UC_OPCOES: UcOpcao[];                      // APA + "Arie Mangue de Santa Teresa" ("5")
  export const ucTestPanel: (overrides?: Partial<UcUnidade>) => UcUnidadePanelData;
  ```

- [ ] **Step 1: Teste da barra** (`UcUnidadeFilterBar.test.tsx`; os mocks de
`next/navigation` seguem o `ProtoFilterBar.test.tsx`)
  - `it("shows the selected unit in the combobox")`: o gatilho do combobox
    "Unidade de Conservação" mostra "Área de Proteção Ambiental
    Aldeia-Beberibe".
  - `it("asks for the picked unit")`: escolher "Arie Mangue de Santa Teresa"
    chama `onChange({ uc: "5" })`.
  - `it("disables Limpar filtros on the default unit")`: com a UC padrão,
    "Limpar filtros" fica desabilitado. Com `selection.uc = "5"`, fica
    habilitado e chama `onClear`.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/components/UcDashboard`
Expected: FAIL.

- [ ] **Step 3: Implementar**
  - `useUcUnidadePanel`: `search` vem de `useSearchParams().toString()`;
    `buildSearch = (f) => withUcParam(search, f.uc)` em `useCallback`, como
    no `useTerritorialPanel`. Os estados: `loading`, todos `"loading"`; fora
    disso, `resolveDependentCardStates({ failed, retrying, pending },
    data.filters, { bigNumbers: ["uc"], mapa: ["uc"], instrumentos: ["uc"],
    populacao: ["uc"] })`. `reset` pede `{ uc: ucPadrao(data.opcoes) }`.
  - `useUcCardMenuValue`: `share.path = pathname + withUcParam(search,
    data.filters.uc)`, `share.chips = [nome da UC]` (vazio sem UC),
    `imageSource: UC_CARD_SOURCE`, sem `poster`, porque não há mapa para
    baixar. Em `useMemo`.
  - `UcUnidadeFilterBar`: `ProtoFilterBar` com `brand={{ icon: UC_ICON,
    title: UC_TITLE }}`, `brandInBar`, `summaryTitle` = rótulo curto,
    `phoneSummary={{ title: ucRotuloCurto(uc), caption: "Unidade de
    Conservação" }}`. O campo é `MultiSelectCombobox` `single` `required`,
    `label="Unidade de Conservação"`, `plural="unidades de conservação"` e
    `options = ucOpcoesRotuladas(data.opcoes)`. No desktop, o visual vem de
    `protoFieldLook(false)`, com o campo a 440 px (Figma `19425:201602`) e um
    `<div className="flex-1" />` antes dele (o "Espaçador" do Figma). No
    `wide`, vem de `protoFieldLook(true)`.
  - Textos do ⓘ: uma ou duas frases cada, com base na Lei 9.985/2000 (SNUC),
    marcados no PR para o time revisar.

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/components/UcDashboard`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/UcDashboard
git commit -m "feat: adiciona o filtro e o estado da aba por unidade das UCs"
```

---

### Task 5: Os cards

**Files:**
- Create: `src/components/UcDashboard/UcBigNumbers.tsx`, `UcMapaCard.tsx`, `UcInstrumentosCard.tsx`, `UcPopulacaoCard.tsx`
- Create: `src/components/UcDashboard/UcCards.test.tsx`

**Interfaces:**
- Consumes: Tasks 1, 2 e 4. `ProtoStatCards`, `ProtoCard`, `ProtoCardNotice`, `ProtoCardInfo`, `ProtoCardMenu`, `useSvgChart`, `ProtoHBarChart`.
- Produces (cada um recebe `{ unidade: UcUnidade; state: PanelCardState; onRetry: () => void }`):
  `UcBigNumbers`, `UcMapaCard`, `UcInstrumentosCard`, `UcPopulacaoCard`.

- [ ] **Step 1: Testes (`UcCards.test.tsx`) com `ALDEIA_BEBERIBE`**
  - `it("shows the six big numbers of the unit")`: os valores "31,7 Mil",
    "2010", "Uso Sustentável", "Área de Proteção Ambiental", "Estadual" e
    "Mata Atlântica", e a legenda "Aldeia-Beberibe · 2025" seis vezes.
  - `it("keeps the map card on the no-data notice")`: o título "Delimitação
    territorial da Unidade de Conservação", o subtítulo "Área de Proteção
    Ambiental Aldeia-Beberibe" e o aviso "O contorno das Unidades de
    Conservação ainda não está disponível.". Nenhum botão "Tela cheia" ou
    "Baixar imagem".
  - `it("lists the management instruments in the Figma order")`: as linhas da
    tabela (`getAllByRole("row")` sem o cabeçalho) são, nesta ordem, "Programa
    Projeto Gestão Integrada e Reconhecimento Internacional" / "Sem
    informação", "Plano de Manejo" / "Portaria 166/2013 de 08/11/2013", "Lei
    de Criação" / "Decreto 34.692/2010 de 17/03/2010" e "Formação do Conselho
    Gestor" / "Portaria 076/2018 de 08/06/2018". O cabeçalho "Instrumento de
    Gestão" tem `aria-sort="descending"`.
  - `it("draws the population bars")`: "58.818", "108" e "5" aparecem.
  - `it("explains missing indigenous and quilombola counts")`: com
    `popIndigena: null, popQuilombola: null`, aparece a frase da Task 2 e não
    aparece "Indígena".
  - `it("replaces the chart when the population is missing")`: com
    `popTotal: null`, aparece "Sem dado de população para esta UC." e não
    aparece "Total".
  - `it("shows the retry button on error")`: com `state="error"`, cada card
    mostra "Tentar de novo".

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/components/UcDashboard/UcCards.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar** (medidas do Figma: `get_design_context` nos nós
`19425:201608`, `19425:201612`, `19425:201616` e `19425:201617`)
  - `UcBigNumbers`: `ProtoStatCards` `variant="trio"`,
    `cellStyle="bigNumber"`, ícone `UC_ICON` nas seis células e `wrapValue`
    nas quatro de texto (grupo, categoria, esfera, biomas). Legenda
    `${ucNomeCurto(...)} · ${UC_CNUC_EDICAO}`.
  - `UcMapaCard`: `ProtoCard` `kind="map"`, `subtitle={nome}`,
    `mobileSubtitle={`${curto} · CNUC ${UC_CNUC_EDICAO}`}`, `actions` só o
    `ProtoCardInfo`. O miolo é `h-[560px] max-[700px]:h-[340px]` com o
    `ProtoCardNotice tone="warn"` centrado.
  - `UcInstrumentosCard`: `ProtoCard` `kind="rank"`, `actions` com
    `ProtoCardInfo` e `ProtoCardMenu` sem `chart` (o HTML não se baixa, como
    no `RuaRankingCard`). Tabela `table-fixed`, colunas de 56% e 44% (333/594
    do Figma), texto 12/16, cabeçalho `font-medium` com borda `#dcdbdc`,
    linhas com `min-h` de 56 e borda `#efefef`, e zebra `#f4f3f4` nas linhas
    pares. Mobile: `mobileSubtitle` `${curto} · CNUC ${UC_CNUC_EDICAO}`.
  - `UcPopulacaoCard`: `ProtoCard` `kind="rank"` com `ProtoHBarChart`
    (`rows = ucPopulacaoRows`, `formatValue = formatNumber`,
    `valueLabel="Pessoas"`, `svgRef` do `useSvgChart`, `ProtoCardMenu` com
    `chart`). A frase de `ucPopulacaoFaltante` vai abaixo do gráfico, em 12 px
    cinza. `popTotal === null`: `ProtoCardNotice tone="warn"` no lugar do
    gráfico. `mobileSubtitle` `${curto} · Censo 2022`.

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/components/UcDashboard`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/UcDashboard
git commit -m "feat: adiciona os cards da aba por unidade das UCs"
```

---

### Task 6: A aba montada, verificação na tela e documentação

**Files:**
- Create: `src/components/UcDashboard/UcUnidadeDashboard.tsx`, `src/components/UcDashboard/UcUnidadeDashboard.test.tsx`
- Modify: `docs/README.md` (seção nova depois de "Sewage Panel Demo")
- Local, **sem commit**: `src/app/demo/uc-unidade-local/page.tsx` (rota de teste; apague antes do PR)

**Interfaces:**
- Consumes: tudo acima. `ProtoToneContext`, `protoToneStyle`, `PROTO_TEXT`, `WRAP`, `useProtoSticky`, `ProtoCardMenuContext`, `ProtoPanelFooter`.
- Produces:
  ```ts
  export const UcUnidadeDashboard: (props: {
    data: UcUnidadePanelData; failed?: boolean; loading?: boolean;
    catalogHref: string | null;
  }) => JSX.Element;
  ```
  É o que a página do painel (do colega ou nossa) renderiza na aba, com
  `data = await loadUcUnidadePanel(queryDataDb, parseUcParam(searchParams.uc))`
  e, na falha, `emptyUcUnidadePanel(...)` com `failed`, como no
  `src/app/demo/idhm/page.tsx`.

- [ ] **Step 1: Testes da aba**
  - `it("renders the Aldeia-Beberibe unit")`: com `ucTestPanel()`, aparecem o
    combobox com a APA, "31,7 Mil", a tabela e "58.818".
  - `it("dims every card while another unit loads")`: com a navegação
    pendente (mock de `useTransition` como nos testes do IDHM), escolher outra
    UC deixa os três `ProtoCard` (mapa, instrumentos, população) com
    `aria-busy="true"`.
  - `it("shows the error state on every card")`: com `failed`, "Tentar de
    novo" aparece nos cards.
  - `it("shows a notice when there is no unit at all")`: com `opcoes: []` e
    `unidade: null` (sem `failed`), aparece "Nenhuma Unidade de Conservação
    encontrada." no lugar dos cards.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npx vitest run src/components/UcDashboard/UcUnidadeDashboard.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implementar `UcUnidadeDashboard`**

O mesmo esqueleto do `IdhmDashboard`: `ProtoToneContext` `"aridez"`, a barra
de filtros com o `useProtoSticky`, o conteúdo em `${PROTO_TEXT} ${WRAP}` com
`protoToneStyle("aridez")` e `ProtoCardMenuContext`, e as linhas na ordem do
Figma. Linha A: os big numbers. Linha B: o mapa. Linha C: instrumentos e
população lado a lado, no mesmo grid do `PAIR_GRID` do `IdhmLayout` (uma
coluna até 700 px). Por fim, `ProtoPanelFooter catalogHref`.

- [ ] **Step 4: Rodar e ver passar**

Run: `npx vitest run src/components/UcDashboard`
Expected: PASS.

- [ ] **Step 5: Ver na tela contra o Figma**

Crie a rota local (sem commit) que renderiza `HubTemplate` > `UcUnidadeDashboard`
com a carga real. Com o túnel do gamma no ar, rode `npm run dev` e abra
`http://localhost:3000/demo/uc-unidade-local?uc=261928` a 1440 e a 393 px.
Compare com os screenshots do Figma (`19425:201578` e `19425:201701`). Os
números devem bater com a tabela da Task 1. Confira também:
`?uc=abc` (abre na UC padrão), uma UC com biomas longos, a "Reserva de
Desenvolvimento Sustentável" a 393 px e uma UC com `pop_total` nulo. Corrija o
que divergir no escopo da aba. O que já vinha das peças compartilhadas (por
exemplo, o valor de 28 px em vez dos 24 do Figma) fica anotado para o PR, sem
alterar.

- [ ] **Step 6: Documentar em `docs/README.md`**

Seção "Conservation Units Panel Demo: by-unit tab", no tom das outras: a
referência do Figma, a view e a repetição por município (`DISTINCT ON`), os
números da APA Aldeia-Beberibe, o mapa sem polígono (pendente com o time de
dados), o `ppgiri` repetido (avisado ao time de dados), a UC padrão, o
parâmetro `uc` e o contrato com a casca.

- [ ] **Step 7: Validação completa**

Run: `rm -rf src/app/demo/uc-unidade-local && npm run lint && npm test && npm run build`
Expected: lint sem erros, todos os testes passando e build ok.

- [ ] **Step 8: Commit**

```bash
git add src/components/UcDashboard docs/README.md
git commit -m "feat: monta a aba por unidade do painel de Unidades de Conservação"
```

Antes do PR: `git fetch origin main` de novo e combinar com o colega a casca
e o nome `uc` (spec, "Coordenação"). A aba só entra numa rota no PR que
monta a casca. A descrição do PR sinaliza: a linha "Fonte dos dados" que o
Figma mostra e a aba não tem (decisão de 30/11), os textos do ⓘ para revisão
e as duas pendências do time de dados (polígonos e `ppgiri`).
