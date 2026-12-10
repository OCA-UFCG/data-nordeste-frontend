import { formatNumber, formatPercent } from "@/features/panels/format";
import type { InovaTotais } from "@/features/panels/inovaCultura/inovaCulturaSelectors";

type SelecaoContagem = Pick<
  InovaTotais,
  "habilitados" | "selecionados" | "selecaoEntreHabilitados"
>;

// "1 projeto que cumpriu" × "74 projetos que cumpriram": o recorte de um
// estado ou de uma categoria pode ter um só habilitado ou um só selecionado.
const habilitadosTexto = (habilitados: number): string =>
  habilitados === 1
    ? "Do 1 projeto que cumpriu os requisitos para participar da seleção"
    : `Dos ${formatNumber(habilitados)} projetos que cumpriram os requisitos para participar da seleção`;

const selecionadosTexto = (selecionados: number): string => {
  if (selecionados === 0) return "nenhum foi escolhido";
  if (selecionados === 1) return "1 foi escolhido";

  return `${formatNumber(selecionados)} foram escolhidos`;
};

/**
 * Texto do ⓘ de "Seleção entre habilitados" com os números do recorte, para
 * o leitor ver de onde sai a porcentagem (pedido da equipe, 12/2026). Sem
 * habilitados não há taxa, e o texto diz isso em vez de mostrar uma conta.
 *
 * @example inovaSelecaoInfo({ habilitados: 74, selecionados: 11, selecaoEntreHabilitados: 14.86 }) // "Dos 74 projetos que cumpriram os requisitos para participar da seleção, 11 foram escolhidos para receber o financiamento (14,86%)."
 */
export const inovaSelecaoInfo = (totais: SelecaoContagem): string => {
  if (totais.selecaoEntreHabilitados === null)
    return "Nenhum projeto deste recorte cumpriu os requisitos para participar da seleção.";

  const taxa = formatPercent(totais.selecaoEntreHabilitados, 2);

  return `${habilitadosTexto(totais.habilitados)}, ${selecionadosTexto(totais.selecionados)} para receber o financiamento (${taxa}).`;
};
