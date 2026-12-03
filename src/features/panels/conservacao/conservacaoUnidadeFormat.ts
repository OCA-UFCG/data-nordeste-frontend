import {
  capitalizeScale,
  formatNumber,
  formatNumberCompact,
} from "@/features/panels/format";
import type { HBarRow, HBarSize } from "@/features/panels/hbarChart";
import type { UcUnidade } from "@/features/panels/conservacao/conservacaoUnidadePanel";

// Verde-escuro das barras de população no Figma (`19425:201619`).
export const UC_POPULACAO_COR = "#1f290a";

// Barras grossas do Figma: três linhas de 92 px com barras de 76.
export const UC_POPULACAO_TAMANHO: HBarSize = { row: 92, bar: 76 };

/**
 * Área da UC no big number: compacta a partir de mil hectares ("31,7 Mil");
 * abaixo disso, com uma casa, para uma RPPN de 0,5 ha não virar "1" nem "0".
 *
 * @example formatUcArea(31661.75) // "31,7 Mil"
 */
export const formatUcArea = (hectares: number): string =>
  hectares >= 1000
    ? capitalizeScale(formatNumberCompact(hectares, 1))
    : formatNumber(hectares, 1);

/**
 * Biomas da UC com vírgulas: a view os junta com " - ".
 *
 * @example formatUcBiomas("Área Marinha - Caatinga") // "Área Marinha, Caatinga"
 */
export const formatUcBiomas = (biomas: string): string =>
  biomas.split(" - ").join(", ");

const bar = (label: string, value: number): HBarRow => ({
  label,
  value,
  color: UC_POPULACAO_COR,
});

/**
 * Barras do card de população. Zero é valor (UC sem moradores); null some,
 * porque uma barra "0" afirmaria um zero que o Censo não deu. Sem o total,
 * não há barra nenhuma.
 *
 * @example ucPopulacaoRows(aldeia).map((row) => row.value) // [58818, 108, 5]
 */
export const ucPopulacaoRows = (uc: UcUnidade): HBarRow[] => {
  if (uc.popTotal === null) return [];
  const grupos: [string, number | null][] = [
    ["Total", uc.popTotal],
    ["Indígena", uc.popIndigena],
    ["Quilombola", uc.popQuilombola],
  ];

  return grupos.flatMap(([label, value]) =>
    value === null ? [] : [bar(label, value)],
  );
};

/**
 * A frase abaixo das barras quando falta a população indígena ou a
 * quilombola. Null quando não falta nada, ou quando falta o total (aí o card
 * troca o gráfico por um aviso).
 *
 * @example ucPopulacaoFaltante({ ...aldeia, popIndigena: null }) // "Sem dado de população indígena para esta UC."
 */
export const ucPopulacaoFaltante = (uc: UcUnidade): string | null => {
  if (uc.popTotal === null) return null;
  const faltam = [
    uc.popIndigena === null ? "indígena" : null,
    uc.popQuilombola === null ? "quilombola" : null,
  ].filter((grupo) => grupo !== null);

  return faltam.length
    ? `Sem dado de população ${faltam.join(" e ")} para esta UC.`
    : null;
};
