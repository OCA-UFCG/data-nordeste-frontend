// Textos do painel de nível de instrução, do protótipo navegável
// (`renderNi`, `NI_TAB`, `BN_INFO` e `niContent`). Fora dos componentes para a
// página (servidor) e o painel (cliente) lerem a mesma redação.

import type {
  ProtoInfoText,
  ProtoRichParagraph,
} from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { ProtoSaibaMaisParagraph } from "@/components/ProtoPanel/ProtoSaibaMais";
import { NIVEL_ETAPA_ADULTOS } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

// Fallback da capa: cópia do `abovePanelDescription` da entrada
// `niveldeinstrucao` do Contentful (feedback do nível de instrução, 12/2026,
// Ajustes gerais 1). INTENTIONAL: "quatro áreas"; o Contentful ainda diz
// "quatros" até a equipe de conteúdo corrigir.
export const NIVEL_INSTRUCAO_LEAD =
  "No painel são apresentados dados sobre os níveis de escolaridade dos adultos (25 anos ou mais) residentes nas quatro áreas abrangidas pelo Data Nordeste. Ao navegar pelas abas, é possível encontrar informações sobre o número de pessoas: sem instrução ou com fundamental incompleto, ensino fundamental, ensino médio e ensino superior. Tais conteúdos podem servir para identificar territórios ou grupos populacionais com menor escolaridade, subsidiar o planejamento de políticas públicas mais eficientes e orientar investimentos em educação, alfabetização e qualificação profissional.";

// Fonte escrita nas imagens baixadas: o cartaz do menu ⋯ dos cards
// (NivelInstrucaoShell) e o do mapa (NivelMapCard).
export const NIVEL_INSTRUCAO_CARD_SOURCE = "Fonte: IBGE · Data Nordeste";

// Linha "Fonte dos dados" acima do botão do catálogo, em todas as abas, como
// no Figma (`68:6656`) e no protótipo (`renderNi`). INTENTIONAL: exceção à
// decisão do time de 30/11/2026 (painéis novos sem a linha), pedida em
// 09/12/2026 para seguir o Figma deste painel.
export const NIVEL_INSTRUCAO_SOURCE =
  "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).";

// Rótulo do número no tooltip dos gráficos da aba Geral.
export const NIVEL_INSTRUCAO_VALUE_LABEL = "Adultos";

// Aba Geral (Figma `19429:209399`).
export const NIVEL_GERAL_CARD_TITLES = {
  niveis: "Adultos por nível de instrução",
  sexo: "Adultos por sexo e nível de instrução",
  municipios: "Adultos por município e nível de instrução",
} as const;

// Observação que fecha os ⓘ da Geral, de Sem Instrução e de Fundamental e o
// "Saiba mais". Feedback do nível de instrução (12/2026), itens 2, 5–17 e
// 18: os dados de 2000 são anteriores ao fundamental de nove anos.
export const NIVEL_FUNDAMENTAL_OBS: readonly ProtoRichParagraph[] = [
  [
    { bold: "Obs.:" },
    " No Brasil, o Ensino Fundamental passou de ",
    { bold: "oito para nove anos de duração em 2006" },
    ", com a publicação da Lei Federal nº 11.274, de 6 de fevereiro de 2006.",
  ],
  [
    "A mudança estabeleceu o ingresso obrigatório no Ensino Fundamental aos seis anos de idade, em vez de sete. As redes de ensino tiveram até 2010 para implementar a nova estrutura.",
  ],
];

// Texto do centro da rosca, abaixo do total ("34,5 Mi / adultos").
export const NIVEL_DONUT_CENTER_LABEL = "adultos";

// Textos de uma aba de etapa (Sem Instrução, Ensino Fundamental, Ensino
// Médio e Ensino Superior): os títulos dos cards, o nome da linha de números
// (leitor de tela) e o rótulo do número no tooltip da série, do mapa e das
// colunas (`NI_TAB.lb`). Os ⓘ ficam em `nivelEtapaInfo.ts`.
export type NivelEtapaTexts = {
  statsLabel: string;
  bigNumber: string;
  bigNumberPct: string;
  serie: string;
  map: string;
  corIdade: string;
  valueLabel: string;
};

// O que muda de uma etapa para outra sem seguir a frase dos adultos.
type NivelEtapaTitles = Pick<
  NivelEtapaTexts,
  "statsLabel" | "serie" | "map" | "corIdade"
>;

const capitalizeFirst = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

// Os títulos que repetem os adultos da etapa ("Adultos com …", "Percentual
// de adultos com …") saem de NIVEL_ETAPA_ADULTOS, a mesma frase da análise.
const etapaTexts = (
  nivel: NivelKey,
  titles: NivelEtapaTitles,
): NivelEtapaTexts => ({
  ...titles,
  bigNumber: capitalizeFirst(NIVEL_ETAPA_ADULTOS[nivel]),
  bigNumberPct: `Percentual de ${NIVEL_ETAPA_ADULTOS[nivel]}`,
  valueLabel: capitalizeFirst(NIVEL_ETAPA_ADULTOS[nivel]),
});

