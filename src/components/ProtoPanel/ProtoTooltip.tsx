"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { protoToneStyle } from "@/components/ProtoPanel/protoStyles";
import { useProtoTone } from "@/components/ProtoPanel/protoTone";

export type TooltipAt = { x: number; y: number };

export type TooltipRow = { color: string; label: string; value: string };

/**
 * Onde abrir o tooltip de um elemento focado pelo teclado (sem ponteiro): o
 * centro dele na tela.
 *
 * @example onFocus={(event) => setHover({ point, ...tooltipAtElement(event.currentTarget) })}
 */
export const tooltipAtElement = (element: Element): TooltipAt => {
  const box = element.getBoundingClientRect();

  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

// 14 px ao lado do ponteiro; vira para o outro lado perto da borda da tela.
const placeTooltip = (
  at: TooltipAt,
  size: { width: number; height: number },
) => {
  const left =
    at.x + 14 + size.width > window.innerWidth - 8
      ? at.x - size.width - 14
      : at.x + 14;
  const top =
    at.y + 14 + size.height > window.innerHeight - 8
      ? at.y - size.height - 14
      : at.y + 14;

  return { left: Math.max(8, left), top: Math.max(8, top) };
};

// Caixa escura padrão das dicas; `ProtoTooltipBox` aceita outra largura.
const TOOLTIP_BOX_CLASS =
  "pointer-events-none fixed z-[120] rounded-[8px] bg-[#1b1a1c] px-2.5 py-2 text-[12.5px] leading-[1.4] text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)]";

/**
 * A caixa escura das dicas, sem conteúdo fixo: vai para o `body` (nenhum card
 * a corta), segue o ponteiro e vira para o outro lado perto da borda da tela.
 * Para dicas com mais que linhas de valor, como o detalhe de um projeto.
 *
 * @example <ProtoTooltipBox at={{ x: 120, y: 80 }} widthClassName="w-[320px]"><b>Ceará</b></ProtoTooltipBox>
 */
// 280 px (era 240): "Saldo da balança comercial" com "−$4,35 Bi" quebrava a
// unidade para a linha de baixo (revisão de conteúdo, Lucianna, 11/12/2026).
// A caixa só cresce quando o texto pede; as dicas curtas não mudam.
export const ProtoTooltipBox = ({
  at,
  widthClassName = "max-w-[280px]",
  children,
}: {
  at: TooltipAt;
  widthClassName?: string;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const tone = useProtoTone();
  const [position, setPosition] = useState({ left: at.x + 14, top: at.y + 14 });

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) return;
    setPosition(
      placeTooltip(at, {
        width: element.offsetWidth,
        height: element.offsetHeight,
      }),
    );
  }, [at]);

  return createPortal(
    <div
      ref={ref}
      role="tooltip"
      style={{ ...position, ...protoToneStyle(tone) }}
      className={`${TOOLTIP_BOX_CLASS} ${widthClassName}`}
    >
      {children}
    </div>,
    document.body,
  );
};

/**
 * Dica escura que segue o ponteiro nos gráficos (`.tip` do protótipo). Vai
 * para o `body`, para nenhum card cortá-la; por isso leva o tom do painel no
 * próprio `style`.
 *
 * @example <ProtoTooltip at={{ x: 120, y: 80 }} title="2021" rows={[{ color: "#35b2db", label: "IDH", value: "0,702" }]} />
 */
export const ProtoTooltip = ({
  at,
  title,
  rows,
}: {
  at: TooltipAt;
  title: string;
  rows: TooltipRow[];
}) => (
  <ProtoTooltipBox at={at}>
    <b className="mb-0.5 block text-[13px]">{title}</b>
    {rows.map((row) => (
      <div
        key={row.label}
        className="flex items-center justify-between gap-1.5"
      >
        <span>
          <i
            className="mr-0.5 inline-block size-2 rounded-full"
            style={{ background: row.color }}
          />{" "}
          {row.label}
        </span>
        {/* O valor nunca quebra: número e unidade ("−$4,35 Bi") ficam juntos
            e, se faltar espaço, quem quebra é o rótulo. */}
        <span className="whitespace-nowrap">{row.value}</span>
      </div>
    ))}
  </ProtoTooltipBox>
);
