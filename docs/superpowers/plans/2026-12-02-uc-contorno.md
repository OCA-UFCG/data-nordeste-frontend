# Contorno da UC no card "Delimitação territorial": plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** trocar o "sem dado" do card "Delimitação territorial" pela silhueta
SVG da UC escolhida, a partir do shapefile `ucs_2025` da pasta "Mapas_painéis".

**Architecture:** o `scripts/geodata` grava um GeoJSON por UC
(`vector/ucs/<cd_cnuc>.geojson`). No servidor, `src/lib/geodataReader.ts` lê
esse arquivo do `GEODATA_DIR`, e `src/features/panels/ucs/ucContorno.ts`
(puro) projeta, encaixa e simplifica, devolvendo `{ viewBox, d }`. O card
desenha o SVG, com tela cheia e "Baixar imagem".

**Tech Stack:** Python 3 stdlib + GDAL CLIs (via `ghcr.io/osgeo/gdal:ubuntu-small-3.10.3`
no Docker), Next.js, TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-uc-por-unidade-design.md`, seção
"Adendo (02/12/2026)". O plano anterior (`2026-12-02-uc-por-unidade.md`) está
concluído; este estende o mesmo branch `feat/uc-por-unidade`.

## Global Constraints

- Chave: `uc_code("0000.26.1928") == "261928"` (tira os pontos e os zeros à
  esquerda). O nome do arquivo é exatamente o `cd_cnuc` do banco.
- Leitura do shapefile: `-s_srs EPSG:4674` (não há `.prj`), `-t_srs
  EPSG:4326`, **sem `-simplify`** e `COORDINATE_PRECISION=6`.
- Cores do Figma (nó `19425:201616`): fundo `#CCCCCC`, forma e ponto da
  legenda `#596E1D`, texto da legenda `#454244` a 11 px, ponto de 9 px.
- Miolo de 560 px no desktop e 340 px a ≤ 700 px, com 16 px de margem. A
  silhueta mantém a proporção (`preserveAspectRatio="xMidYMid meet"`).
- Geodata nunca entra no repositório. Só código, testes e o manifesto.
- `features/` continua sem `fs`: o leitor do arquivo é injetado.
- Regras do CLAUDE.md, commits em português, sem `Co-Authored-By`.

## Review Focus

1. UC com mais de um polígono (a mesma UC em dois registros, ilhas): tudo
   aparece, num `viewBox` só. Testado nas Tasks 7 e 9.
2. UC minúscula (0,11 ha) e UC enorme: as duas ocupam a caixa; a enorme não
   manda um caminho de MB ao navegador. Testado na Task 9 e medido na Task 7.
3. Sem `GEODATA_DIR`, sem o arquivo da UC ou com o arquivo corrompido: a aba
   abre e só o card volta ao "sem dado". Testado nas Tasks 8 e 10.
4. Polígono com buraco: o buraco fica vazado (`fill-rule="evenodd"`). Testado
   na Task 9.
5. `cd_cnuc` vindo da URL nunca monta um caminho fora de `vector/ucs`: só
   códigos já validados pela carga chegam ao leitor, e o
   `resolveGeodataFile` barra o resto. Testado nas Tasks 8 e 10.

---

### Task 7: Camada `vector/ucs/` no pipeline

**Files:**
- Modify: `scripts/geodata/drive_manifest.json` (5 entradas)
- Modify: `scripts/geodata/sql.py` (`ucs_select`), `scripts/geodata/build.py`
- Test: `scripts/geodata/tests/test_sql.py`, `scripts/geodata/tests/test_build.py`

**Interfaces (Python):**
```python
# sql.py
def ucs_select(layer: str) -> str  # "SELECT cd_cnuc, geometry FROM {layer}"
# build.py
UCS_SHP = "unidades_conservacao/shapefile/ucs_2025.shp"   # entra em EXPECTED_SHAPEFILES
UCS_SOURCE_SRS = "EPSG:4674"
def uc_code(cd_cnuc: str) -> str
def ucs_ogr_command(shp: Path, sql: str) -> list[str]
def group_uc_features(features: list[dict]) -> tuple[dict[str, dict], list[str]]  # código → MultiPolygon; códigos repetidos
def build_ucs_vectors(raw: Path, out: Path) -> list[dict]  # grava vector/ucs/<code>.geojson; devolve issues
```

Entradas do manifesto (IDs lidos da pasta pública em 02/12/2026):
`unidades_conservacao/shapefile/ucs_2025.shp` `10oAKW_ZIi1edo9u_ddczvS7YE98G927f`,
`.shx` `1FR0f2pH6fQP4lBB9Gl5ITNUO7QX76uw0`, `.dbf` `1N_Cv-jTEHAljgNYo2xKRuLkN7zuyvVea`,
`.cpg` `1o1Qd5txkGlKb46REJO-CIAOBIMGOPS7S`, `.qmd` `1eZnL_j-lBIbkEt5quWvq9a_vL_oFmL5a`.

