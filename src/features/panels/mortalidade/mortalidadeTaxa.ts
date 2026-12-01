// Definição do DATASUS: óbitos de menores de 1 ano para cada mil nascidos
// vivos no mesmo ano e lugar.
const POR_MIL = 1000;

/**
 * Taxa de mortalidade infantil a partir das contagens. Sem nascidos vivos não
 * há taxa (null), em vez de 0 ou Infinity.
 *
 * @example taxaMortalidadeInfantil(8907, 679235) // 13.113...
 */
export const taxaMortalidadeInfantil = (
  obitos: number,
  nascidos: number,
): number | null => (nascidos > 0 ? (obitos * POR_MIL) / nascidos : null);
