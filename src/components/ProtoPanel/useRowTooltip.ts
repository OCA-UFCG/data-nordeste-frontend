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

export type RowTooltip<Row> = { row: Row } & TooltipAt;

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

// Balão aberto pelo clique (celular): fecha ao tocar fora da lista ou ao
// rolar a página ou a própria lista, já que ele fica fixo na tela.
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
 * Balão das listas de barras em HTML (rankings): abre ao passar o mouse e
 * também ao clicar ou tocar na linha, que no celular é o único jeito de ver o
 * valor exato. Pedido de 03/12/2026, no IDH, no Perfil e na alfabetização.
 * Se a lista já tem um ref (ex.: `useProgressiveRows`), passe-o em `boxRef`
 * e ignore o `listRef` devolvido.
 *
 * @example const { tooltip, listRef, rowHandlers } = useRowTooltip<TaxaEstado>();
 * <div ref={listRef}>{rows.map((row) => <div {...rowHandlers(row)} />)}</div>
 */
export const useRowTooltip = <Row>(boxRef?: RefObject<HTMLElement | null>) => {
  const [tooltip, setTooltip] = useState<RowTooltip<Row> | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setTooltip(null), []);

  useCloseOutside(boxRef ?? listRef, tooltip !== null, close);

  const rowHandlers = (row: Row) => ({
    onPointerEnter: (event: PointerEvent<HTMLElement>) =>
      isMouse(event) && setTooltip({ row, ...pointerPoint(event) }),
    onPointerMove: (event: PointerEvent<HTMLElement>) =>
      isMouse(event) && setTooltip({ row, ...pointerPoint(event) }),
    onPointerLeave: (event: PointerEvent<HTMLElement>) =>
      isMouse(event) && close(),
    onClick: (event: MouseEvent<HTMLElement>) =>
      setTooltip({ row, ...clickPoint(event) }),
  });

  return { tooltip, listRef, rowHandlers };
};

export type RowTooltipHandlers = ReturnType<
  ReturnType<typeof useRowTooltip>["rowHandlers"]
>;
