import { formatNumber, formatReaisExtenso } from "@/features/panels/format";
import type { InovaTotais } from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import type {
  PanelAnalysis,
  PanelAnalysisBlock,
} from "@/features/panels/panelAnalysis";

const etapas = (totais: InovaTotais): PanelAnalysisBlock => ({
  title: "Etapas do edital",
  text: `No recorte selecionado, o número de propostas inscritas no edital Inova Cultura foi de ${formatNumber(totais.inscritos)}. Na etapa de habilitação, o total foi de ${formatNumber(totais.habilitados)} e, na de seleção, de ${formatNumber(totais.selecionados)}.`,
});

// INTENTIONAL: um estado ou uma categoria sem projeto selecionado não tem
// subvenção nem contrapartida; "totalizou R$ 0" leria como dado faltando.
const valores = (totais: InovaTotais): PanelAnalysisBlock => {
  if (!totais.selecionados) {
    return {
      title: "Valores dos projetos",
      text: "Nenhum projeto foi selecionado no recorte, por isso não há valores de subvenção nem de contrapartida.",
    };
  }

  return {
    title: "Valores dos projetos",
    text: `O valor das subvenções aos projetos selecionados totalizou ${formatReaisExtenso(totais.subvencao)}, e o das contrapartidas, ${formatReaisExtenso(totais.contrapartida)}. O valor total dos projetos foi de ${formatReaisExtenso(totais.valorTotal)}.`,
  };
};

/**
 * Texto do "Veja análise" do Inova Cultura (modelo do time de dados, seção
 * 24): as três etapas do edital e os valores dos projetos selecionados.
 *
 * IMPORTANT: o modelo soma a `cult_inova.vw_inova` com `nivel = 'Estadual'`
 * (nas linhas municipais as contagens vêm nulas e os valores repetem os do
 * estado). O painel lê as tabelas-base, sem essa duplicação, e a view não tem
 * categoria; por isso o texto usa os mesmos totais dos números do painel e
 * vale nas duas abas. Null sem inscrição no recorte.
 *
 * @example buildInovaCulturaAnalise(totaisInova(recorte), ["Estado: Bahia"])?.blocks[0].title // "Etapas do edital"
 */
export const buildInovaCulturaAnalise = (
  totais: InovaTotais,
  chips: string[],
): PanelAnalysis | null => {
  if (!totais.inscritos) return null;

  return {
    blocks: [etapas(totais), valores(totais)],
    footnote: `Texto gerado conforme os filtros aplicados: ${chips.join(", ")}.`,
  };
};
