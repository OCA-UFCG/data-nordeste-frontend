import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { TerritorialArea } from "@/features/panels/territorialFilters";

// Textos do painel do CAGED (protótipo navegável: `cgContent`, `CG_BN` e
// `renderCg`). Ficam fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Entrada "panels" do Contentful com os textos (a do Power BI que este substitui).
export const CAGED_PANEL_ID = "caged";

// Selo da capa quando o Contentful não responde.
export const CAGED_MACROTHEME = "Economia e Renda";

export const CAGED_TITLE =
  "Cadastro Geral de Empregados e Desempregados (CAGED)";

// Nome na barra de filtros, logo abaixo das abas: o título inteiro virava
// "Cadastro Geral de Empregados e…" (feedback dos painéis, 12/2026, CAGED,
// ajustes gerais 5). A capa continua com o título inteiro.
export const CAGED_SHORT_TITLE = "CAGED";

// Fallback da capa: o texto de abertura do protótipo.
export const CAGED_LEAD =
  "Acompanhe a geração de empregos formais no Nordeste, os setores que mais contratam e o perfil de quem ocupa as vagas.";

// Fonte da imagem baixada.
export const CAGED_SOURCE =
  "Fonte: Ministério do Trabalho e Emprego (MTE) · Data Nordeste";

// Linha "Fonte dos dados" acima do botão do catálogo, com a redação do
// protótipo (`cgContent().src`). O feedback dos painéis (12/2026, CAGED,
// ajustes gerais 2 e 3) a devolveu ao painel, que a deixava de fora pela
// decisão de 30/11/2026, no mesmo estilo dos outros (`ProtoPanelFooter`).
export const CAGED_SOURCE_LINE =
  "Fonte dos dados: Ministério do Trabalho e Emprego (MTE) - Microdados do Novo CAGED.";

// Feedback dos painéis (12/2026, CAGED, ajustes gerais 1 e 4): título curto,
// o texto novo em cinco parágrafos (o primeiro é o resumo) e sempre aberto.
export const CAGED_SAIBA_MAIS_TITLE = "Saiba mais";

export const CAGED_SAIBA_MAIS_SUMMARY =
  "O Cadastro Geral de Empregados e Desempregados (CAGED) é uma das principais fontes de informação sobre o mercado de trabalho formal no Brasil. Por meio dele, é possível acompanhar mensalmente as admissões e desligamentos de trabalhadores com carteira assinada, oferecendo uma visão abrangente da dinâmica do emprego formal e da atividade econômica nos diferentes territórios e períodos.";

export const CAGED_SAIBA_MAIS_PARAGRAPHS = [
  "Os dados do CAGED, como admissões, desligamentos e saldo de empregos (que é calculado pela diferença entre admissões e desligamentos), ajudam a identificar tendências de crescimento ou retração da atividade econômica. Quando as contratações superam as demissões, o saldo é positivo, indicando geração líquida de mais empregos formais. Já a variação relativa mensal do saldo permite acompanhar mudanças recentes no comportamento do mercado de trabalho, evidenciando os momentos de expansão e crescimento, desaceleração ou recuperação econômica.",
  "A análise por setor econômico possibilita compreender quais atividades concentram a geração de empregos em cada período. Em geral, setores como serviços, comércio, indústria, construção civil e agropecuária apresentam comportamentos distintos diante das transformações econômicas, permitindo identificar áreas mais dinâmicas e aquelas que enfrentam maiores desafios na criação de vagas. O monitoramento das ocupações com maior saldo de empregos também contribui para compreender quais perfis profissionais estão sendo mais demandados pelo mercado.",
  "De modo geral, os dados do CAGED permitem analisar a geração de empregos sob uma perspectiva demográfica e social, considerando características como sexo, faixa etária e escolaridade.",
  "Essas informações ajudam a identificar quais grupos populacionais têm sido mais contemplados pela criação de vagas formais e quais enfrentam maiores dificuldades de inserção no mercado de trabalho. Além disso, a distribuição territorial dos saldos de emprego evidencia diferenças entre municípios e regiões, oferecendo uma visão abrangente da dinâmica do emprego formal. Em conjunto, esses indicadores contribuem para o monitoramento das condições do mercado de trabalho e subsidiam políticas voltadas à geração de empregos, à qualificação profissional e ao desenvolvimento econômico.",
] as const;

export const CAGED_VALUE_LABEL = "Saldo de empregos";

export const CAGED_SERIES_LABELS = {
  admissoes: "Admissões",
  desligamentos: "Desligamentos",

  // Feedback dos painéis (12/2026, CAGED, item 7).
  participacao: "Saldo percentual",
} as const;

