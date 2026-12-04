"use client";

import { BalancaBigNumbers } from "@/components/BalancaDashboard/BalancaBigNumbers";
import { BalancaMapaCard } from "@/components/BalancaDashboard/BalancaMapaCard";
import {
  BalancaCorrenteCard,
  BalancaSaldoCard,
} from "@/components/BalancaDashboard/BalancaSeriesCards";
import type { BalancaDashboardModel } from "@/components/BalancaDashboard/useBalancaDashboard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import { type BalancaPanelData } from "@/features/panels/balanca/balancaPanel";
import {
  describeAnosDaSerie,
  pontosAnuais,
  pontosMensais,
} from "@/features/panels/balanca/balancaPeriodos";
import { defaultBalancaFilters } from "@/features/panels/balanca/balancaFilters";
import {
  describeMesAno,
  describeMesesDoAno,
} from "@/features/panels/exportacao/exportacaoFilters";
import { areaLabel } from "@/features/panels/territorialOptions";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

export type BalancaViewProps = {
  data: BalancaPanelData;
  dashboard: BalancaDashboardModel;
};

// Duas colunas que viram uma abaixo de 1000 px (`.al-c` do protótipo).
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

const MapaCard = ({ data, dashboard }: BalancaViewProps) => (
  <BalancaMapaCard
    municipios={data.mapa}
    subtitle={`Municípios · ${areaLabel(dashboard.selection.area)} · ${describeMesAno(data.filters.mes, data.filters.ano)}`}
    selection={dashboard.selection}
    onFiltersChange={dashboard.changeTerritorial}
    state={dashboard.states.mapa}
    onRetry={dashboard.retry}
  />
);

const SeriesCards = ({ data, dashboard }: BalancaViewProps) => {
  const place = describeTerritorialPlace(data);
  const { states, retry } = dashboard;
  const anual = data.serieAnual ?? [];
  const mensal = {
    pontos: pontosMensais(data.serieMensal, data.filters.ano),
    subtitle: `${place} · ${describeMesesDoAno(
      data.serieMensal.map((item) => item.mes),
      data.filters.ano,
    )}`,
    state: states.serieMensal,
    onRetry: retry,
  };
  const anos = {
    pontos: pontosAnuais(anual, data.periodos),
    subtitle: `${place} · ${describeAnosDaSerie(
      anual.map((item) => item.ano),
      data.periodos,
    )}`,
    state: states.serieAnual,
    onRetry: retry,
  };

  return (
    <>
      <div className={PAIR_GRID}>
        <BalancaSaldoCard periodo="mensal" {...mensal} />
        <BalancaSaldoCard periodo="anual" {...anos} />
      </div>
      <div className={PAIR_GRID}>
        <BalancaCorrenteCard periodo="mensal" {...mensal} />
        <BalancaCorrenteCard periodo="anual" {...anos} />
      </div>
    </>
  );
};

/**
 * Grade do painel (`renderBal` do protótipo): os dois números, o mapa da
 * corrente comercial e, em pares, saldo e corrente por mês e por ano.
 *
 * @example <BalancaGrids data={panel} dashboard={dashboard} />
 */
export const BalancaGrids = (props: BalancaViewProps) => {
  const { data, dashboard } = props;

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <BalancaBigNumbers
        totais={data.totais}
        caption={`${describeTerritorialPlace(data)} · ${describeMesAno(data.filters.mes, data.filters.ano)}`}
        state={dashboard.states.numeros}
        onRetry={dashboard.retry}
      />
      <MapaCard {...props} />
      <SeriesCards {...props} />
    </div>
  );
};

/**
 * Sem exportação nem importação no recorte (um município pequeno num mês
 * parado): o aviso com o atalho para o padrão e o mapa sozinho, como no
 * protótipo.
 *
 * @example <BalancaEmptyLayout data={panel} dashboard={dashboard} />
 */
export const BalancaEmptyLayout = (props: BalancaViewProps) => {
  const { data, dashboard } = props;
  const padrao = defaultBalancaFilters(data.periodos);

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <article className={PROTO_CARD_CLASS}>
        <ProtoCardNotice
          tone="warn"
          action={{
            label: `Ver Nordeste · ${describeMesAno(padrao.mes, padrao.ano)}`,
            onClick: dashboard.reset,
          }}
        >
          <b>ATENÇÃO:</b> não há exportação nem importação registrada para{" "}
          <b>
            {describeTerritorialPlace(data)} ·{" "}
            {describeMesAno(data.filters.mes, data.filters.ano)}
          </b>
          .
        </ProtoCardNotice>
      </article>
      <MapaCard {...props} />
    </div>
  );
};
