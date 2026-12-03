# Painel "Unidades de Conservação" feito à mão — Visão geral

**Data:** 02/12/2026 · **Tamanho:** projeto (um painel demo novo + ampliação
do filtro territorial compartilhado) · **Aprovado por:** Paulo (02/12)

## Intenção

Os painéis do Power BI estão sendo trocados, um a um, por versões feitas à mão
em `/demo/*`. Este substitui `/data-panel/unidades_conservacao` (Power BI),
seguindo o Figma "Untitled" (file key `Ampmd3oDxdLPzjWZwcEKpu`), seção
**Unidades de Conservação** (`22:2399`): Visão geral desktop `22:2400`, mobile
`22:2532`. O protótipo navegável (`claude_artifact/Painéis · Protótipo
navegável · Data Nordeste.html`, bloco `renderUc`/`ucContent`) é a referência
de textos e comportamento.

O painel tem duas abas. **Esta entrega cobre só a "Visão geral"** (sem mapa).
A aba "Visão por Unidade de Conservação" (`22:2718`/`22:2841`: ficha da UC,
mapa da delimitação, instrumentos de gestão, população) fica para depois.

## Objetivos

- Página `/demo/unidades-de-conservacao` igual ao Figma no desktop (1440) e no
  mobile (393), com os dados reais do banco (`DATA_DB_URL`).
- Mesmos comportamentos dos outros painéis demo: filtros na URL, card
  esmaecido só onde o dado muda, erro com "Tentar de novo", esqueleto no
  `loading.tsx`, menu do card (baixar imagem, compartilhar), folha de filtros
  e carrossel dos números no celular.
- Card na lista `/demo` com a capa do post do Power BI.

## Fora do escopo

- A aba "Visão por Unidade de Conservação" e o filtro "Unidade" dela.
- O texto do "Veja análise" (decisão de 02/12: fica "em preparação").
- Área da UC recortada por município (a base não tem; ver "Dados").
- Trocar a página de produção `/data-panel/unidades_conservacao`.

## Anti-objetivos

- Somar `area_ha` por linha da view: uma UC aparece em uma linha por
  município que toca, e a área seria contada várias vezes.
- Mudar o comportamento dos filtros dos painéis existentes ao ampliar o
  `ProtoTerritorialFilters`.

## Abordagens

### Estrutura do painel

1. **No formato do esgotamento/saúde** (escolhida). Pasta de domínio
   `src/features/panels/conservacao/` e de componentes
   `src/components/ConservacaoDashboard/`, reaproveitando o `ProtoPanel`
   (`ProtoStatCards`, `ProtoLineChart`, `ProtoHBarChart`, `ProtoDonutChart`).
2. Painel genérico guiado por configuração. Descartada pelo mesmo motivo do
   esgotamento: padrão novo e diff maior.

### Filtros "Ano = Todos" e "Esfera" (decisão de 02/12)

1. **Ampliar o `ProtoTerritorialFilters`** (escolhida): duas props opcionais,
   `allYearsLabel` (opção "Todos" no Ano) e `extraFields` (campos depois do
   Município; aqui, a Esfera). O resumo do celular, a folha, o "Limpar
   filtros" e a barra fixa continuam de graça. Sem as props, nada muda nos
   outros painéis (teste prova).
2. Barra própria do painel (como `FneSelects`). Descartada: duplica
   Área/Estado/Município e o resumo do celular.

## Dados

View `meio_ucs.vw_ucs` (2.770 linhas; conferido no gamma em 02/12/2026; leitura
rápida, ~2 s para a view inteira).

- **Grão:** uma linha por par UC × município (`cd_cnuc` × `cd_mun`). 1.403
  linhas têm `cd_cnuc` nulo (municípios sem UC, `possui_uc = false`) e ficam de
  fora de toda conta. Atributos da UC (`area_ha`, `ano_uc`, `esfera`,
  `grupo_manejo`, `cat_manejo`, `plano_manejo`, `nm_uc`) são iguais em todas as
  linhas da mesma UC (conferido: 0 divergências).
- **Regra central:** filtrar as linhas pelo recorte (área, estado, município,
  esfera, ano) e **depois** deduplicar por `cd_cnuc`
  (`SELECT DISTINCT ON (cd_cnuc) ...` numa CTE), só então contar e somar. Vira
  teste de regressão com uma UC em dois municípios.
- **Colunas territoriais:** `nordeste`/`semiarido`/`caatinga`/`sudene`
  ('Sim'/'Não') já têm os nomes do `buildTerritorialWhere`. `cd_mun` é texto.
  Falta `sigla_uf`: a subconsulta a expõe a partir do `mun_uf` ("Recife (PE)"
  → "PE") ou do prefixo IBGE de `cd_mun`; o builder escolhe e testa.
  `municipio_uf` = `mun_uf`.
