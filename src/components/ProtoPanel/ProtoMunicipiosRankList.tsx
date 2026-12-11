"use client";

import { memo, useMemo } from "react";
import { useProgressiveRows } from "@/components/ProtoPanel/useProgressiveRows";

// Um município do "Ranking municipal": nome com a UF e o número da barra.
export type ProtoMunicipioRankItem = {
  code: string;
  label: string;
  value: number;
};

// Cor das barras do perfil (`--pk` do protótipo), a mesma nos painéis que
// usam a lista (perfil demográfico e população quilombola).
const DEFAULT_BAR_CLASS = "bg-[#e484aa]";

// 4.5rem reservados ao número: a barra mais longa não o empurra para fora.
const barWidth = (value: number, max: number): string =>
  max > 0 ? `calc((100% - 4.5rem) * ${value / max})` : "0px";

// Cópia invisível e sem altura do nome mais longo da lista inteira: as linhas
// entram aos poucos, e sem ela a coluna dos nomes alargaria no meio da rolagem
// (29 caracteres nas 40 primeiras do Nordeste, 36 na lista toda).
const NameColumnSizer = ({ text }: { text: string }) => (
  <span aria-hidden="true" className="invisible block h-0 overflow-hidden">
    {text}
  </span>
);

const longestLabel = (items: readonly ProtoMunicipioRankItem[]) =>
  items.reduce(
    (longest, { label }) => (label.length > longest.length ? label : longest),
    "",
  );

type RowProps = {
  item: ProtoMunicipioRankItem;
  max: number;
  formatValue: (value: number) => string;
  sizer?: string;
};

// `contents`: as células entram na grade da lista, e a coluna dos nomes fica
// com a largura do nome mais longo, numa linha só.
const MunicipioRow = ({ item, max, formatValue, sizer }: RowProps) => (
  <div className="contents text-[12px]">
    <span className="truncate text-right leading-[1.2]" title={item.label}>
      {item.label}
      {sizer ? <NameColumnSizer text={sizer} /> : null}
    </span>
    <div className="flex min-w-0 items-center gap-1.5">
      <i
        className={`h-[14px] flex-none rounded-[2px] ${DEFAULT_BAR_CLASS}`}
        style={{ width: barWidth(item.value, max) }}
      />
      <span className="text-[11.5px] tabular-nums whitespace-nowrap">
        {formatValue(item.value)}
      </span>
    </div>
  </div>
);

/**
 * Lista do "Ranking municipal" (perfil demográfico, população quilombola):
 * todos os municípios recebidos, já ordenados do maior para o menor, com
 * barras proporcionais e rolagem dentro do card. A barra mais longa é a do
 * primeiro item.
 *
 * PERF: memo, para o render do painel não redesenhar ~1 800 linhas; e as
 * linhas entram aos poucos, conforme a rolagem (useProgressiveRows).
 *
 * @example <ProtoMunicipiosRankList items={ranking} formatValue={formatPessoas} />
 */
export const ProtoMunicipiosRankList = memo(
  ({
    items,
    formatValue,
    label,
  }: {
    items: readonly ProtoMunicipioRankItem[];
    formatValue: (value: number) => string;
    label?: string;
  }) => {
    const max = items[0]?.value ?? 0;
    const sizer = useMemo(() => longestLabel(items), [items]);
    const { listRef, visibleRows, onScroll } = useProgressiveRows<
      ProtoMunicipioRankItem,
      HTMLDivElement
    >(items);

    // Linhas de até 2.25rem: poucas ficam no topo, muitas rolam no card.
    return (
      <div
        ref={listRef}
        onScroll={onScroll}
        aria-label={label}
        role={label ? "region" : undefined}
        className="mun-list grid min-h-0 flex-[1_1_0] auto-rows-[minmax(min-content,2.25rem)] grid-cols-[minmax(0,max-content)_minmax(7rem,1fr)] items-center gap-x-2 gap-y-1.5 overflow-auto pr-1.5 [scrollbar-width:thin] max-[1000px]:max-h-[420px] max-[1000px]:flex-none max-[1000px]:auto-rows-min"
      >
        {visibleRows.map((item, index) => (
          <MunicipioRow
            key={item.code}
            item={item}
            max={max}
            formatValue={formatValue}
            sizer={index === 0 ? sizer : undefined}
          />
        ))}
      </div>
    );
  },
);
ProtoMunicipiosRankList.displayName = "ProtoMunicipiosRankList";