// Títulos dos cards, na ordem do protótipo (`CG_BN` e `renderCg`).
export const CAGED_CARD_TITLES = {
  admissoes: "Total de admissões no período",
  desligamentos: "Total de desligamentos no período",
  saldo: "Saldo líquido de empregos",
  participacao: "Participação do saldo no acumulado do ano",
  variacao: "Variação mensal do saldo em relação ao mês anterior",
  estadosAbsoluto: "Ranking dos estados por saldo absoluto de emprego",
  estadosPercentual: "Ranking dos estados por saldo percentual de emprego",
  fluxo: "Dinâmica mensal das admissões e desligamentos",
  saldoMensal: "Dinâmica mensal do saldo de empregos",
  setores: "Saldo de empregos por setor econômico",
  fluxoSetores: "Admissões e desligamentos por setor econômico",
  ocupacoes: "Ranking das ocupações com maior saldo de empregos",
  feminino: "Saldo de empregos formais – Feminino",
  masculino: "Saldo de empregos formais – Masculino",
  mapa: "Saldo de emprego por município",
  escolaridade: "Saldo de emprego por grau de escolaridade",
  faixaEtaria: "Saldo de emprego por faixa etária",
  racaCor: "Saldo de emprego por raça ou cor",
} as const;

// Textos dos ⓘ: nos números, a conta de cada um (a spec, 03/12/2026); no
// mapa, o do protótipo. Os dos gráficos ficam em `CAGED_CHART_INFO`.
export const CAGED_INFO = {
  admissoes: "Contratações com carteira assinada registradas no mês.",
  desligamentos:
    "Saídas de empregos com carteira assinada registradas no mês, por qualquer motivo.",
  saldo: "Admissões menos desligamentos no mês.",
  participacao:
    "Saldo do mês dividido pela soma dos saldos de janeiro até ele. Não se aplica quando essa soma é zero ou negativa.",
  variacao:
    "Diferença entre o saldo do mês e o do mês anterior, dividida pelo saldo do mês anterior (em valor absoluto). Janeiro compara com dezembro do ano anterior.",
  feminino: "Admissões menos desligamentos de mulheres no mês.",
  masculino: "Admissões menos desligamentos de homens no mês.",
  mapa: "Distribuição espacial do saldo de empregos formais, calculado pela diferença entre o número de admissões e de desligamentos no mês selecionado.",
} as const;

// INTENTIONAL: ⓘ dos gráficos copiados palavra por palavra do documento de
// feedback dos painéis (12/2026, CAGED, itens 8, 11, 15, 18, 19 e 22 a 24),
// um parágrafo por "enter". Os dois que trazem a lista das situações do saldo
// (itens 6 e 13) ficam em `cagedInfo.tsx`. O item 19 explica a CBO, o que
// também resolve o item 20 ("não está claro o que é CBO").
export const CAGED_CHART_TEXTS = {
  estadosPercentual: [
    [
      "Participação percentual de cada estado no saldo total de emprego formal da área de interesse selecionada, considerando o mês e o ano de referência.",
    ],
    [
      "Os estados são ordenados de forma decrescente pelo percentual, permitindo identificar a contribuição de cada estado para o saldo total de emprego formal. O filtro de município não altera as informações apresentadas neste gráfico.",
    ],
  ],
  fluxo: [
    [
      "Dinâmica mensal do número de admissões e desligamentos de vínculos formais de trabalho, considerando o ano e o recorte geográfico selecionados.",
    ],
    [
      "A comparação entre as duas linhas permite acompanhar a dinâmica do mercado de trabalho formal ao longo do ano, identificando os meses em que o número de admissões foi superior, inferior ou igual ao de desligamentos.",
    ],
  ],
  setores: [
    [
      "Saldo de emprego formal por setor econômico, considerando o mês, o ano e o recorte geográfico selecionados. O saldo de emprego é calculado pela diferença entre o número de admissões e o número de desligamentos registrados em cada setor econômico, podendo ser positivo, negativo ou nulo.",
    ],
    [
      "Os setores são ordenados de forma decrescente pelo saldo de emprego, permitindo identificar aqueles com maior geração líquida ou redução de postos de trabalho formais. A categoria “Não identificado” corresponde aos registros sem identificação do setor econômico.",
    ],
    [
      "Clique em uma coluna do gráfico para consultar o saldo de emprego das atividades econômicas (seções da Classificação Nacional de Atividades Econômicas – CNAE) que compõem o respectivo setor.",
    ],
  ],
  fluxoSetores: [
    [
      "Número de admissões e desligamentos de empregos formais por setor econômico, considerando o mês, o ano e o recorte geográfico selecionados.",
    ],
    [
      "A comparação entre as colunas permite identificar os setores com maior movimentação de empregos formais, bem como aqueles em que o número de admissões foi superior ou inferior ao de desligamentos. A categoria “Não identificado” corresponde aos registros sem identificação do setor econômico.",
    ],
  ],
  ocupacoes: [
    [
      "Ranking das dez ocupações com maior saldo de emprego formal, considerando o mês, o ano e o recorte geográfico selecionados. As ocupações são identificadas de acordo com a Classificação Brasileira de Ocupações (CBO), instrumento que identifica, nomeia e classifica as ocupações existentes no mercado de trabalho brasileiro.",
    ],
    [
      "O saldo de emprego é calculado pela diferença entre o número de admissões e o número de desligamentos registrados em cada ocupação no período de referência. As ocupações são ordenadas de forma decrescente pelo saldo de emprego, permitindo identificar aquelas com os maiores saldos no período analisado.",
    ],
  ],
  escolaridade: [
    [
      "Saldo de emprego formal por grau de escolaridade, considerando o mês, o ano e o recorte geográfico selecionados. O saldo de emprego é calculado pela diferença entre o número de admissões e o número de desligamentos registrados em cada categoria de escolaridade, podendo ser positivo, negativo ou nulo.",
    ],
    [
      "A distribuição do saldo de emprego por grau de escolaridade permite identificar os níveis de instrução em que houve maior geração líquida ou redução de postos de trabalho formais no período analisado.",
    ],
  ],
  faixaEtaria: [
    [
      "Saldo de emprego formal por faixa etária, considerando o mês, o ano e o recorte geográfico selecionados. O saldo de emprego é calculado pela diferença entre o número de admissões e o número de desligamentos registrados em cada faixa etária, podendo ser positivo, negativo ou nulo.",
    ],
    [
      "A distribuição do saldo de emprego por faixa etária permite identificar os grupos etários com maior geração líquida ou redução de postos de trabalho formais no período analisado. A categoria “Desconhecidos” corresponde aos registros sem informação sobre a idade do trabalhador.",
    ],
  ],
  racaCor: [
    [
      "Saldo de emprego formal por cor ou raça, considerando o mês, o ano e o recorte geográfico selecionados. O saldo de emprego é calculado pela diferença entre o número de admissões e o número de desligamentos registrados em cada categoria de cor ou raça, podendo ser positivo, negativo ou nulo.",
    ],
    [
      "A classificação contempla cinco categorias de cor ou raça: branca, preta, parda, amarela e indígena, além das categorias “Não informada” e “Não identificado”, presentes na base de dados.",
    ],
    [
      "A distribuição do saldo de emprego por cor ou raça permite identificar os grupos populacionais com maior geração líquida ou redução de postos de trabalho formais no período analisado.",
    ],
  ],
} as const satisfies Record<string, ProtoInfoText>;

