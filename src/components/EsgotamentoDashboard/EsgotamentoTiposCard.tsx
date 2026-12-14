"use client";

import type { EsgotamentoCardProps } from "@/components/EsgotamentoDashboard/esgotamentoCardProps";
import {
  ESGOTAMENTO_CARD_TITLES,
  ESGOTAMENTO_NOTA_2000,
  ESGOTAMENTO_TIPOS_INFO_NOTE,
  ESGOTAMENTO_TIPOS_INFO_PARAGRAPHS,
  ESGOTAMENTO_VALUE_LABEL,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_CATEGORIA_COLORS } from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoDonutChart,
  type ProtoDonutSlice,
} from "@/components/ProtoPanel/ProtoDonutChart";
import {
  ESGOTAMENTO_CATEGORIAS,
  type EsgotamentoPanelData,
} from "@/features/panels/esgotamento/esgotamentoPanel";
import {
  formatNumberCompact,
  formatPercent,
  formatPessoas,
} from "@/features/panels/format";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = ESGOTAMENTO_CARD_TITLES.tipos;

const TIPOS_INFO = ESGOTAMENTO_TIPOS_INFO_PARAGRAPHS.map((paragraph) => (
  <p key={paragraph}>{paragraph}</p>
));

// Duas casas no balão; a legenda em tabela escreve o % com uma.
const formatShare = (share: number) => formatPercent(share, 2);

// "18,8 Mi" no furo, como no destino do lixo (o Figma escreve "19 Mi"; a casa
// decimal distingue recortes próximos, "1,8 Mi" em vez de "2 Mi").
const formatCentro = (total: number) => formatNumberCompact(total, 1);

/**
 * Fatias da rosca na ordem da legenda do Figma. Categoria sem domicílio no
 * recorte (as três zeradas de 2000) fica de fora da rosca e da legenda.
 *
 * @example esgotamentoSlices(panel)[0] // { key: "rede", label: "Rede geral ou pluvial", value: 7553855, color: "#769FFF" }
 */
export const esgotamentoSlices = ({
  resumo,
}: EsgotamentoPanelData): ProtoDonutSlice[] =>
  ESGOTAMENTO_CATEGORIAS.map(({ key, label }) => ({
    key,
    label,
    value: resumo?.[key] ?? 0,
    color: ESGOTAMENTO_CATEGORIA_COLORS[key],
  })).filter((slice) => slice.value > 0);

/**
 * Aviso abaixo da rosca: só em 2000, quando a base soma três categorias em
 * "Outra forma".
 *
 * @example esgotamentoNoteFor(2000) // "Em 2000, fossa rudimentar, …"
 */
export const esgotamentoNoteFor = (ano: number): string | undefined =>
  ano === 2000 ? ESGOTAMENTO_NOTA_2000 : undefined;

// O aviso de 2000 fica no card, abaixo da rosca (a rosca compartilhada não
// tem nota); por isso não vai na imagem baixada.
const NotaAno = ({ ano }: { ano: number }) => {
  const note = esgotamentoNoteFor(ano);

  return note ? (
    <p className="mt-2 text-xs leading-4 text-grey-800">{note}</p>
  ) : null;
};

/**
 * Card "Tipo de esgotamento sanitário": rosca com os domicílios por forma de
 * esgotamento, o total no furo ("18,8 Mi") e a tabela nome × % ao lado.
 *
 * @example <EsgotamentoTiposCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const EsgotamentoTiposCard = ({
  data,
  place,
  ...status
}: EsgotamentoCardProps) => {
  const chart = useSvgChart();
  const total = data.resumo?.total ?? 0;

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={
              <>
                {TIPOS_INFO}
                <p>
                  <strong>Obs.:</strong> {ESGOTAMENTO_TIPOS_INFO_NOTE}
                </p>
              </>
            }
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoDonutChart
        variant="center"
        label={TITLE}
        slices={esgotamentoSlices(data)}
        centerValue={formatCentro(total)}
        centerCaption="domicílios"
        valueLabel={ESGOTAMENTO_VALUE_LABEL}
        formatValue={formatPessoas}
        formatShare={formatShare}
        legend="table"
        svgRef={chart.ref}
      />
      <NotaAno ano={data.filters.ano} />
    </ProtoCard>
  );
};
