# Nível de instrução — abas Sem Instrução, Ensino Fundamental e Ensino Médio

**Data:** 08/12/2026 · **Tamanho:** projeto (um refactor da aba Ensino
Superior e três abas novas, em dois PRs) · **Aprovado por:** Ezequias (08/12)

## Intenção

O painel nativo de Nível de instrução (`/demo/nivel-de-instrucao`) tem cinco
abas no Figma ("Data Nordeste 2.0 (Copy)", seção `19429:204587`): Geral, Sem
Instrução, Ensino Fundamental, Ensino Médio e Ensino Superior. O time dividiu
o trabalho: um colega fez a **Geral**, outro o **Ensino Superior** (os dois no
PR #505, `feat/painel-nivel-instrucao`, aberto em 07/12/2026, sem revisão
ainda), e nós fazemos as **três do meio**.

O #505 já entrega a casca (rota, capa, abas em `?visao=`, filtros, "Saiba
mais") e deixa as nossas abas desabilitadas com um `INTENTIONAL:` "cada uma
entra no seu PR". As consultas por nível (`nivelInstrucaoNivel.ts`) já recebem
o nível como parâmetro e servem para as nossas abas sem mudança.

As três abas do meio têm **o mesmo layout da aba Ensino Superior sem o card de
áreas de formação**: dois números, a série dos censos, o mapa por município e
o gráfico por faixa etária e cor ou raça. Só mudam o nível, os textos e as
classes do mapa.

## Objetivos

- `?visao=sem`, `?visao=fund` e `?visao=medio` abrem as abas com dados reais
  (gamma), iguais ao Figma em Nordeste · 2022:

  | Aba                | Adultos    | %   | Série (2000 · 2010 · 2022) |
  | ------------------ | ---------- | --- | -------------------------- |
  | Sem Instrução      | 15.410.166 | 45% | 15,7 · 17,0 · 15,4 Mi      |
  | Ensino Fundamental | 4.415.858  | 13% | 1,9 · 3,5 · 4,4 Mi         |
  | Ensino Médio       | 10.208.364 | 30% | 2,9 · 6,3 · 10,2 Mi        |

- As três abas e o Ensino Superior usam **os mesmos componentes**: uma aba de
  nível é parametrizada pelo nível; o Superior é "aba de nível + card de
  áreas".
- Mesmos comportamentos do Superior: só a aba aberta consulta o banco, filtros
  mantêm a aba, card esmaecido só onde o dado muda, erro com "Tentar de novo",
  aviso de recorte sem adultos, "Veja análise", menu ⋯ do card, celular.

## Não objetivos

- A aba Geral, a casca e os componentes compartilhados do `ProtoPanel` não
  mudam.
- Nenhuma consulta nova: `loadNivelResumo`, `loadNivelSerie`, `loadNivelMapa`,
  `loadNivelEstados` e `loadNivelCorIdade` ficam como estão.
- O `loading.tsx` continua mostrando a Geral (não recebe a URL).

## Anti-objetivos

- **Copiar os cards do Superior** para as abas novas. Foi a abordagem
  descartada; a regra do repositório é não duplicar.
- **Mudar o que o Superior mostra.** O primeiro PR é refactor puro: a tela do
  Superior fica idêntica e os testes dele seguem passando (renomeados quando o
  nome do símbolo mudar).
- **Ler o nível da URL dentro do SQL.** O `DO NOT CHANGE:` de `NIVEL_COLUMN`
  continua valendo: a aba vira `NivelKey` por um mapa fixo, nunca pelo texto
  do `?visao=`.

## Restrições

- **Base do trabalho.** O `CONTRIBUTING.md` manda partir da `main`, mas o #505
  ainda não entrou. Os dois PRs partem de `feat/painel-nivel-instrucao`
  (branch `refact/nivel-instrucao-aba-por-nivel` criada em 08/12/2026, sem
  upstream para nunca empurrar para a branch do colega). Se o #505 entrar
  antes, rebase na `main`; se o #505 receber mudanças na revisão, rebase nele.
  Abrir o PR contra a `main` só depois do #505 entrar; antes disso, contra a
  branch dele.
- **PR empilhado na branch do colega** (decisão de 08/12/2026): o PR 1 é
  aberto contra `feat/painel-nivel-instrucao` e mexe nos arquivos dele.
- Arquivos abaixo de 500 linhas, funções de 4 a 20 linhas (`CLAUDE.md`).
- `npm run lint`, `npm test` e `npm run build` antes de cada PR (mexe em
  rota e tipos).

## Abordagens consideradas

1. **Generalizar a aba Ensino Superior em uma aba por nível** — escolhida
   (08/12). Configuração por nível (textos, classes, rótulos); os cards leem
   dela; o Superior acrescenta o card de áreas. Mexe em ~10 arquivos do
   colega, por isso vem num PR só de refactor, sem mudança visual.