- [ ] **Step 1: Testes que falham**
  - `test_sql.py`: `ucs_select("ucs_2025")` é `"SELECT cd_cnuc, geometry FROM ucs_2025"`.
  - `test_build.py`, classe `UcsTest`:
    - `uc_code`: `"0000.26.1928"` → `"261928"`, `"1160.26.4312"` →
      `"1160264312"`, `"0000.00.1389"` → `"1389"`.
    - `ucs_ogr_command(Path("u.shp"), "SQL")` contém `-s_srs EPSG:4674`, `-t_srs
      EPSG:4326` e `COORDINATE_PRECISION=6`, e não contém `-simplify`.
    - `group_uc_features` com dois registros `0000.24.4598` (um `Polygon` e um
      `MultiPolygon` de duas partes) e um `0000.26.1928` dá
      `{"244598": MultiPolygon com 3 partes, "261928": MultiPolygon com 1}` e
      `["244598"]` como repetidos. Um registro sem geometria é ignorado.
- [ ] **Step 2:** `python3 -m unittest discover -s scripts/geodata/tests -v` → FAIL nos novos.
- [ ] **Step 3: Implementar.** `build_ucs_vectors` lê com `ucs_ogr_command` +
  `run`, agrupa, grava cada UC com `write_feature_collection` (uma feição,
  `properties: {"code": …}`) e devolve, para os repetidos, um
  `checks._issue(…, "código repetido", …, "um registro por UC (as partes foram unidas)")`.
  O `build()` soma essas issues. `WARNING:` no `UCS_SOURCE_SRS` explicando a
  falta do `.prj`.
- [ ] **Step 4:** a mesma suíte → PASS.
- [ ] **Step 5: Build real no Docker.** Baixar com `python3 -I
  scripts/geodata/geodata.py download "$RAW"` (no host, stdlib) e rodar o
  build na imagem, montando o repositório só para leitura, com `$RAW` e
  `$OUT` em pastas próprias:
  `docker run --rm -u $(id -u):$(id -g) -v "$PWD/scripts:/scripts:ro" -v "$RAW:/raw:ro" -v "$OUT:/out" ghcr.io/osgeo/gdal:ubuntu-small-3.10.3 python3 -I /scripts/geodata/geodata.py build /raw /out`.
  Esperado: 833+ arquivos em `$OUT/vector/ucs/`, entre eles `261928.geojson`,
  e as 3 issues de código repetido em `data-issues.json`. Anote no ledger o
  maior arquivo e o total. Copie **só** `$OUT/vector/ucs/` para o
  `GEODATA_DIR` local.
- [ ] **Step 6: Commit** `feat: gera um contorno por Unidade de Conservação no pipeline de mapas`

### Task 8: Leitor de arquivos do `GEODATA_DIR`

**Files:** Create `src/lib/geodataReader.ts`, `src/lib/geodataReader.test.ts`

**Interfaces:**
```ts
export type GeodataJsonReader = (segments: string[]) => Promise<unknown | null>;
export const createGeodataJsonReader: (root: string | undefined) => GeodataJsonReader;
export const readGeodataJson: GeodataJsonReader; // createGeodataJsonReader(process.env.GEODATA_DIR)
```

- [ ] **Step 1: Testes** (pasta temporária com `fs.mkdtemp`, sem rede):
  `it("reads a JSON file under the root")`;
  `it("returns null without a root")`; `it("returns null for a missing file")`;
  `it("returns null for a path that leaves the root")` (`["..", "x.json"]`);
  `it("throws on invalid JSON, naming the file")` (a mensagem cita o caminho).
- [ ] **Step 2:** `npx vitest run src/lib/geodataReader.test.ts` → FAIL.
- [ ] **Step 3: Implementar** com `resolveGeodataFile` + `readFile`. Só
  `ENOENT` vira null. JSON inválido lança erro com o caminho e o formato
  esperado.
- [ ] **Step 4:** → PASS. **Step 5: Commit** `feat: adiciona a leitura de arquivos do GEODATA_DIR no servidor`

### Task 9: Projeção da silhueta (`ucContorno.ts`)

**Files:** Create `src/features/panels/ucs/ucContorno.ts`, `ucContorno.test.ts`

**Interfaces:**
```ts
export type UcContorno = { viewBox: string; d: string };
export const ucContornoSegments: (cdCnuc: string) => string[]; // ["vector", "ucs", `${cdCnuc}.geojson`]
export const buildUcContorno: (collection: unknown) => UcContorno | null;
```

Regras: x = lon × cos(lat média), y = lat máx − lat (norte para cima). O
lado maior vale 1000 unidades, e o `viewBox` é `0 0 W H` com a proporção do
contorno. Douglas-Peucker com tolerância de 0,5 unidade por anel. Anel com
menos de 3 pontos depois disso é descartado. Coordenadas com 1 casa. Cada
anel vira `M…L…Z`, sem vírgulas.

