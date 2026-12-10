"use client";

import { memo, useMemo } from "react";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoInfoParagraphs } from "@/components/ProtoPanel/ProtoInfoParagraphs";
import { useProgressiveRows } from "@/components/ProtoPanel/useProgressiveRows";
import type { PerfilCardProps } from "@/components/DemografiaDashboard/perfilCardProps";
import { PERFIL_MUNICIPIOS_INFO } from "@/components/DemografiaDashboard/perfilTexts";
import {
  populacaoPorMunicipio,
  type MunicipioPoint,
} from "@/features/panels/demografia/demografiaPanel";
import { formatPessoas } from "@/features/panels/format";
import { withYear } from "@/features/panels/territorialFilters";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

// Antes "População por município" (feedback dos painéis, 10/12/2026).
const TITLE = "Ranking municipal";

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

const longestLabel = (items: readonly MunicipioPoint[]) =>
  items.reduce(
    (longest, { label }) => (label.length > longest.length ? label : longest),
    "",
  );

// `contents`: as células entram na grade da lista, e a coluna dos nomes fica
// com a largura do nome mais longo, numa linha só.
const MunicipioRow = ({
  item,
  max,
  sizer,
}: {
  item: MunicipioPoint;
  max: number;
  sizer?: string;
}) => (
  <div className="contents text-[12px]">
    <span className="truncate text-right leading-[1.2]" title={item.label}>
      {item.label}
      {sizer ? <NameColumnSizer text={sizer} /> : null}
    </span>
    <div className="flex min-w-0 items-center gap-1.5">
      <i
        className="h-[14px] flex-none rounded-[2px] bg-[#e484aa]"
        style={{ width: barWidth(item.value, max) }}
      />
      <span className="text-[11.5px] tabular-nums whitespace-nowrap">
        {formatPessoas(item.value)}
      </span>
    </div>
  </div>
);

// Linhas de até 2.25rem: poucas ficam no topo, muitas rolam dentro do card.
// PERF: memo, para o render do painel não redesenhar ~1 800 linhas; e as
// linhas entram aos poucos, conforme a rolagem (useProgressiveRows).
const MunicipiosList = memo(({ items }: { items: MunicipioPoint[] }) => {
  const max = items[0]?.value ?? 0;
  const sizer = useMemo(() => longestLabel(items), [items]);
  const { listRef, visibleRows, onScroll } = useProgressiveRows<
    MunicipioPoint,
    HTMLDivElement
  >(items);

  return (
    <div
      ref={listRef}
      onScroll={onScroll}
      className="mun-list grid min-h-0 flex-[1_1_0] auto-rows-[minmax(min-content,2.25rem)] grid-cols-[minmax(0,max-content)_minmax(7rem,1fr)] items-center gap-x-2 gap-y-1.5 overflow-auto pr-1.5 [scrollbar-width:thin] max-[1000px]:max-h-[420px] max-[1000px]:flex-none max-[1000px]:auto-rows-min"
    >
      {visibleRows.map((item, index) => (
        <MunicipioRow
          key={item.code}
          item={item}
          max={max}
          sizer={index === 0 ? sizer : undefined}
        />
      ))}
    </div>
  );
});
MunicipiosList.displayName = "MunicipiosList";

/**
 * Card "Ranking municipal": todos os municípios da Área e do Estado, do mais
 * populoso ao menos, com barras proporcionais e rolagem dentro do card.
 * Ignora o Município do filtro (feedback de 10/12/2026), por isso o
 * subtítulo não o nomeia, como no `RuaRankingCard`.
 *
 * @example <PerfilMunicipiosCard data={panel} state="ok" onRetry={retry} />
 */
export const PerfilMunicipiosCard = (props: Omit<PerfilCardProps, "place">) => {
  const { data } = props;
  const subtitle = withYear(
    describeTerritorialPlace(dropSelectedMunicipios(data)),
    data.filters.ano,
  );

  // PERF: o mapa tem ~1 800 municípios; sem o memo, cada render do dashboard
  // (o sticky ao rolar, a navegação) refazia a ordenação.
  const items = useMemo(() => populacaoPorMunicipio(data.mapa), [data.mapa]);

  return (
    <ProtoCard
      title={TITLE}
      subtitle={subtitle}
      kind="rank"
      state={props.state}
      onRetry={props.onRetry}
      bodyClassName="flex min-h-0 flex-col"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={<ProtoInfoParagraphs paragraphs={PERFIL_MUNICIPIOS_INFO} />}
          />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <MunicipiosList items={items} />
    </ProtoCard>
  );
};
