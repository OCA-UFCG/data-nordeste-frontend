"use client";

import { CagedBigNumbers } from "@/components/CagedDashboard/CagedBigNumbers";
import { CagedEstadosCards } from "@/components/CagedDashboard/CagedEstadosCards";
import {
  CagedFluxoCard,
  CagedSaldoMensalCard,
} from "@/components/CagedDashboard/CagedSeriesCards";
import { CAGED_EM_PREPARACAO } from "@/components/CagedDashboard/cagedTexts";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { CagedCardStates } from "@/features/panels/caged/cagedCardState";
import { cagedNumeros } from "@/features/panels/caged/cagedIndicadores";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import { describeMesAno } from "@/features/panels/periodoMensal";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

export type CagedGeralViewProps = {
  data: CagedPanelData;
  states: CagedCardStates;
  onRetry: () => void;
};

/**
 * Aba Visão Geral: os cinco números, os dois rankings dos estados e as duas
 * séries mensais, na ordem do protótipo (`renderCg`).
 *
 * @example <CagedGeralView data={panel} states={dashboard.states} onRetry={dashboard.retry} />
 */
export const CagedGeralView = ({
  data,
  states,
  onRetry,
}: CagedGeralViewProps) => {
  const caption = `${describeTerritorialPlace(data)} · ${describeMesAno(data.filters.mes, data.filters.ano)}`;

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <CagedBigNumbers
        numeros={cagedNumeros(data.geral, data.filters.mes)}
        caption={caption}
        state={states.geralNumeros}
        onRetry={onRetry}
      />
      <CagedEstadosCards
        data={data}
        state={states.geralEstados}
        onRetry={onRetry}
      />
      <CagedFluxoCard data={data} state={states.geralSerie} onRetry={onRetry} />
      <CagedSaldoMensalCard
        data={data}
        state={states.geralSerie}
        onRetry={onRetry}
      />
    </div>
  );
};

/**
 * Abas Setor e Demografia, enquanto o conteúdo delas não chega.
 *
 * @example <CagedEmPreparacaoView />
 */
export const CagedEmPreparacaoView = () => (
  <div className={PROTO_CARD_CLASS}>
    <ProtoCardNotice tone="warn">{CAGED_EM_PREPARACAO}</ProtoCardNotice>
  </div>
);