- **Ano (decisão de 02/12, revista no mesmo dia):** lista de marcar dos anos
  de criação; os cards (menos o acumulado) contam só as UCs criadas nos anos
  marcados (`ano_uc::int = ANY($n)`). A lista começa toda marcada, com
  "Todos" no topo para marcar ou desmarcar tudo; nenhum marcado
  (`?ano=nenhum`) mostra um aviso com "Marcar todos os anos". A versão
  anterior, abaixo, era "até o ano". `ano_uc` é texto, sempre 4 dígitos
  (1946–2025, conferido). Filtro `ano_uc::int <= $n`; "Todos" não filtra.
  Opções (decisão de 02/12, como o slider do Power BI): Todos (padrão) e os
  anos com UC criada na Área escolhida, lidos do banco. O acumulado tem um
  ponto por ano de criação, no eixo proporcional ao tempo.
- **Esfera:** `Federal`, `Estadual`, `Municipal`; "Todos" não filtra. Valor da
  URL é conferido contra essa lista (nunca vai cru ao SQL).
- **Área por município:** `area_ha` é a área total da UC. Com Estado ou
  Município escolhido, a UC que atravessa a divisa entra com a área inteira.
  Registrado no `docs/README.md` e num comentário junto do SQL. Os ⓘ seguem
  o texto do protótipo, sem a ressalva (decisão de 02/12).
- **Conferência (Nordeste, todos os anos, todas as esferas, gamma 02/12):**
  738 UCs; 25.058.850,15 ha; plano de manejo Sim 140, Não 473, Sem informação
  125; Proteção Integral: Parque 3.782.170,88, Estação Ecológica
  1.012.496,84, Refúgio de Vida Silvestre 389.133,34, Reserva Biológica
  304.144,17, Monumento Natural 52.208,66; Uso Sustentável: APA
  18.265.765,63, Resex 1.028.851,80, RPPN 99.819,20, Floresta 67.868,84, ARIE
  43.465,80, RDS 12.924,99. Igual ao Figma. Essas contas viram os testes com
  dados de exemplo.

## Página

- `src/app/demo/unidades-de-conservacao/page.tsx` + `loading.tsx`, iguais aos
  do esgotamento: `force-dynamic`, `robots: noindex`, `buildMetadata`,
  `HubTemplate`, consulta que falha vira painel vazio com erro e log JSON
  (`event: "conservacao_demo_query_failed"`).
- Contentful: entrada "panels" `unidades_conservacao` para texto de abertura,
  data e relacionados (o builder confere que existe; sem ela, o texto do
  Figma).
- `EXPERIMENTAL_PANELS`: `{ link: "/data-panel/unidades_conservacao", href:
  "/demo/unidades-de-conservacao" }`, no fim da lista.
- Capa (`ProtoCover`): macrotema "Meio Ambiente", título "Unidades de
  Conservação" e o texto principal definido pelo Paulo em 02/12, **sempre**
  (não cede ao `abovePanelDescription` do Contentful, diferente dos outros
  demos; o Contentful segue dando data e relacionados):
  "O painel de Unidades de Conservação reúne informações sobre áreas protegidas destinadas à conservação da biodiversidade e dos recursos naturais nos territórios abrangidos pelo Data Nordeste. São disponibilizados dados sobre quantidade, área, categoria, esfera administrativa, grupo de manejo, instrumentos de gestão e distribuição territorial das unidades de conservação, além de informações detalhadas para cada unidade cadastrada. Tais conteúdos auxiliam na compreensão da dinâmica das áreas protegidas e subsidiam ações voltadas à conservação ambiental, à proteção da biodiversidade e ao desenvolvimento sustentável."
- ⓘ (decisão de 02/12): textos do `UC_INFO`/`BN_INFO` do protótipo:
  - Número de UCs: "Quantidade de Unidades de Conservação cadastradas no recorte selecionado."
  - Área das UCs: "Soma da área das Unidades de Conservação, em hectares."
  - Acumulado: "Soma da área das Unidades de Conservação criadas até cada ano."
  - Área por UC: "Unidades de Conservação com as maiores áreas no recorte selecionado, em hectares."
  - Plano de manejo: "Quantidade de Unidades de Conservação com e sem plano de manejo."
  - Proteção Integral: "Área em hectares de cada categoria do grupo de Proteção Integral."
  - Uso Sustentável: "Área em hectares de cada categoria do grupo de Uso Sustentável."
- **Abas:** "Visão geral" (ativa) e "Visão por Unidade de Conservação"
  desabilitada (`aria-disabled`, não clicável), no visual do Figma, para o
  layout não mudar quando ela chegar. Sem estado de aba na URL por enquanto.
- Tom: o `aridez` de `PROTO_TONES` (verde do Meio Ambiente, igual ao Figma).
  Ícone novo `leaf` em `ProtoIcon` (folha do protótipo, `IC.ucleaf`) para a
  marca da barra de filtros e os dois números de destaque.
- Fonte: "Fonte dos dados: Cadastro Nacional de Unidades de Conservação
  (CNUC, 2025)." e o botão do catálogo (`ProtoPanelFooter`).
