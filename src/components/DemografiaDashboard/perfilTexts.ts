// Textos do perfil demográfico do protótipo. Ficam fora dos componentes para
// a página (servidor) e o painel (cliente) lerem a mesma redação.

// Fallback da capa: cópia do `abovePanelDescription` do Contentful.
export const PERFIL_LEAD =
  "No painel são reunidos indicadores da população residente das áreas abrangidas pelo Data Nordeste. Nele, é possível consultar o total de habitantes, a distribuição por sexo, faixa etária e cor ou raça, acompanhar a evolução da população entre os Censos de 2000, 2010 e 2022, visualizar rankings municipais e explorar mapa temático que evidencia a distribuição populacional nos diferentes territórios. Os dados podem ser filtrados por ano, área de interesse, estado e município. Essas informações permitem analisar fenômenos demográficos e subsidiar a formulação de políticas públicas voltadas para o desenvolvimento regional.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const PERFIL_CARD_SOURCE = "Fonte: IBGE · Data Nordeste";

// Nota do ⓘ dos cards que comparam municípios entre censos (porte, dinâmica
// populacional e ranking municipal), com a redação da revisão de
// conteúdo dos painéis. Uma cópia só: os três cards mudam juntos.
// O Ranking municipal (antes População por município) saiu daqui: o texto-base dos ⓘ (painéis 2.0) deu a
// ele uma redação própria, que já traz a nota do desmembramento.
export const PERFIL_DESMEMBRAMENTO_NOTE =
  "Alguns municípios foram criados a partir do desmembramento de outros, o que explica a ausência de dados individualizados para esses municípios em censos demográficos anteriores à sua criação. Essas alterações territoriais devem ser consideradas na análise e na comparação dos dados populacionais ao longo do tempo.";

// Textos do ⓘ, do texto-base dos ⓘ dos painéis 2.0 (revisão de conteúdo).
export const PERFIL_POPULACAO_INFO =
  "Total de pessoas que têm residência habitual no território selecionado, no ano de referência.";

// Um item por parágrafo: o feedback dos painéis (10/12/2026) pediu um "enter"
// entre a descrição e a nota do desmembramento, como nos outros cards.
export const PERFIL_MUNICIPIOS_INFO: readonly string[] = [
  "Número de habitantes de cada município no território e no ano selecionados. Ordenado do mais para o menos populoso.",
  "Alguns municípios foram criados pelo desmembramento de outros. O que explica a ausência de dados para esses municípios em censos demográficos anteriores à sua criação. A comparação entre censos pode refletir tanto mudanças na população quanto alterações no território de cada município.",
];

export const PERFIL_SEXO_INFO: readonly string[] = [
  "Número de mulheres e homens na população residente do território e no ano selecionados.",
  "Alguns municípios foram criados pelo desmembramento de outros e, por isso, não têm dados populacionais individualizados nos censos anteriores à sua criação.",
];

// Redação do feedback dos painéis (10/12/2026).
export const PERFIL_PIRAMIDE_INFO =
  "Distribuição da população residente por faixa etária e sexo no território e no ano selecionados. As faixas etárias têm intervalos de 10 anos até os 79 anos. A última reúne pessoas de 80 anos ou mais. Passe o mouse ou toque em uma faixa para consultar os percentuais de mulheres e de homens dentro daquele grupo etário.";

export const PERFIL_SAIBA_MAIS_TITLE = "Saiba mais";

export const PERFIL_SAIBA_MAIS_SUMMARY =
  "O perfil demográfico corresponde ao conjunto de características que ajudam a compreender a composição e a estrutura da população em um determinado território. Essas informações estão organizadas por faixa etária, sexo e cor ou raça, sendo esta última baseada na autodeclaração da população registrada nos Censos Demográficos do Instituto Brasileiro de Geografia e Estatística (IBGE). O conjunto desses elementos contribui para a construção de retratos populacionais que evidenciam a diversidade existente entre municípios, estados e regiões.";

export const PERFIL_SAIBA_MAIS_PARAGRAPHS: readonly string[] = [
  "Para apoiar análises territoriais mais precisas, os municípios são agrupados conforme seu porte populacional. Essa classificação permite distinguir realidades marcadas por diferentes níveis de concentração populacional, o que contribui para uma melhor compreensão da diversidade demográfica dos territórios e das particularidades presentes em cada contexto regional.",
  "Por meio dessas informações, é possível observar mudanças ocorridas ao longo do tempo e compreender aspectos que influenciam a dinâmica populacional e social das localidades. O conhecimento sobre esses dados é fundamental para a identificação de tendências populacionais e demandas sociais, bem como para subsidiar a elaboração de pesquisas, diagnósticos territoriais e políticas públicas mais alinhadas às necessidades dos territórios e ao desenvolvimento regional.",
];
