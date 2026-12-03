// Medidas de rolagem de uma lista (as do DOM: `element.scrollTop` etc.).
export type ScrollBox = {
  scrollTop: number;
  clientHeight: number;
  scrollHeight: number;
};

// `initial`: linhas no primeiro render (também o HTML do servidor); `step`:
// linhas acrescentadas cada vez que a rolagem chega perto do fim; `margin`:
// distância do fim, em px, em que as próximas linhas já entram.
export type ProgressiveRowsOptions = {
  initial: number;
  step: number;
  margin: number;
};

// PERF: as listas de municípios têm até ~1.800 linhas; montar todas no
// servidor deixava o HTML do /demo/destino-do-lixo com 4,7 MB (4,0 MB só a
// lista) e o celular com ~2 s de bloqueio na carga (gamma, 02/12/2026). A
// lista rola dentro do card com ~430 px: 40 linhas cobrem umas três telas.
export const PROGRESSIVE_ROWS: ProgressiveRowsOptions = {
  initial: 40,
  step: 160,
  margin: 600,
};

/**
 * Se a rolagem está a `margin` px do fim (ou se a lista nem rola).
 *
 * @example isNearScrollEnd({ scrollTop: 900, clientHeight: 430, scrollHeight: 1500 }, 600) // true
 */
export const isNearScrollEnd = (
  { scrollTop, clientHeight, scrollHeight }: ScrollBox,
  margin: number,
): boolean => scrollHeight - scrollTop - clientHeight <= margin;

/**
 * Quantas linhas mostrar depois de mais um passo, sem passar do total.
 *
 * @example nextRowCount(40, 1794, 160) // 200
 */
export const nextRowCount = (
  shown: number,
  total: number,
  step: number,
): number => Math.min(total, shown + step);
