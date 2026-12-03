"use client";

import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import type { IdhRankedState } from "@/features/panels/idh/idhClasses";

export type RankingTooltip = { state: IdhRankedState } & TooltipAt;

const pointerPoint = (event: PointerEvent<HTMLElement>): TooltipAt => ({
  x: event.clientX,
  y: event.clientY,
});

// Clique pelo teclado (Enter/Espaço) chega com `detail` 0 e sem posição do
// ponteiro: o balão abre no centro da linha.
const clickPoint = (event: MouseEvent<HTMLElement>): TooltipAt =>
  event.detail === 0
    ? tooltipAtElement(event.currentTarget)
    : { x: event.clientX, y: event.clientY };

// INTENTIONAL: no toque não existe "passar por cima", e o `pointerleave` do
// dedo dispara logo ao soltar; só o mouse abre e fecha o balão ao passar.
const isMouse = (event: PointerEvent<HTMLElement>) =>
  event.pointerType === "mouse";

// Balão aberto pelo clique (celular): fecha ao tocar fora do ranking ou ao
// rolar a página, já que ele fica fixo na tela.
const useCloseOutside = (
  listRef: RefObject<HTMLElement | null>,
  open: boolean,
  close: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!listRef.current?.contains(event.target as Node)) close();
    };

    document.addEventListener("pointerdown", closeOutside);
    window.addEventListener("scroll", close, true);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("scroll", close, true);
    };
  }, [listRef, open, close]);
};

/**
 * Balão do ranking do IDH: abre ao passar o mouse e também ao clicar ou tocar
 * na linha (no celular é o único jeito de vê-lo).
 *
 * @example const { tooltip, listRef, rowHandlers } = useRankingTooltip();
 */
export const useRankingTooltip = () => {
  const [tooltip, setTooltip] = useState<RankingTooltip | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setTooltip(null), []);

  useCloseOutside(listRef, tooltip !== null, close);

  const rowHandlers = (state: IdhRankedState) => ({
    onPointerEnter: (event: PointerEvent<HTMLElement>) =>
      isMouse(event) && setTooltip({ state, ...pointerPoint(event) }),
    onPointerMove: (event: PointerEvent<HTMLElement>) =>
      isMouse(event) && setTooltip({ state, ...pointerPoint(event) }),
    onPointerLeave: (event: PointerEvent<HTMLElement>) =>
      isMouse(event) && close(),
    onShow: (event: MouseEvent<HTMLElement>) =>
      setTooltip({ state, ...clickPoint(event) }),
  });

  return { tooltip, listRef, rowHandlers };
};
