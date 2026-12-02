"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  PROGRESSIVE_ROWS,
  isNearScrollEnd,
  nextRowCount,
  type ProgressiveRowsOptions,
} from "@/features/panels/progressiveRows";

/**
 * Linhas de uma lista longa que rola dentro do card, montadas aos poucos: o
 * primeiro render (e o HTML do servidor) leva só `initial` linhas, e cada
 * rolagem perto do fim acrescenta mais um passo. Ligue `listRef` e `onScroll`
 * no elemento que rola.
 *
 * @example const { listRef, visibleRows, onScroll } = useProgressiveRows<Row, HTMLUListElement>(rows); <ul ref={listRef} onScroll={onScroll}>{visibleRows.map(renderRow)}</ul>
 */
export const useProgressiveRows = <Row, Box extends HTMLElement = HTMLElement>(
  rows: readonly Row[],
  { initial, step, margin }: ProgressiveRowsOptions = PROGRESSIVE_ROWS,
) => {
  const listRef = useRef<Box>(null);
  const [shown, setShown] = useState(initial);
  const total = rows.length;

  const growNearEnd = useCallback(() => {
    const list = listRef.current;

    // Sem layout (lista escondida, jsdom) não há rolagem a acompanhar; crescer
    // aqui montaria a lista inteira à toa.
    if (!list || list.clientHeight === 0) return;
    if (!isNearScrollEnd(list, margin)) return;
    setShown((current) => nextRowCount(current, total, step));
  }, [margin, step, total]);

  // Depois de cada passo: se as linhas ainda não enchem a área de rolagem (tela
  // alta, card esticado), não haverá evento de rolagem, então cresce de novo.
  useEffect(() => growNearEnd(), [growNearEnd, shown]);

  const visibleRows = useMemo(() => rows.slice(0, shown), [rows, shown]);

  return { listRef, visibleRows, onScroll: growNearEnd };
};
