# Perfil demográfico: ajustes do feedback dos painéis, plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar no `/demo/perfil-demografico` os itens 3 a 9 do feedback "Perfil demográfico" (textos dos ⓘ, ranking municipal, Veja análise, Saiba mais) e deixar pronto o passo de geodados dos itens 1 e 2, que dependem do time de dados.

**Architecture:** Itens 3, 6 e 7 mudam textos em `perfilTexts.ts`. Os ⓘ com dois parágrafos passam a ser listas de strings, que um componente novo, `ProtoInfoParagraphs`, renderiza como `<p>`. Os itens 4 e 5 seguem o precedente do `RuaRankingCard`: o card ignora o Município do filtro, e o subtítulo usa `dropSelectedMunicipios`. O item 8 troca o sufixo de `trajetoriaBlock`, e o item 9 passa a prop `alwaysOpen`, que já existe, ao `ProtoSaibaMais`. Os itens 1 e 2 são erro no `demografia.qgz` do time de dados. Pelo invariante "The map does not correct data" (`docs/README.md:567`), não há mudança de código para eles. Depois que o `.qgz` corrigido chegar, a Task 5 refaz os geodados e atualiza as notas.

**Tech Stack:** Next.js App Router, TypeScript, React, Tailwind v4, Vitest + Testing Library.

**Spec:** `/home/ezequias/Downloads/Feedback - painéis.md` (documento de feedback, fora do repositório; os textos exatos estão copiados em Global Constraints).

## Global Constraints

- Branch `fix/perfil-demografico-feedback` a partir de `origin/main` (`1401216a`). As mudanças locais em `AGENTS.md` e `next-env.d.ts` não entram em nenhum commit.
- Commits: `<tipo>: <descrição no imperativo em português>`, com tipos `feat|fix|refactor|test|docs|chore|revert`. Sem `Co-Authored-By` e nunca com `--no-verify`.
- `CLAUDE.md`: funções de 4 a 20 linhas, imports por `@/`, sem `any`, docstring com `@example` em componente ou função pública, linha em branco antes de `return` e de comentário. Os comentários existentes ficam; só se corrige o nome do card quando ele mudar.
- Os itens 1 e 2 não se corrigem no frontend: nada em `PerfilPorteMapCard`, `qgisPaint.ts` ou `classHighlight.ts` muda nas Tasks 1 a 4.
- Título novo do card: `Ranking municipal`.
- ⓘ da pirâmide (`PERFIL_PIRAMIDE_INFO`, um parágrafo):
  `Distribuição da população residente por faixa etária e sexo no território e no ano selecionados. As faixas etárias têm intervalos de 10 anos até os 79 anos. A última reúne pessoas de 80 anos ou mais. Passe o mouse ou toque em uma faixa para consultar os percentuais de mulheres e de homens dentro daquele grupo etário.`
- ⓘ do Ranking municipal (`PERFIL_MUNICIPIOS_INFO`, dois parágrafos):
  1. `Número de habitantes de cada município no território e no ano selecionados. Ordenado do mais para o menos populoso.`
  2. `Alguns municípios foram criados pelo desmembramento de outros. O que explica a ausência de dados para esses municípios em censos demográficos anteriores à sua criação. A comparação entre censos pode refletir tanto mudanças na população quanto alterações no território de cada município.`
- ⓘ de População por sexo (`PERFIL_SEXO_INFO`, dois parágrafos):
  1. `Número de mulheres e homens na população residente do território e no ano selecionados.`
  2. `Alguns municípios foram criados pelo desmembramento de outros e, por isso, não têm dados populacionais individualizados nos censos anteriores à sua criação.`
- Sufixo da "Trajetória da população", nas **duas** variantes (três censos e dois censos; decisão de 10/12/2026): `, constituindo uma das bases de informação para o planejamento de serviços e de políticas públicas.`
- Antes do PR: `npm run lint && npm test && npm run build`.

## Review Focus

