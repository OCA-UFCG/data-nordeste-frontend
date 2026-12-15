// ⓘ das abas de etapa (Sem Instrução, Ensino Fundamental, Ensino Médio e
// Ensino Superior), do feedback do nível de instrução (12/2026), itens 8–29.
// Cada etapa tem os seus: antes, só o primeiro número mudava de uma etapa
// para outra. Os da aba Geral, com lista, ficam em `nivelGeralInfo.tsx`.

import { NIVEL_FUNDAMENTAL_OBS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import type {
  ProtoInfoText,
  ProtoRichParagraph,
} from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

export type NivelEtapaInfo = Record<
  "bigNumber" | "bigNumberPct" | "serie" | "map" | "corIdade",
  ProtoInfoText
>;

const paragrafos = (...texts: string[]): readonly ProtoRichParagraph[] =>
  texts.map((text) => [text]);

// A Obs. do fundamental de nove anos fecha os ⓘ de Sem Instrução e de
// Fundamental, menos os do mapa, como no documento.
const comObs = (...texts: string[]): readonly ProtoRichParagraph[] => [
  ...paragrafos(...texts),
  ...NIVEL_FUNDAMENTAL_OBS,
];

// Fim comum aos ⓘ dos quatro mapas. O documento só trouxe os de Fundamental
// (item 19) e de Médio (item 21); Sem Instrução e Superior seguem o mesmo
// molde a pedido da Lucianna (comentário de 14/12/2026).
const MAPA_FECHO =
  "O valor é calculado sobre o total de adultos do município. Na legenda, o número entre parênteses indica quantos municípios estão em cada faixa percentual.";

// Começo comum do 3º parágrafo dos ⓘ de cor ou raça (itens 12, 17, 25 e 29).
const CORES_RACA =
  "As diferentes cores representam as cinco categorias de cor ou raça: amarela, branca, indígena, parda e preta. A soma dos percentuais das faixas etárias de cada categoria de cor ou raça corresponde a 100%, ressalvadas eventuais diferenças decorrentes de arredondamento.";

const SEM_INFO: NivelEtapaInfo = {
  bigNumber: comObs(
    "Número de pessoas de 25 anos ou mais de idade que não frequentaram a escola ou não concluíram o ensino fundamental, considerando o ano censitário e o recorte geográfico selecionados. Essa categoria corresponde ao menor nível de instrução da classificação adotada pelo Instituto Brasileiro de Geografia e Estatística (IBGE).",
  ),
  bigNumberPct: comObs(
    "Percentual da população de 25 anos ou mais de idade que não frequentou a escola ou não concluiu o ensino fundamental, considerando o ano censitário e o recorte geográfico selecionados. O indicador é calculado dividindo-se o número de pessoas de 25 anos ou mais sem instrução ou com ensino fundamental incompleto pelo total da população dessa faixa etária considerada no indicador e multiplicando-se o resultado por 100.",
    "Esse percentual permite identificar a proporção da população de 25 anos ou mais que não concluiu a etapa fundamental da educação básica. É importante destacar que esse indicador não corresponde à taxa de analfabetismo, uma vez que pessoas sem instrução ou com ensino fundamental incompleto podem ser alfabetizadas.",
  ),
  serie: comObs(
    "Dinâmica do número de pessoas de 25 anos ou mais de idade sem instrução ou com ensino fundamental incompleto, com base nos dados dos Censos Demográficos de 2000, 2010 e 2022, considerando o recorte geográfico selecionado.",
    "A comparação entre os três censos permite acompanhar as mudanças no contingente populacional que não concluiu o ensino fundamental ao longo do período analisado. Os valores apresentados correspondem ao número absoluto de pessoas, não considerando proporcionalmente o crescimento populacional entre os censos.",
  ),

  // INTENTIONAL: não diz "cujo nível de escolaridade mais alto concluído",
  // como os itens 19 e 21, porque quem está nesta categoria não concluiu
  // etapa alguma; cita a categoria, como os outros ⓘ da aba.
  map: `O mapa mostra o percentual de adultos sem instrução ou com ensino fundamental incompleto. ${MAPA_FECHO}`,
  corIdade: comObs(
    "Distribuição percentual da população de 25 anos ou mais de idade sem instrução ou com ensino fundamental incompleto, por faixa etária e cor ou raça, considerando o ano censitário e o recorte geográfico selecionados.",
    "Para cada categoria de cor ou raça, o percentual é calculado dividindo-se o número de pessoas sem instrução ou com ensino fundamental incompleto de determinada faixa etária pelo total de pessoas desse nível de instrução da respectiva categoria de cor ou raça e multiplicando-se o resultado por 100.",
    `${CORES_RACA} Essa distribuição permite identificar as faixas etárias em que se concentra a população sem instrução ou com ensino fundamental incompleto de cada grupo de cor ou raça.`,
  ),
};

const FUND_INFO: NivelEtapaInfo = {
  bigNumber: comObs(
    "Número de pessoas de 25 anos ou mais de idade que concluíram o ensino fundamental, mas não concluíram o ensino médio, considerando o ano censitário e o recorte geográfico selecionados. Essa categoria contempla tanto as pessoas que concluíram o ensino fundamental e não ingressaram no ensino médio quanto aquelas que ingressaram, mas não concluíram essa etapa de ensino.",
  ),
  bigNumberPct: comObs(
    "Percentual da população de 25 anos ou mais de idade que concluiu o ensino fundamental, mas não concluiu o ensino médio, considerando o ano censitário e o recorte geográfico selecionados. Essa categoria contempla tanto as pessoas que concluíram o ensino fundamental e não ingressaram no ensino médio quanto aquelas que ingressaram, mas não concluíram essa etapa de ensino.",
  ),
  serie: comObs(
    "Dinâmica temporal do número de pessoas de 25 anos ou mais de idade com ensino fundamental completo e médio incompleto, com base nos dados dos Censos Demográficos de 2000, 2010 e 2022, considerando o recorte geográfico selecionado. Essa categoria contempla as pessoas que concluíram o ensino fundamental, mas não concluíram o ensino médio. A comparação entre os três censos permite acompanhar as mudanças no contingente populacional com esse nível de instrução ao longo do período analisado.",
  ),
  map: `O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino fundamental. ${MAPA_FECHO}`,
  corIdade: comObs(
    "Distribuição percentual da população de 25 anos ou mais de idade com ensino fundamental completo e médio incompleto, por faixa etária e cor ou raça, considerando o ano censitário e o recorte geográfico selecionados.",
    "Para cada categoria de cor ou raça, o percentual é calculado dividindo-se o número de pessoas com ensino fundamental completo e médio incompleto de determinada faixa etária pelo total de pessoas desse nível de instrução da respectiva categoria de cor ou raça e multiplicando-se o resultado por 100.",
    `${CORES_RACA} Essa distribuição permite identificar as faixas etárias em que se concentra a população com esse nível de instrução em cada grupo de cor ou raça.`,
  ),
};

const MEDIO_INFO: NivelEtapaInfo = {
  bigNumber:
    "Número de pessoas de 25 anos ou mais de idade que concluíram o ensino médio, mas não concluíram o ensino superior, considerando o ano censitário e o recorte geográfico selecionados. Essa categoria contempla tanto as pessoas que concluíram o ensino médio e não ingressaram no ensino superior quanto aquelas que ingressaram, mas não concluíram um curso de graduação.",
  bigNumberPct:
    "Percentual da população de 25 anos ou mais de idade que concluiu o ensino médio, mas não concluiu o ensino superior, considerando o ano censitário e o recorte geográfico selecionados. Essa categoria contempla tanto as pessoas que concluíram o ensino médio e não ingressaram no ensino superior quanto aquelas que ingressaram, mas não concluíram um curso de graduação.",
  serie:
    "Dinâmica temporal do número de pessoas de 25 anos ou mais de idade com ensino médio completo e superior incompleto, com base nos dados dos Censos Demográficos de 2000, 2010 e 2022, considerando o recorte geográfico selecionado. Essa categoria contempla as pessoas que concluíram o ensino médio, mas não concluíram o ensino superior. A comparação entre os três censos permite acompanhar as mudanças no contingente populacional com esse nível de instrução ao longo do período analisado.",
  map: `O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino médio. ${MAPA_FECHO}`,
  corIdade: paragrafos(
    "Distribuição percentual da população de 25 anos ou mais de idade com ensino médio completo e superior incompleto, por faixa etária e cor ou raça, considerando o ano censitário e o recorte geográfico selecionados.",
    "Para cada categoria de cor ou raça, o percentual é calculado dividindo-se o número de pessoas com ensino médio completo e superior incompleto de determinada faixa etária pelo total de pessoas desse nível de instrução da respectiva categoria de cor ou raça e multiplicando-se o resultado por 100.",
    `${CORES_RACA} Essa distribuição permite identificar as faixas etárias em que se concentra a população com esse nível de instrução em cada grupo de cor ou raça.`,
  ),
};

const SUP_INFO: NivelEtapaInfo = {
  bigNumber:
    "Número de pessoas de 25 anos ou mais de idade que concluíram um curso de graduação (ensino superior), considerando o ano censitário e o recorte geográfico selecionados. Essa categoria contempla as pessoas com ensino superior completo, independentemente de terem cursado ou concluído uma pós-graduação (especialização, mestrado ou doutorado), e corresponde ao nível de instrução mais elevado da classificação adotada pelo Instituto Brasileiro de Geografia e Estatística (IBGE).",
  bigNumberPct:
    "Percentual da população de 25 anos ou mais de idade que concluiu um curso de graduação (ensino superior), considerando o ano censitário e o recorte geográfico selecionados. Essa categoria contempla também as pessoas que cursaram ou concluíram uma pós-graduação (especialização, mestrado ou doutorado).",

  // INTENTIONAL: o item 28 trouxe o texto do Médio ("com ensino médio
  // completo e superior incompleto"); adaptado ao superior no molde dos itens
  // 16 e 24 até a revisora confirmar (decisão de 14/12/2026).
  serie:
    "Dinâmica temporal do número de pessoas de 25 anos ou mais de idade com ensino superior completo, com base nos dados dos Censos Demográficos de 2000, 2010 e 2022, considerando o recorte geográfico selecionado. Essa categoria contempla as pessoas que concluíram um curso de graduação. A comparação entre os três censos permite acompanhar as mudanças no contingente populacional com esse nível de instrução ao longo do período analisado.",
  map: `O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino superior. ${MAPA_FECHO}`,
  corIdade: paragrafos(
    "Distribuição percentual da população de 25 anos ou mais de idade com ensino superior completo, por faixa etária e cor ou raça, considerando o ano censitário e o recorte geográfico selecionados.",
    "Para cada categoria de cor ou raça, o percentual é calculado dividindo-se o número de pessoas com ensino superior completo de determinada faixa etária pelo total de pessoas de 25 anos ou mais com esse nível de instrução da respectiva categoria de cor ou raça e multiplicando-se o resultado por 100.",
    `${CORES_RACA} Essa distribuição permite identificar as faixas etárias em que se concentra a população com ensino superior completo de cada grupo de cor ou raça.`,
  ),
};

/**
 * Textos dos ⓘ de cada etapa: os dois números, a série, o mapa e o card de
 * cor ou raça. Passe por `protoInfoContent` antes de pôr no card.
 *
 * @example <ProtoCardInfo title={title} text={protoInfoContent(NIVEL_ETAPA_INFO.fund.serie)} />
 */
export const NIVEL_ETAPA_INFO: Record<NivelKey, NivelEtapaInfo> = {
  sem: SEM_INFO,
  fund: FUND_INFO,
  medio: MEDIO_INFO,
  sup: SUP_INFO,
};
