import type {
  UcOpcao,
  UcUnidade,
  ConservacaoUnidadePanelData,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

// APA Aldeia-Beberibe no gamma (02/12/2026), o exemplo do Figma.
export const ALDEIA_BEBERIBE: UcUnidade = {
  cdCnuc: "261928",
  nome: "Área de Proteção Ambiental Aldeia-Beberibe",
  ano: "2010",
  grupo: "Uso Sustentável",
  categoria: "Área de Proteção Ambiental",
  esfera: "Estadual",
  biomas: "Mata Atlântica",
  areaHa: 31661.75,
  popTotal: 58818,
  popIndigena: 108,
  popQuilombola: 5,
  ppgiri: "Sem informação",
  planoManejo: "Portaria 166/2013 de 08/11/2013",
  atoLegal: "Decreto 34.692/2010 de 17/03/2010",
  conselhoGestor: "Portaria 076/2018 de 08/06/2018",
};

// Em ordem pt-BR, como a carga devolve: a APA é a UC padrão.
export const UC_OPCOES: UcOpcao[] = [
  { cdCnuc: "261928", nome: ALDEIA_BEBERIBE.nome },
  { cdCnuc: "5", nome: "Arie Mangue de Santa Teresa" },
];

/**
 * Aba com a APA Aldeia-Beberibe escolhida; `overrides` muda campos da UC.
 *
 * @example ucTestPanel({ popTotal: null }).unidade?.popTotal // null
 */
export const ucTestPanel = (
  overrides: Partial<UcUnidade> = {},
): ConservacaoUnidadePanelData => ({
  filters: { uc: ALDEIA_BEBERIBE.cdCnuc },
  opcoes: UC_OPCOES,
  unidade: { ...ALDEIA_BEBERIBE, ...overrides },
  contorno: null,
});