1. **Município escolhido dentro de um estado**: com `uf: ["CE"]` e `mun: ["2304400"]`, o ranking lista os municípios do Ceará (o `mapa` segue a UF) e o subtítulo diz "Nordeste · Ceará · 2022", sem nomear Fortaleza. Teste na Task 2.
2. **Trocar só o Município não esmaece o ranking**: o card deixa de depender de `mun` em `PERFIL_CARD_DEPENDENCIES`. Trocar o Estado continua esmaecendo, porque o `mapa` é filtrado pela UF. Teste na Task 2.
3. **Vários municípios escolhidos** (`mun` com dois códigos): o ranking continua mostrando o recorte inteiro e o subtítulo não diz "2 municípios". Teste na Task 2.
4. **ⓘ no celular (≤ 700 px)**: a folha do `ProtoCardInfo` já separa `p + p` (`[&>p+p]:mt-3`), então os dois parágrafos precisam chegar como `<p>` irmãos, sem wrapper. Teste na Task 1 (`tagName` e mesmo pai); conferência visual na Task 4.
5. **Quilombola continua igual**: `ProtoSexoCard` passa a aceitar `ReactNode` em `info`. A população quilombola usa o mesmo card e não deve mudar. Os testes de `QuilombolaDashboard` rodam na Task 1.

---

### Task 1: Textos dos ⓘ (itens 3, 6 e 7)

**Files:**
- Create: `src/components/ProtoPanel/ProtoInfoParagraphs.tsx`
- Modify: `src/components/DemografiaDashboard/perfilTexts.ts:20-27` (`PERFIL_MUNICIPIOS_INFO` e `PERFIL_SEXO_INFO` viram `readonly string[]`; entra `PERFIL_PIRAMIDE_INFO`)
- Modify: `src/components/ProtoPanel/ProtoSexoCard.tsx:54` (`info?: ReactNode`)
- Modify: `src/components/DemografiaDashboard/PerfilSexoCard.tsx`, `PerfilMunicipiosCard.tsx:122`, `PerfilPiramideCard.tsx:6-7` (sai a constante `INFO` local)
- Test: `src/components/DemografiaDashboard/PerfilMunicipiosCard.test.tsx`, `PerfilPiramideCard.test.tsx`, Create `PerfilSexoCard.test.tsx`

**Interfaces:**
- Produces: `ProtoInfoParagraphs({ paragraphs }: { paragraphs: readonly string[] })`, que gera um `<p key={texto}>` por item, sem wrapper. Também produz `PERFIL_MUNICIPIOS_INFO: readonly string[]`, `PERFIL_SEXO_INFO: readonly string[]` e `PERFIL_PIRAMIDE_INFO: string`.

- [ ] **Step 1: Write the failing tests**

Em `PerfilMunicipiosCard.test.tsx`, trocar o caso atual por:

```tsx
it("shows the info text in two sibling paragraphs", async () => {
  render(<PerfilMunicipiosCard data={PANEL} place="Nordeste" state="ok" onRetry={() => undefined} />);
  fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

  const [first, second] = await Promise.all(
    PERFIL_MUNICIPIOS_INFO.map((text) => screen.findByText(text)),
  );

  expect(PERFIL_MUNICIPIOS_INFO).toHaveLength(2);
  expect(PERFIL_MUNICIPIOS_INFO[0]).toMatch(/Ordenado do mais para o menos populoso\.$/);
  expect([first.tagName, second.tagName]).toEqual(["P", "P"]);
  expect(first.parentElement).toBe(second.parentElement);
});
```

Criar `PerfilSexoCard.test.tsx` com o mesmo `matchMediaFake` e o caso `"shows the info text in two sibling paragraphs"`, com `PERFIL_SEXO_INFO`. O primeiro parágrafo termina em `no ano selecionados.`. Os dados vêm de `{ ...emptyDemografiaPanel({ ano: 2022, area: "nordeste" }), sexo: { mulheres: 10, homens: 9 } }`.

Em `PerfilPiramideCard.test.tsx`, adicionar:

```tsx
it("shows the age-band text in the info balloon", async () => {
  render(<PerfilPiramideCard {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

  expect(await screen.findByText(PERFIL_PIRAMIDE_INFO)).toBeInTheDocument();
  expect(PERFIL_PIRAMIDE_INFO).toContain("A última reúne pessoas de 80 anos ou mais.");
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/components/DemografiaDashboard`
Expected: FAIL. `PERFIL_PIRAMIDE_INFO` não existe, e hoje o texto do ranking e do sexo é uma string única, não dois `<p>`.

- [ ] **Step 3: Implement**

`ProtoInfoParagraphs` fica em `src/components/ProtoPanel/` porque não é específico do perfil: o mesmo padrão `<p>` + `<p>` aparece em `PerfilSerieCard.infoText`. `PerfilMunicipiosCard` passa `text={<ProtoInfoParagraphs paragraphs={PERFIL_MUNICIPIOS_INFO} />}` ao `ProtoCardInfo`. `PerfilSexoCard` passa `info={<ProtoInfoParagraphs paragraphs={PERFIL_SEXO_INFO} />}` ao `ProtoSexoCard`. `PerfilPiramideCard` importa `PERFIL_PIRAMIDE_INFO`. Os textos são os de Global Constraints, sem tirar nem pôr.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/components/DemografiaDashboard src/components/QuilombolaDashboard src/components/ProtoPanel`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/ProtoPanel/ProtoInfoParagraphs.tsx src/components/ProtoPanel/ProtoSexoCard.tsx src/components/DemografiaDashboard/
git commit -m "fix: atualiza os textos do ⓘ do perfil demográfico"
```

### Task 2: Ranking municipal (itens 4 e 5)

**Files:**
- Modify: `src/features/panels/demografia/demografiaPanel.ts:222-238` (`populacaoPorMunicipio` perde o parâmetro `mun`; docstring e `@example` mudam)
- Modify: `src/features/panels/demografia/perfilCardState.ts:17` (`municipios: ["ano", "area", "uf"]`, com comentário do porquê)
- Modify: `src/components/DemografiaDashboard/PerfilMunicipiosCard.tsx` (`TITLE`, `items`, subtítulo, docstring)
- Modify: `src/components/DemografiaDashboard/perfilTexts.ts:14` (o comentário passa a citar "Ranking municipal")
- Modify: `docs/README.md`, seção "Demographic Profile Panel Demo" (um item sobre o ranking)
- Test: `src/features/panels/demografia/demografiaPanel.test.ts:136-149`, `perfilCardState.test.ts:25-44`, `src/components/DemografiaDashboard/PerfilMunicipiosCard.test.tsx`

**Interfaces:**
- Consumes: `describeTerritorialPlace` e `dropSelectedMunicipios` de `@/features/panels/territorialPlace`; `withYear` de `@/features/panels/territorialFilters`.
- Produces: `populacaoPorMunicipio(mapa: ChoroplethRegion[]): MunicipioPoint[]` e `PerfilMunicipiosCard(props: Omit<PerfilCardProps, "place">)`. O `PerfilLayout` continua com `{...card}` e não muda.

- [ ] **Step 1: Write the failing tests**

`demografiaPanel.test.ts`, que substitui o caso atual:

```ts
it("ranks every municipality of the map, most populous first, with their state", () => {
  expect(populacaoPorMunicipio(regions)).toEqual([
    { code: "2", label: "Fortaleza (CE)", value: 2_428_708 },
    { code: "1", label: "Recife (PE)", value: 1_488_920 },
    { code: "3", label: "Crato (CE)", value: 131_050 },
  ]);
});
```

`perfilCardState.test.ts`: em "keeps the map when only the municipality changes", trocar `expect(states.municipios).toBe("stale")` por `expect(states.municipios).toBe("ok")` e `expect(states.sexo).toBe("stale")`. Em "keeps the map when only the state changes", adicionar `expect(states.municipios).toBe("stale")`.

`PerfilMunicipiosCard.test.tsx`: tirar `place="Nordeste"` das renderizações (a prop sai do tipo) e adicionar:

```tsx
const CEARA = {
  ...PANEL,
  filters: { ano: 2022, area: "nordeste" as const, uf: ["CE"], mun: ["2304400", "2307304"] },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [
    { cdMun: "2304400", nome: "Fortaleza (CE)" },
    { cdMun: "2307304", nome: "Juazeiro do Norte (CE)" },
  ],
  mapa: [
    { code: "2304400", name: "Fortaleza", uf: "CE", value: 2_428_708 },
    { code: "2307304", name: "Juazeiro do Norte", uf: "CE", value: 286_120 },
    { code: "2303709", name: "Caucaia", uf: "CE", value: 355_679 },
  ],
};

it("is titled Ranking municipal", () => {
  render(<PerfilMunicipiosCard data={PANEL} state="ok" onRetry={() => undefined} />);
  expect(screen.getByRole("heading", { name: "Ranking municipal" })).toBeInTheDocument();
});

it("ranks the whole state and does not name the chosen municipalities", () => {
  render(<PerfilMunicipiosCard data={CEARA} state="ok" onRetry={() => undefined} />);

  expect(screen.getByTitle("Caucaia (CE)")).toBeInTheDocument();

  // Texto exato: um subtítulo que nomeasse os municípios escolhidos não casa.
  expect(screen.getByText("Nordeste · Ceará · 2022")).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/features/panels/demografia src/components/DemografiaDashboard/PerfilMunicipiosCard.test.tsx`
Expected: FAIL nos dois casos novos do card e em "keeps the map when only the municipality changes". O título ainda é "População por município", Caucaia some porque o card filtra por `mun`, o subtítulo nomeia os municípios escolhidos e `municipios` ainda fica "stale". O caso de `populacaoPorMunicipio(regions)` já passa, porque sem `mun` a função devolve todos; ele fica como regressão da assinatura nova.

- [ ] **Step 3: Implement**

O card usa `populacaoPorMunicipio(data.mapa)` (memo só em `data.mapa`) e calcula o subtítulo com `withYear(describeTerritorialPlace(dropSelectedMunicipios(data)), data.filters.ano)`, como em `RuaRankingCard.tsx:95`. A docstring passa a dizer: "ignora o Município do filtro, por isso o subtítulo não o nomeia (feedback de 10/12/2026)". Em `PERFIL_CARD_DEPENDENCIES`, o comentário registra que o ranking segue Área, Estado e Ano, mas não o Município. Em `docs/README.md`, entra um item na lista "Deliberate deviations" da seção do perfil: "Ranking municipal (antes População por município) ignora o Município do filtro desde 10/12/2026 (feedback); segue Área, Estado e Ano".

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/features/panels/demografia src/components/DemografiaDashboard`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/panels/demografia/ src/components/DemografiaDashboard/ docs/README.md
git commit -m "fix: mostra o ranking municipal sem filtrar pelo município"
```

### Task 3: "Trajetória da população" no Veja análise (item 8)

**Files:**
- Modify: `src/features/panels/demografia/demografiaAnalise.ts:149`
- Test: `src/features/panels/demografia/demografiaAnalise.test.ts:103,136`

**Interfaces:** nenhuma nova; `trajetoriaBlock` mantém a assinatura.

- [ ] **Step 1: Write the failing test.** Nas duas expectativas (três censos, linha 103; dois censos, linha 136), trocar `, informação de base para o planejamento de serviços e políticas públicas.` pelo sufixo de Global Constraints.
- [ ] **Step 2: Run** `npx vitest run src/features/panels/demografia/demografiaAnalise.test.ts`. Expected: FAIL nos 2 casos.
- [ ] **Step 3: Implement.** Trocar o sufixo do template em `trajetoriaBlock`; o comentário acima dele fica.
- [ ] **Step 4: Run** o mesmo comando. Expected: PASS
- [ ] **Step 5: Commit**

```bash
git add src/features/panels/demografia/demografiaAnalise.ts src/features/panels/demografia/demografiaAnalise.test.ts
git commit -m "fix: atualiza o texto da trajetória da população no Veja análise"
```

