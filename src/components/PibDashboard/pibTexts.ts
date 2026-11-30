// Textos do painel do PIB do protótipo. Ficam fora dos componentes para a
// página (servidor) e o painel (cliente) lerem a mesma redação.

// Fallback da capa: cópia do `abovePanelDescription` do Contentful.
export const PIB_LEAD =
  "Os dados reunidos neste painel permitem explorar diferentes indicadores da atividade econômica dos estados e municípios que compõem as áreas de abrangência do Data Nordeste. As informações incluem o Produto Interno Bruto (PIB) total e per capita desses territórios, o total de impostos, o Valor Adicionado Bruto (VAB) por setor e as atividades econômicas que mais têm participação no PIB. Tais conteúdos podem subsidiar decisões relacionadas ao planejamento econômico, à definição de prioridades de investimento, ao fortalecimento de setores estratégicos e à redução das desigualdades entre os territórios.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const PIB_CARD_SOURCE = "Fonte: IBGE · Data Nordeste";

// Títulos dos dois cards de linha, também no rótulo do SVG e na imagem
// baixada. Eram um card só até 26/11/2026; ver `pibLineChart.ts`.
export const PIB_LINE_TITLES = {
  pib: "Dinâmica temporal do PIB",
  perCapita: "Dinâmica temporal do PIB per capita",
} as const;

// Título do card do mapa, também no subtítulo da tela cheia e no rótulo.
export const PIB_MAP_TITLE = "PIB por município";

// Trecho do ⓘ do VAB que o card destaca em negrito.
export const PIB_VAB_TERM = "Valor Adicionado Bruto (VAB)";

// ⓘ da equipe de conteúdo: um item por parágrafo, com o termo definido (em
// negrito no card) separado do resto.
export type PibInfoParagraph = { term?: string; rest: string };

const PIB_DEFINITION: PibInfoParagraph = {
  term: "Produto Interno Bruto (PIB)",
  rest: " é a soma de todos os bens e serviços finais produzidos em um país, estado ou município durante um determinado período.",
};

const PIB_PER_CAPITA_DEFINITION: PibInfoParagraph = {
  term: "PIB per capita",
  rest: " indica a produção econômica média por habitante. É obtido dividindo-se o PIB total pela população do município. Em 2023, foi usada a população do Censo Demográfico de 2022, segundo nota do Instituto Brasileiro de Geografia e Estatística (IBGE).",
};

const PIB_CURRENT_PRICES_NOTE: PibInfoParagraph = {
  rest: "Obs.: Os valores do PIB são apresentados a preços correntes de cada ano. A evolução nominal incorpora tanto variações na produção quanto nos preços.",
};

// ⓘ do mapa: só o PIB e a Obs.
export const PIB_MAP_INFO: readonly PibInfoParagraph[] = [
  PIB_DEFINITION,
  PIB_CURRENT_PRICES_NOTE,
];

// ⓘ de cada big number: a definição do próprio indicador e a Obs., que vale
// para os dois.
export const PIB_BIG_NUMBER_INFO = {
  pib: [PIB_DEFINITION, PIB_CURRENT_PRICES_NOTE],
  perCapita: [PIB_PER_CAPITA_DEFINITION, PIB_CURRENT_PRICES_NOTE],
} as const satisfies Record<string, readonly PibInfoParagraph[]>;

// ⓘ de cada card de linha: o mesmo texto do big number do indicador. Com a
// linha num card só, o ⓘ trazia as duas definições juntas.
export const PIB_LINE_INFO = PIB_BIG_NUMBER_INFO;

export const PIB_ATIVIDADE_INFO: readonly PibInfoParagraph[] = [
  {
    term: "Participação da atividade com maior Valor Adicionado Bruto (VAB) no Produto Interno Bruto (PIB)",
    rest: " representa o percentual do PIB que é gerado pela atividade econômica de maior VAB no local selecionado. Esse indicador mostra o quanto a principal atividade econômica contribui para a geração de riqueza local.",
  },
  {
    rest: "Obs.: Enquanto nenhum município estiver selecionado, o gráfico apresenta um ranking das atividades com maior VAB. Ao selecionar um município, o gráfico passa a mostrar a participação da atividade de maior VAB no PIB do município selecionado.",
  },
];

// Unidade do subtítulo do card de atividade.
export const PIB_ATIVIDADE_UNIT = "Percentual do PIB (%)";

// Textos do ⓘ de cada card, do protótipo.
export const PIB_CARD_INFO = {
  vab: `${PIB_VAB_TERM} por setor representa o quanto cada setor da economia contribui para a geração de riqueza, ou seja, para o Produto Interno Bruto (PIB).`,
} as const;

export const PIB_SAIBA_MAIS_TITLE = "Saiba mais";

export const PIB_SAIBA_MAIS_SUMMARY =
  "O Produto Interno Bruto (PIB) é um indicador que representa a riqueza gerada em um território a partir da produção de bens e serviços em determinado período. Sua análise permite acompanhar a evolução econômica dos estados e municípios, identificar diferenças regionais e compreender como as atividades produtivas contribuem para o desenvolvimento local.";

export const PIB_SAIBA_MAIS_PARAGRAPHS: readonly string[] = [
  "Além do valor total produzido, o painel apresenta o PIB per capita, que relaciona a riqueza gerada ao número de habitantes, e o Valor Adicionado Bruto (VAB), indicador que mostra a contribuição dos diferentes setores econômicos para a formação do PIB.",
  "Outro aspecto importante é a participação da atividade com maior VAB no PIB, que evidencia o grau de concentração econômica do território. Quanto maior essa participação, maior tende a ser a dependência da economia em relação a um setor específico.",
  "Os dados apresentados no painel têm como fonte o IBGE, responsável pelo cálculo do PIB e de seus componentes para estados e municípios.",
];
