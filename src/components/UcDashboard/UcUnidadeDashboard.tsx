"use client";

import { ProtoCardNotice } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import {
  PROTO_GAP,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { UcBigNumbers } from "@/components/UcDashboard/UcBigNumbers";
import { UcInstrumentosCard } from "@/components/UcDashboard/UcInstrumentosCard";
import { UcMapaCard } from "@/components/UcDashboard/UcMapaCard";
import { UcPopulacaoCard } from "@/components/UcDashboard/UcPopulacaoCard";
import { UcUnidadeFilterBar } from "@/components/UcDashboard/UcUnidadeFilterBar";
import { UC_NOTICES } from "@/components/UcDashboard/ucUnidadeTexts";
import { useUcCardMenuValue } from "@/components/UcDashboard/useUcCardMenuValue";
import {
  type UcCard,
  useUcUnidadePanel,
} from "@/components/UcDashboard/useUcUnidadePanel";
import type { PanelCardState } from "@/features/panels/panelCardState";
import type { UcContorno } from "@/features/panels/ucs/ucContorno";
import type {
  UcUnidade,
  UcUnidadePanelData,
} from "@/features/panels/ucs/ucUnidadePanel";

// Linha C do Figma: instrumentos e população lado a lado, uma coluna no
// celular (o mesmo grid do IDHM).
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[700px]:grid-cols-1 ${PROTO_GAP}`;

// Carregou sem erro e sem UC (a view vazia, ou um código da lista em cache
// que a carga nova não tem): os cards não têm o que mostrar, e uma UC vazia
// apareceria como "0,0" e campos em branco.
const hasNoUnit = (
  data: UcUnidadePanelData,
  { failed, loading }: { failed: boolean; loading: boolean },
) => !failed && !loading && !data.unidade;

const UcGrids = ({
  unidade,
  contorno,
  states,
  onRetry,
}: {
  unidade: UcUnidade;
  contorno: UcContorno | null;
  states: Record<UcCard, PanelCardState>;
  onRetry: () => void;
}) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <UcBigNumbers
      unidade={unidade}
      state={states.bigNumbers}
      onRetry={onRetry}
    />
    <UcMapaCard
      unidade={unidade}
      contorno={contorno}
      state={states.mapa}
      onRetry={onRetry}
    />
    <div className={PAIR_GRID}>
      <UcInstrumentosCard
        unidade={unidade}
        state={states.instrumentos}
        onRetry={onRetry}
      />
      <UcPopulacaoCard
        unidade={unidade}
        state={states.populacao}
        onRetry={onRetry}
      />
    </div>
  </div>
);

// Na carga que falhou (ou no esqueleto) não há UC: os cards usam uma vazia
// só para o cabeçalho, e o estado (erro ou carregando) toma o corpo. Fora
// desses dois estados ela nunca chega aos cards (`hasNoUnit`).
const UNIDADE_VAZIA: UcUnidade = {
  cdCnuc: "",
  nome: "",
  ano: "",
  grupo: "",
  categoria: "",
  esfera: "",
  biomas: "",
  areaHa: 0,
  popTotal: null,
  popIndigena: null,
  popQuilombola: null,
  ppgiri: "",
  planoManejo: "",
  atoLegal: "",
  conselhoGestor: "",
};

/**
 * Aba "Visão por Unidade de Conservação" do painel de UCs: barra de filtros
 * com a UC, os seis big numbers, o mapa (ainda sem contorno), os
 * instrumentos de gestão e a população. A página do painel a monta com o
 * resultado de `loadUcUnidadePanel`.
 *
 * @example <UcUnidadeDashboard data={panel} failed={!panel} catalogHref={getCatalogHref("Meio Ambiente")} />
 */
export const UcUnidadeDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
}: {
  data: UcUnidadePanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useUcUnidadePanel(data, { failed, loading });
  const sticky = useProtoSticky();
  const cardMenu = useUcCardMenuValue(data, panel, catalogHref);

  return (
    <ProtoToneContext.Provider value="aridez">
      <UcUnidadeFilterBar
        data={data}
        selection={panel.selection}
        disabled={loading}
        onChange={panel.request}
        onClear={panel.reset}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("aridez")}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {hasNoUnit(data, { failed, loading }) ? (
            <ProtoCardNotice tone="warn">{UC_NOTICES.nenhuma}</ProtoCardNotice>
          ) : (
            <UcGrids
              unidade={data.unidade ?? UNIDADE_VAZIA}
              contorno={data.contorno}
              states={panel.states}
              onRetry={panel.retry}
            />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter catalogHref={catalogHref} />
      </div>
    </ProtoToneContext.Provider>
  );
};