- "Saiba mais" (`ProtoSaibaMais`): título "Saiba mais sobre as Unidades de
  Conservação"; resumo e os dois parágrafos do "Ler mais" vêm do
  `ucContent()` do protótipo.
- "Veja análise": `ProtoVejaMais` com `analysis={null}` e o `emptyText` "A
  análise deste painel ainda está em preparação.", como no esgotamento.

## Cards (ordem e conteúdo do Figma)

Dependências de filtro (para esmaecer só o card que muda), no molde de
`esgotamentoCardState.ts`:

| Card | Área | Estado | Município | Esfera | Ano |
|---|---|---|---|---|---|
| Números de destaque | ✓ | ✓ | ✓ | ✓ | ✓ |
| Acumulado das áreas | ✓ | ✓ | ✓ | ✓ | — |
| Área por UC | ✓ | ✓ | ✓ | ✓ | ✓ |
| Plano de manejo | ✓ | ✓ | ✓ | ✓ | ✓ |
| Proteção Integral | ✓ | ✓ | ✓ | ✓ | ✓ |
| Uso Sustentável | ✓ | ✓ | ✓ | ✓ | ✓ |

Subtítulo padrão: "{lugar} · {ano}", com "todos os anos" quando Ano = Todos e
"até {ano}" quando há ano ("Nordeste · até 2010").

1. **Números de destaque** (`ProtoStatCards`, `variant="pair"`, carrossel no
   celular): "Número de Unidades de Conservação" (738) e "Área das Unidades de
   Conservação (ha)" (25.058.850, inteiro com separador de milhar). Ícone
   `leaf`.
2. **"Acumulado das áreas de Unidades de Conservação"** (`ProtoLineChart`,
   largura total): área somada das UCs criadas até cada ano, do primeiro ao
   último ano com criação no recorte, com marcador em cada ano que tem
   criação e rótulo no último ponto ("25,06 Mi"). Eixo em "Mi" (0, 10, 20,
   30 Mi). Cor `#596E1D`. Subtítulo "{lugar} · em hectares, {primeiro} a
   {último}". Ignora o Ano (a série é o próprio acumulado).
3. **"Área por Unidades de Conservação (ha)"** (`ProtoHBarChart`): as 15 UCs
   de maior área no recorte, da maior para a menor, valor "2,63 Mi"/"823,83
   Mil", cor `#758F21`. Nome longo com "…" e inteiro no tooltip. No celular,
   rótulo acima da barra e rolagem dentro do card, como no Figma mobile.
4. **"Existência de Plano de Manejo"** (`ProtoDonutChart`): Sim `#97B42E`,
   Não `#F5791A`, Sem informação `#7E797B`; total no furo ("738 unidades");
   legenda "Sim 140 (18,97%)" etc., ordem Sim, Não, Sem informação.
5. **"Área por Grupo Proteção Integral (ha)"** e
6. **"Área por Grupo Uso Sustentável (ha)"** (`ProtoHBarChart`): área por
   `cat_manejo` dentro do grupo, da maior para a menor, cor `#596E1D`.

Layout: números lado a lado; acumulado em largura total; Área por UC + Plano
de manejo lado a lado; os dois grupos lado a lado; uma coluna abaixo de
1000 px. Sem UC no recorte: aviso com atalho para o padrão, como na Saúde.

## Testes

- `conservacaoPanel.test.ts`: SQL e montagem com um `SqlQuery` falso (classe
  nomeada), incluindo: a deduplicação (UC em dois municípios conta uma vez na
  contagem e na área), o "até o ano", a Esfera validada e os totais do
  Nordeste acima.
- `conservacaoFilters.test.ts`: leitura da URL (`ano` ausente = Todos, ano
  fora da faixa e esfera inválida voltam ao padrão).
- `conservacaoCardState.test.ts`.
- `ProtoTerritorialFilters.test.tsx`: "Todos" aparece só com
  `allYearsLabel`; `extraFields` renderiza na barra e na folha; sem as props,
  a barra fica igual.
- `ConservacaoDashboard.test.tsx` no molde do `EsgotamentoDashboard.test.tsx`
  (cards, erro com "Tentar de novo", aviso de sem dados, aba desabilitada,
  "Veja análise" com o texto de "em preparação").
- `panels.test.ts` com a entrada nova; `ProtoIcon.test.tsx` com o `leaf`.
- Validação: `npm run lint`, `npm test`, `npm run build`; conferência visual em
  `npm run dev` contra os screenshots do Figma (1440 e 393).

## Documentação

`docs/README.md`: o painel na lista de demos, a regra de deduplicação por
`cd_cnuc` e a ressalva da área inteira da UC com Estado/Município.

## Decisões minhas (para revisar)

- Área por UC com as **15** maiores, como no Figma, e não a lista inteira.
- Abas como componente do painel (`ConservacaoViewTabs`), não compartilhado,
  enquanto só este painel tem aba desabilitada; o `IdhViewTabs` serve de
  molde de acessibilidade.
- Rota `/demo/unidades-de-conservacao`.
