"use client";

import {
  CagedBarras,
  CagedChartCard,
} from "@/components/CagedDashboard/CagedChartCard";
import { CAGED_CHART_INFO } from "@/components/CagedDashboard/cagedInfo";
import {
  areaComPreposicao,
  avisoSaldoNegativo,
  CAGED_CARD_TITLES,
  CAGED_SERIES_LABELS,
  CAGED_VALUE_LABEL,
} from "@/components/CagedDashboard/cagedTexts";
import { corDoSaldo } from "@/components/CagedDashboard/cagedTheme";
import {
  ProtoCardNotice,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import { percentuaisDosEstados } from "@/features/panels/caged/cagedIndicadores";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";
import { describeMesAno } from "@/features/panels/periodoMensal";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

export type CagedEstadosCardsProps = {
  data: CagedPanelData;
  state: ProtoCardState;
  onRetry: () => void;
};

// Os dois rankings lado a lado; uma coluna até 1100 px (`al-c` do protótipo).
const ROW = `grid grid-cols-2 ${PROTO_GAP} max-[1100px]:grid-cols-1`;

const formatPercentual = (value: number) => formatPercent(value, 2);

const formatSaldo = (value: number) => formatNumber(value);

// O ranking ignora o município: o subtítulo não o nomeia.
const rankingSubtitle = (data: CagedPanelData) =>
  `${describeTerritorialPlace(dropSelectedMunicipios(data))} · ${describeMesAno(data.filters.mes, data.filters.ano)}`;

const AbsolutoCard = ({ data, ...status }: CagedEstadosCardsProps) => {
  const title = CAGED_CARD_TITLES.estadosAbsoluto;
  const rows = data.geral.estados.map((estado) => ({
    label: estado.nome,
    value: estado.saldo,
    color: corDoSaldo(estado.saldo),
  }));

  return (
    <CagedChartCard
      {...status}
      title={title}
      subtitle={rankingSubtitle(data)}
      info={CAGED_CHART_INFO.estadosAbsoluto}
    >
      {(svgRef) => (
        <CagedBarras
          label={title}
          rows={rows}
          valueLabel={CAGED_VALUE_LABEL}
          formatValue={formatSaldo}
          svgRef={svgRef}
        />
      )}
    </CagedChartCard>
  );
};

// IMPORTANT: com o saldo da área ≤ 0, o percentual inverteria o sinal; o card
// mostra o aviso no lugar das barras (decisão de 03/12/2026).
const PercentualCard = ({ data, ...status }: CagedEstadosCardsProps) => {
  const title = CAGED_CARD_TITLES.estadosPercentual;
  const { area, mes, ano } = data.filters;
  const estados = percentuaisDosEstados(
    data.geral.estados,
    data.geral.saldoArea,
  );
  const negativo = estados === null && data.geral.estados.length > 0;
  const rows = (estados ?? []).map((estado) => ({
    label: estado.nome,
    value: estado.percentual,
    color: corDoSaldo(estado.saldo),
  }));

  return (
    <CagedChartCard
      {...status}
      title={title}
      subtitle={`${rankingSubtitle(data)} · % do saldo ${areaComPreposicao(area)}`}
      info={CAGED_CHART_INFO.estadosPercentual}
    >
      {(svgRef) =>
        negativo ? (
          <ProtoCardNotice tone="warn">
            {avisoSaldoNegativo(area, describeMesAno(mes, ano))}
          </ProtoCardNotice>
        ) : (
          <CagedBarras
            label={title}
            rows={rows}
            valueLabel={CAGED_SERIES_LABELS.participacao}
            formatValue={formatPercentual}
            svgRef={svgRef}
          />
        )
      }
    </CagedChartCard>
  );
};

/**
 * Os dois rankings dos estados da Visão Geral: saldo absoluto e parte de cada
 * estado no saldo da área. Barras negativas em terracota, para a esquerda.
 *
 * @example <CagedEstadosCards data={panel} state="ok" onRetry={retry} />
 */
export const CagedEstadosCards = (props: CagedEstadosCardsProps) => (
  <div className={ROW}>
    <AbsolutoCard {...props} />
    <PercentualCard {...props} />
  </div>
);