- [ ] **Step 1: Testes**
  - Quadrado de 1° × 1° no equador: `viewBox` `"0 0 1000 1000"` e `d` igual a
    `"M0 0L1000 0L1000 1000L0 1000Z"` (os cantos, na ordem do anel).
  - Retângulo de 2° × 1° no equador: `viewBox` `"0 0 1000 500"`.
  - Mesmo quadrado a 60° S: largura ≈ metade da altura
    (`viewBox` `"0 0 500 1000"`).
  - Pontos colineares no meio de um lado somem (`d` com 4 vértices).
  - `MultiPolygon` de duas partes: `d` com dois `M`.
  - Polígono com buraco: dois anéis no mesmo `d`.
  - UC minúscula (0,0003°): ainda dá `viewBox` com lado 1000.
  - `null` para `{}`, `null`, FeatureCollection vazia e geometria `Point`.
- [ ] **Step 2–4:** RED → implementar (funções pequenas: anéis, projeção,
  encaixe, simplificação, caminho) → GREEN.
- [ ] **Step 5: Commit** `feat: desenha a silhueta da Unidade de Conservação em SVG`

### Task 10: Contorno na carga da aba

**Files:** Modify `ucUnidadePanel.ts` (+ teste), `src/components/UcDashboard/ucTestFixtures.ts`

**Interfaces:**
```ts
UcUnidadePanelData.contorno: UcContorno | null
loadUcUnidadePanel(query: SqlQuery, uc: string | null, readGeodata?: GeodataJsonReader)
emptyUcUnidadePanel(uc).contorno === null
```

- [ ] **Step 1: Testes** com a classe `GeodataReaderFake` (guarda os
  segmentos pedidos e devolve um GeoJSON de quadrado, null ou lança):
  - `it("loads the outline of the chosen unit")`: pede `["vector", "ucs",
    "261928.geojson"]` e `contorno.viewBox` é `"0 0 1000 1000"`.
  - `it("has no outline without a reader")`: `contorno` null.
  - `it("keeps the tab when the outline fails")`: o leitor lança, `unidade`
    vem inteira, `contorno` é null e o `console.error` recebe
    `{"event":"uc_contorno_unavailable","uc":"261928",…}`.
  - `it("never reads an outline for an unknown code")`: com `uc = "999"`, o
    leitor só é chamado com o código padrão.
- [ ] **Step 2–4:** RED → implementar (a UC e o contorno em `Promise.all`) → GREEN.
- [ ] **Step 5: Commit** `feat: carrega o contorno da Unidade de Conservação na aba`

### Task 11: Card com a silhueta, tela cheia e baixar imagem

**Files:** Modify `UcMapaCard.tsx`, `UcUnidadeDashboard.tsx`, `UcCards.test.tsx`;
Create `src/components/UcDashboard/UcSilhueta.tsx`

**Interfaces:**
```ts
UcMapaCard: (props: UcCardProps & { contorno: UcContorno | null }) => JSX.Element
UcSilhueta: (props: { contorno: UcContorno; nome: string; svgRef?: Ref<SVGSVGElement>; className?: string }) => JSX.Element
```

- [ ] **Step 1: Testes** (em `UcCards.test.tsx`)
  - `it("draws the unit outline")`: há um `svg` com `role="img"` e nome
    "Contorno de Área de Proteção Ambiental Aldeia-Beberibe", um `path` com o
    `d` e `fill="#596E1D"`, e a legenda "Área da unidade". Não aparece o
    aviso.
  - `it("opens the outline in fullscreen")`: o botão "Abrir mapa em tela
    cheia" abre o diálogo com o mesmo `svg`.
  - `it("offers the outline image")`: o ⋮ do card mostra "Baixar imagem".
  - O teste atual do aviso passa a usar `contorno={null}`.
- [ ] **Step 2–4:** RED → implementar → GREEN. `UcSilhueta`: uma `div` com
  `bg-[#CCCCCC]`, `p-4` e `rounded-[4px]` em volta do `svg`
  (`fill-rule="evenodd"`). Legenda centralizada abaixo, com 8 px de
  distância. O dashboard passa `data.contorno`.
- [ ] **Step 5: Ver na tela.** Com os arquivos do Step 5 da Task 7 no
  `GEODATA_DIR`, usar a rota local de teste (sem commit) a 1440 e 393 px para
  a APA Aldeia-Beberibe (`261928`), uma RPPN minúscula, uma UC com dois
  registros (`244598`) e Fernando de Noronha (ilhas). Comparar com o Figma
  `19425:201616`.
- [ ] **Step 6: Commit** `feat: mostra o contorno da Unidade de Conservação no card de delimitação`

### Task 12: Documentação e validação

- [ ] `docs/README.md`: na seção "Panel Maps (MapLibre)", incluir
  `vector/ucs/<code>.geojson` na lista do `build` e a nota do `.prj`. Na
  seção da aba, trocar o "sem dado" pelo contorno, a regra da chave e o
  contrato `loadUcUnidadePanel(queryDataDb, uc, readGeodataJson)`.
- [ ] Apagar a rota local, restaurar arquivos gerados pelo `next dev`, apagar
  `.next/dev` e rodar `npm run lint && npm test && npm run build` e
  `python3 -m unittest discover -s scripts/geodata/tests`. Todos passando.
- [ ] Commit `docs: registra o contorno das Unidades de Conservação`
