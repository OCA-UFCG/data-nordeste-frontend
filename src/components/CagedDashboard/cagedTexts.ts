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

// Fallback da capa: o texto de abertura do protótipo.
export const CAGED_LEAD =
  "Acompanhe a geração de empregos formais no Nordeste, os setores que mais contratam e o perfil de quem ocupa as vagas.";

// Fonte da imagem baixada. INTENTIONAL: a página não repete a linha "Fonte dos
// dados" acima do botão do catálogo, que o protótipo tem (pedido da equipe
// para os painéis novos, 30/11/2026; a Exportação também a deixa de fora).
export const CAGED_SOURCE =
  "Fonte: Ministério do Trabalho e Emprego (MTE) · Data Nordeste";

export const CAGED_SAIBA_MAIS_TITLE = "Saiba mais sobre o CAGED";

export const CAGED_SAIBA_MAIS_SUMMARY =
  "O Novo CAGED registra as admissões e os desligamentos de trabalhadores com carteira assinada. O saldo é a diferença entre os dois.";

export const CAGED_SAIBA_MAIS_PARAGRAPHS = [
  "O painel permite identificar os setores mais dinâmicos e o perfil da força de trabalho.",
  "As informações podem subsidiar pesquisas, políticas públicas e estratégias de desenvolvimento regional.",
] as const;

export const CAGED_VALUE_LABEL = "Saldo de empregos";

export const CAGED_SERIES_LABELS = {
  admissoes: "Admissões",
  desligamentos: "Desligamentos",
  participacao: "Participação no saldo",

  // Linha do tooltip do fluxo, comum às duas séries (o título já diz qual).
  vinculos: "Vínculos",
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
  fluxo: "Evolução mensal das admissões e desligamentos",
  saldoMensal: "Evolução mensal do saldo de empregos",
  setores: "Saldo de empregos por setor econômico",
  fluxoSetores: "Admissões e desligamentos por setor econômico",
  ocupacoes: "Ranking das ocupações com maior saldo de empregos",
  feminino: "Saldo de empregos formais – Feminino",
  masculino: "Saldo de empregos formais – Masculino",
  mapa: "Saldo por município",
  escolaridade: "Saldo de emprego por grau de escolaridade",
  faixaEtaria: "Saldo de emprego por faixa etária",
  racaCor: "Saldo de emprego por raça ou cor",
} as const;

// Textos dos ⓘ: os do protótipo nos gráficos; nos números, a conta de cada um
// (a spec, 03/12/2026).
export const CAGED_INFO = {
  admissoes: "Contratações com carteira assinada registradas no mês.",
  desligamentos:
    "Saídas de empregos com carteira assinada registradas no mês, por qualquer motivo.",
  saldo: "Admissões menos desligamentos no mês.",
  participacao:
    "Saldo do mês dividido pela soma dos saldos de janeiro até ele. Não se aplica quando essa soma é zero ou negativa.",
  variacao:
    "Diferença entre o saldo do mês e o do mês anterior, dividida pelo saldo do mês anterior (em valor absoluto). Janeiro compara com dezembro do ano anterior.",
  estadosAbsoluto: "Admissões menos desligamentos em cada estado.",
  estadosPercentual:
    "Quanto cada estado representa no saldo da área. O filtro de município não muda este card.",
  fluxo: "Admissões e desligamentos em cada mês do ano filtrado.",
  saldoMensal: "Saldo de empregos em cada mês do ano filtrado.",
  setores:
    "Admissões menos desligamentos em cada setor da economia no mês. Clique em um setor para ver o saldo das atividades (seções da CNAE) que o compõem.",
  fluxoSetores:
    "Admissões (para cima) e desligamentos (para baixo) em cada setor da economia no mês.",
  ocupacoes:
    "As dez ocupações (CBO) com maior saldo de empregos no mês, no recorte filtrado.",
  feminino: "Admissões menos desligamentos de mulheres no mês.",
  masculino: "Admissões menos desligamentos de homens no mês.",
  mapa: "Cada município na cor da faixa do seu saldo de empregos no mês. Clique em um município para filtrar os dados do painel.",
  escolaridade:
    "Admissões menos desligamentos no mês, pelo grau de instrução de quem foi admitido ou desligado.",
  faixaEtaria:
    "Admissões menos desligamentos no mês, pela idade de quem foi admitido ou desligado.",
  racaCor:
    "Admissões menos desligamentos no mês, pela raça ou cor declarada de quem foi admitido ou desligado.",
} as const;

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