2. **Cards próprios para as três abas, sem tocar no Superior.** Zero conflito
   com o #505, mas duplica ~5 cards e deixa duas versões do mesmo card.
3. **Pedir que o colega generalize dentro do #505.** Menos trabalho nosso, mas
   atrasa o PR dele e nos deixa bloqueados.

## Desenho

### Nomes

"Etapa" é a aba de um nível (Sem Instrução, Fundamental, Médio, Superior),
em oposição à Geral. Os símbolos `NivelSuperior*` que valem para qualquer
etapa passam a `NivelEtapa*`; o que é só do Superior (áreas de formação)
mantém o nome.

### PR 1 — refactor: a aba Ensino Superior vira uma aba de etapa

Domínio (`src/features/panels/nivelInstrucao/`):

- **`nivelInstrucaoEtapa.ts` (novo).** `NivelEtapaData = TerritorialSelection
  & { resumo, serie, mapa, estados, corIdade }`, `emptyNivelEtapa(filters)` e
  `loadNivelEtapa(query, nivel, filters)`: resolve a seleção territorial e
  roda as cinco consultas em paralelo, como hoje faz o Superior.
- **`nivelInstrucaoSuperior.ts`.** `NivelInstrucaoSuperiorData = NivelEtapaData
  & { areas }`. `loadNivelInstrucaoSuperior` reaproveita as consultas da etapa
  e acrescenta `loadAreas` **no mesmo `Promise.all`** (sem uma segunda rodada
  de ida ao banco).
- **`nivelInstrucaoVisao.ts`.** Mapa fixo `NIVEL_VISAO_ETAPA: Record<"sem" |
  "fund" | "medio" | "superior", NivelKey>` (`superior → "sup"`).
- **`nivelInstrucaoClasses.ts`.** `NIVEL_MAP_CLASSES: Record<NivelKey, readonly
  QgisClass[]>`, já com os valores reais dos quatro níveis (as tabelas do
  PR 2): um `Record` exige todas as chaves, e as abas seguem desabilitadas,
  então ninguém as vê antes do PR 2. O `INTENTIONAL:` sobre o tom escuro fica
  junto das classes. O mesmo vale para `NIVEL_ETAPA_TEXTS`.
- **`nivelInstrucaoCardState.ts`.** Dependências da etapa (`bigNumbers`,
  `serie`, `map`, `corIdade`); as do Superior = etapa + `areas`.
- **`nivelInstrucaoAnalise.ts`.** `buildNivelEtapaAnalise(input, nivel)`
  (Panorama + Evolução); o rótulo do nível vem da configuração de textos. O
  Superior passa a usá-la. No protótipo, o `niText` é **um só para as quatro
  etapas**: "Em 2022, o Nordeste tinha {n} {lb em minúscula}, ou {p} do
  total." e "Eram {2000} em 2000 e {2010} em 2010." — só a Geral tem texto
  próprio.

Componentes (`src/components/NivelInstrucaoDashboard/`):

- **`nivelInstrucaoTexts.ts`.** `NIVEL_ETAPA_TEXTS: Record<NivelKey, {...}>`
  com, por nível: títulos dos dois números, da série, do mapa e do gráfico por
  idade; o ⓘ do primeiro número; o rótulo do valor (tooltip); o nome do cartaz
  do mapa; a frase do aviso "Não há adultos …". Os ⓘ iguais para todas as
  etapas (percentual, série, mapa, cor/idade) ficam numa constante comum. Os
  textos das áreas ficam com o Superior.
- **Cards** `NivelEtapaBigNumbers` (era `NivelSuperiorBigNumbers`),
  `NivelSerieCard`, `NivelMapCard`, `NivelCorIdadeCard` recebem `nivel:
  NivelKey` e `data: NivelEtapaData`, e leem textos e classes da
  configuração. `nivelSuperiorCardProps.ts` → `nivelEtapaCardProps.ts`.
  `NivelSemSuperiorNotice` → `NivelSemEtapaNotice` (frase por nível).
  `NivelAreasCard` continua do Superior.
- **Layout** `NivelEtapaGrids` / `NivelEtapaEmptyLayout` (eram
  `NivelSuperior*`): a coluna da direita recebe o gráfico por idade e um slot
  opcional embaixo; o Superior passa o `NivelAreasCard` nele. Sem o slot, o
  gráfico por idade estica até a altura do mapa (Figma `19429:209565`).
- **`NivelInstrucaoDashboard.tsx`.** `NivelEtapaDashboard` recebe o nível e o
  slot; o Superior é uma etapa com o card de áreas.

Critério de pronto: Superior idêntico (conferir no gamma e nos testes
existentes); nenhuma aba nova habilitada.

### PR 2 — feat: habilita Sem Instrução, Ensino Fundamental e Ensino Médio