### Task 4: "Saiba mais" sempre aberto (item 9) e validação final

**Files:**
- Modify: `src/app/demo/perfil-demografico/page.tsx` (`<ProtoSaibaMais … alwaysOpen />`, como em `PibPageFrame.tsx:44`)
- Modify: `docs/README.md`, seção do perfil: "Saiba mais" without glossary → "Saiba mais" always open (no "Ler mais"), without glossary
- Test: `src/app/demo/perfil-demografico/page.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
it("keeps Saiba mais always open, without Ler mais", async () => {
  const page = await PerfilDemograficoDemoPage({ searchParams: Promise.resolve({}) });

  expect(findElement(page, ProtoSaibaMais)?.props.alwaysOpen).toBe(true);
});
```

- [ ] **Step 2: Run** `npx vitest run src/app/demo/perfil-demografico`. Expected: FAIL (`undefined`).
- [ ] **Step 3: Implement.** Passar `alwaysOpen` ao `ProtoSaibaMais` e atualizar a linha do `docs/README.md`.
- [ ] **Step 4: Run** o mesmo comando. Expected: PASS
- [ ] **Step 5: Validação completa.** Run: `npm run lint && npm test && npm run build`. Expected: lint sem erros, todos os testes passando, build concluído.
- [ ] **Step 6: Conferência visual** em `npm run dev`, `/demo/perfil-demografico`:
  - Desktop: os ⓘ de População por sexo e de Ranking municipal mostram dois parágrafos.
  - Escolher Ceará e depois Fortaleza: o Ranking municipal continua com os municípios do Ceará, subtítulo "Nordeste · Ceará · 2022", e não esmaece ao trocar só o município.
  - "Saiba mais" aparece inteiro, sem "Ler mais".
  - Com 375 px: a folha do ⓘ separa os parágrafos.
- [ ] **Step 7: Commit**

```bash
git add src/app/demo/perfil-demografico/ docs/README.md
git commit -m "fix: deixa o Saiba mais do perfil demográfico sempre aberto"
```

### Task 5 (bloqueada: espera o `.qgz` corrigido do time de dados): classes de porte (itens 1 e 2)

Sem código de mapa. Branch própria, `docs/demografia-classes-porte`, a partir da `main`.

- [ ] **Step 1: Refazer os geodados** com os comandos de `docs/README.md` (seção de geodados: `geodata.py download` e `build`) em diretórios vazios.
- [ ] **Step 2: Conferir `styles.json`.** `indicators.demografia.classes` deve ter `[0, 50000]`, `(50000, 100000]` e `(100000, …]`, com o rótulo do Grande em "> 100 mil". O `data-issues.json` não pode mais listar faixa invertida na demografia.
- [ ] **Step 3: Publicar os geodados** em `/opt/datane/geodata` de gamma e beta (`rsync` do `docs/README.md`). Confirmar com o desenvolvedor antes, porque o destino é um servidor compartilhado.
- [ ] **Step 4: Conferir o mapa** em `/demo/perfil-demografico`, Nordeste, 2022. Médio > 0; na cópia local de hoje são 111 municípios (Pequeno 1.619, Grande 64), e gamma pode diferir em poucos. A soma das três classes deve dar 1.794.
- [ ] **Step 5: Atualizar as notas** que citam a faixa invertida: `docs/README.md` (linhas ~526, ~568 e ~862) e o comentário de `src/features/panelMap/classHighlight.ts:29`. O caso `qgisPaint.test.ts:120` continua, porque cobre o comportamento genérico de classe invertida; só o nome muda para `"reproduces an inverted class as-is: it never matches"`.
- [ ] **Step 6: Run** `npm run lint && npx vitest run src/features/panelMap`. Expected: PASS
- [ ] **Step 7: Commit**

```bash
git add docs/README.md src/features/panelMap/classHighlight.ts src/features/panelMap/qgisPaint.test.ts
git commit -m "docs: atualiza as notas das classes de porte da demografia"
```
