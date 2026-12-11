"use client";

import { type CSSProperties, type ReactNode, useState } from "react";
import {
  ProtoTooltip,
  tooltipAtElement,
  type TooltipAt,
  type TooltipRow,
} from "@/components/ProtoPanel/ProtoTooltip";

export type AlfabetizacaoTip = { title: string; rows: TooltipRow[] };

/**
 * Barra ou coluna dos gráficos da alfabetização com a dica escura ao passar o
 * mouse, tocar ou levar o foco, como nos outros gráficos dos painéis. Feedback
 * dos painéis (12/2026): os gráficos não respondiam ao mouse e não mostravam
 * os valores absolutos.
 *
 * @example <AlfabetizacaoTooltipTarget tip={{ title: "Bahia", rows }} label="Bahia: 81,7%"><i /></AlfabetizacaoTooltipTarget>
 */
export const AlfabetizacaoTooltipTarget = ({
  tip,
  label,
  className,
  style,
  children,
}: {
  tip: AlfabetizacaoTip;
  label: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) => {
  const [at, setAt] = useState<TooltipAt | null>(null);

  return (
    <div
      role="img"
      tabIndex={0}
      aria-label={label}
      className={`outline-none focus-visible:ring-2 focus-visible:ring-grey-800 ${className ?? ""}`}
      style={style}
      onPointerEnter={(event) => setAt({ x: event.clientX, y: event.clientY })}
      onPointerMove={(event) => setAt({ x: event.clientX, y: event.clientY })}
      onPointerLeave={() => setAt(null)}
      onFocus={(event) => setAt(tooltipAtElement(event.currentTarget))}
      onBlur={() => setAt(null)}
    >
      {children}
      {at ? <ProtoTooltip at={at} {...tip} /> : null}
    </div>
  );
};