// Aviso acima das colunas dos setores; no celular o setor é uma barra.
export const CAGED_SETOR_HINT = {
  wide: "Clique em uma coluna para ver as atividades do setor",
  narrow: "Toque em um setor para ver as atividades",
} as const;

// Nomes dos setores no eixo do gráfico estreito (celular), onde os seis
// nomes inteiros se tocam.
const SETOR_ABREVIADO: Record<string, string> = {
  "Serviços": "Serv.",
  "Indústria": "Ind.",
  "Agricultura": "Agro.",
  "Construção": "Const.",
  "Comércio": "Com.",
  "Não identificado": "N/I",
};

/**
 * Nome curto do setor para o eixo no celular; o próprio nome quando não há.
 *
 * @example setorAbreviado("Construção") // "Const."
 */
export const setorAbreviado = (setor: string): string =>
  SETOR_ABREVIADO[setor] ?? setor;

// Botão que volta do detalhamento de um setor para todos.
export const CAGED_SETOR_VOLTAR = "Todos os setores";

// A área com a preposição certa ("do Nordeste", "da Caatinga"), para o
// subtítulo e o aviso do ranking percentual.
const AREA_COM_PREPOSICAO: Record<TerritorialArea, string> = {
  nordeste: "do Nordeste",
  semiarido: "do Semiárido",
  caatinga: "da Caatinga",
  sudene: "da Área da Sudene",
};

/**
 * "do Nordeste", "da Caatinga": a área depois de "saldo".
 *
 * @example areaComPreposicao("caatinga") // "da Caatinga"
 */
export const areaComPreposicao = (area: TerritorialArea): string =>
  AREA_COM_PREPOSICAO[area];

/**
 * Aviso do ranking percentual quando o saldo da área no mês é zero ou
 * negativo (a divisão inverteria o sinal).
 *
 * @example avisoSaldoNegativo("nordeste", "dezembro de 2025") // "O saldo do Nordeste em dezembro de 2025 foi negativo; a participação percentual não se aplica."
 */
export const avisoSaldoNegativo = (
  area: TerritorialArea,
  periodo: string,
): string =>
  `O saldo ${areaComPreposicao(area)} em ${periodo} foi negativo; a participação percentual não se aplica.`;