// Figma (`19429:209526`, `…209656`, `…209786`, `…209916`) e protótipo
// (`NI_TAB`). INTENTIONAL: Sem Instrução diz "sem instrução ou
// fundamental incompleto" em todos os títulos, mesmo onde o Figma diz só "sem
// instrução" (decisão de 08/12/2026; ver NIVEL_ETAPA_ADULTOS). A série diz
// "Dinâmica temporal" e o card de cor ou raça diz "por faixa etária e por cor
// ou raça" nas quatro (feedback do nível de instrução, 12/2026, itens 9, 11,
// 15, 20, 23 e 27).
export const NIVEL_ETAPA_TEXTS: Record<NivelKey, NivelEtapaTexts> = {
  sem: etapaTexts("sem", {
    statsLabel: "Números dos adultos sem instrução ou fundamental incompleto",
    serie:
      "Dinâmica temporal do número de adultos sem instrução ou fundamental incompleto",
    map: "Percentual de adultos sem instrução ou fundamental incompleto",
    corIdade:
      "Adultos sem instrução ou fundamental incompleto por faixa etária e por cor ou raça",
  }),
  fund: etapaTexts("fund", {
    statsLabel: "Números do ensino fundamental",
    serie: "Dinâmica temporal do número de adultos com fundamental completo",
    map: "Percentual de adultos com ensino fundamental completo",
    corIdade:
      "Adultos com ensino fundamental completo por faixa etária e por cor ou raça",
  }),
  medio: etapaTexts("medio", {
    statsLabel: "Números do ensino médio",
    serie: "Dinâmica temporal do número de adultos com médio completo",
    map: "Percentual de adultos com ensino médio completo",
    corIdade:
      "Adultos com ensino médio completo por faixa etária e por cor ou raça",
  }),
  sup: etapaTexts("sup", {
    statsLabel: "Números do ensino superior",
    serie: "Dinâmica temporal do número de adultos com superior completo",
    map: "Percentual de adultos com ensino superior completo",
    corIdade:
      "Adultos com ensino superior completo por faixa etária e por cor ou raça",
  }),
};

// Card "Áreas de formação", só do Ensino Superior.
// WARNING: as áreas não somam o superior completo (Nordeste 2022: 4,78 Mi
// contra 4,49 Mi; conferido no gamma em 07/12/2026) por dois motivos: vêm de
// outra tabela do Censo (graduados por área, sem faixa etária) e a tabela de
// origem tem linhas repetidas e diferentes por município e área (Campestre
// (AL) 2022: "Saúde e bem-estar" em 6 linhas, uma de 19.110 para 316 adultos
// com superior completo). Avisado à equipe de dados em 07/12/2026; detalhes
// em AREA_VIEW. O ⓘ avisa sem prometer que os números estão certos.
// Feedback do nível de instrução (12/2026), item 30: os dois primeiros
// parágrafos. INTENTIONAL: o 3º, o aviso, não está no documento e fica
// enquanto o dado vier duplicado (decisão de 14/12/2026).
export const NIVEL_AREAS_TEXTS: { title: string; info: ProtoInfoText } = {
  title: "Áreas de formação",
  info: [
    [
      "Número de pessoas de 25 anos ou mais de idade com ensino superior completo, segundo a área de formação acadêmica, considerando o ano censitário e o recorte geográfico selecionados.",
    ],
    [
      "As áreas de formação agrupam os cursos de graduação de acordo com suas características e campos de conhecimento, conforme a classificação utilizada pelo Instituto Brasileiro de Geografia e Estatística (IBGE). As categorias são ordenadas de forma decrescente pelo número de pessoas, permitindo identificar as áreas de formação predominantes na população com ensino superior completo.",
    ],
    [
      "Esses números podem não bater com o total de adultos com superior completo.",
    ],
  ],
};

// Fim do subtítulo de cada card, depois do lugar e do ano.
export const NIVEL_SERIE_PERIOD = "2000, 2010 e 2022";

// Feedback do nível de instrução (12/2026), item 13: "Percentual" no lugar
// de "%", em todas as abas.
export const NIVEL_CORIDADE_SUBTITLE =
  "Percentual de cada cor ou raça por idade";

// Feedback do nível de instrução (12/2026), itens 2 e 3: título curto, texto
// novo e sempre aberto (`alwaysOpen` no NivelInstrucaoPageFrame). Única
// mudança no texto do documento: "quanto as transformações" (sem crase), como
// no `description` da entrada `niveldeinstrucao` do Contentful.
export const NIVEL_INSTRUCAO_SAIBA_MAIS_TITLE = "Saiba mais";

export const NIVEL_INSTRUCAO_SAIBA_MAIS_SUMMARY =
  "O nível de instrução representa o grau mais elevado de escolaridade alcançado por uma pessoa. Esse indicador permite compreender como a população adulta está distribuída entre diferentes etapas da educação formal, desde aqueles que não concluíram a educação básica até os que possuem formação superior.";

export const NIVEL_INSTRUCAO_SAIBA_MAIS_PARAGRAPHS: readonly ProtoSaibaMaisParagraph[] =
  [
    "Essa análise ajuda a identificar avanços educacionais ao longo do tempo e diferenças entre grupos populacionais e territórios. De modo geral, maiores níveis de escolaridade estão associados a melhores oportunidades de inserção no mercado de trabalho, acesso à renda e participação social.",
    "Para fins de análise, a população é classificada conforme o nível mais alto de ensino concluído. Essa classificação inclui pessoas sem instrução ou com ensino fundamental incompleto, com ensino fundamental completo, com ensino médio completo e com ensino superior completo.",
    "Ao interpretar os dados, é importante considerar que as mudanças observadas ao longo dos censos refletem tanto a ampliação do acesso à educação quanto as transformações sociais ocorridas entre as gerações. Dessa forma, o indicador contribui para compreender a evolução da escolaridade da população e os desafios ainda existentes para a redução das desigualdades educacionais.",
    ...NIVEL_FUNDAMENTAL_OBS,
  ];