- **Abas.** Tirar `disabled` das três em `NIVEL_INSTRUCAO_VISOES` e atualizar
  o `INTENTIONAL:` e os comentários que dizem "só Geral e Ensino Superior"
  (`nivelInstrucaoTab.ts`, `NivelInstrucaoVisaoTabs.tsx`,
  `NivelInstrucaoDashboard.tsx`).
- **`NivelInstrucaoTab`** ganha `{ visao: "sem" | "fund" | "medio"; data:
  NivelEtapaData }`; `loadNivelInstrucaoTab` / `emptyNivelInstrucaoTab`
  despacham pelo mapa da visão.
- **Textos** (protótipo `NI_TAB` e `BN_INFO`):

  | Campo         | Sem Instrução                                       | Ensino Fundamental                                                | Ensino Médio                                                 |
  | ------------- | --------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ |
  | 1º número     | Adultos sem instrução ou fundamental incompleto     | Adultos com fundamental completo                                  | Adultos com ensino médio completo                            |
  | ⓘ 1º número   | Adultos que não têm instrução ou não concluíram o ensino fundamental. | Adultos cuja etapa mais alta concluída é o ensino fundamental. | Adultos cuja etapa mais alta concluída é o ensino médio. |
  | 2º número     | Percentual de adultos sem instrução ou fundamental incompleto | Percentual de adultos com fundamental completo          | Percentual de adultos com ensino médio completo              |
  | Série         | Série temporal do número de adultos sem instrução ou fundamental incompleto | Série temporal do número de adultos com fundamental completo     | Série temporal do número de adultos com médio completo       |
  | Mapa          | Percentual de adultos sem instrução ou fundamental incompleto | Percentual de adultos com ensino fundamental completo            | Percentual de adultos com ensino médio completo              |
  | Cor e idade   | Adultos sem instrução ou fundamental incompleto por faixa etária e raça | Adultos com ensino fundamental completo por faixa etária e raça   | Adultos com ensino médio completo por faixa etária e raça    |

  O 2º número vem do Figma (o protótipo não tem esse título).

  INTENTIONAL: nos títulos de Sem Instrução, sempre "sem instrução ou
  fundamental incompleto", mesmo onde o Figma e o protótipo dizem só "sem
  instrução": a coluna `sem_instrucao_fund_incomp` junta as duas coisas, e
  "45% sem instrução" afirmaria o que o dado não diz (decisão de Ezequias,
  08/12/2026; avisar o design). Vale também para a frase do aviso "Não há
  adultos …" e para a análise. O rótulo do
  valor no tooltip é o título do 1º número (`NI_TAB.lb`, como no Superior) e
  o nome do cartaz do mapa é o título do mapa em minúscula (como no
  Superior).

  O protótipo é `Painéis · Protótipo navegável · Data Nordeste.html` (fora do
  repositório; blocos `NI_TAB`, `BN_INFO` `bn-ni-*`, `niText`).

- **Classes do mapa** (protótipo `NI_TAB.*.cl`, iguais ao Figma). Fundamental
  e Médio seguem o Superior (escuro = menor %, menos é pior). **Sem
  Instrução inverte** (escuro = maior %, mais é pior), como o analfabetismo;
  o comentário `INTENTIONAL:` precisa dizer isso.

  | Aba         | Classes (cor)                                                                 |
  | ----------- | ----------------------------------------------------------------------------- |
  | Sem         | Até 30% `#FFD65A` · 30,1–45% `#FFBE20` · 45,1–60% `#DD7402` · Acima de 60% `#943D0C` |
  | Fundamental | Até 10% `#943D0C` · 10,1–15% `#DD7402` · 15,1–20% `#FFBE20` · Acima de 20% `#FFD65A` |
  | Médio       | Até 15% `#943D0C` · 15,1–20% `#DD7402` · 20,1–30% `#FFBE20` · Acima de 30% `#FFD65A` |

- **Testes** das três abas: parse da visão, despacho da aba, classes
  (limites 30,0/30,1 etc.), textos por nível nos cards, análise.
- **`docs/README.md`**: atualizar a seção do painel.
- **Conferência no gamma**: a tabela de Objetivos em Nordeste · 2022.

## Decisões minhas (para conferir)

- **Título da série: "Série temporal…" nas três abas.** No Figma, Sem
  Instrução e Fundamental dizem "Dinâmica temporal…", e Médio e Superior
  "Série temporal…". O protótipo e o #505 usam "Série temporal". Vale
  avisar o design.
- **Nome "etapa"** para a aba de um nível e o prefixo `NivelEtapa*`.
- **Superior segue como etapa + slot**, em vez de um layout próprio, para que
  qualquer mudança no layout das etapas chegue às quatro abas.

## O que fica para quem implementa

- Como dividir os arquivos para caber nos limites de tamanho.
- O formato exato do slot da coluna da direita (prop `children`, `extra` etc.).
- Se a frase "Não há adultos …" precisa de ajuste de concordância por nível.
