"use client";

import { CONSERVACAO_TONE } from "@/components/ConservacaoDashboard/conservacaoTheme";
import { ConservacaoVisaoPanel } from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import { ProtoCardNotice } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { CONSERVACAO_SOURCE } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { ConservacaoUnidadeBigNumbers } from "@/components/ConservacaoDashboard/ConservacaoUnidadeBigNumbers";
import { ConservacaoUnidadeInstrumentosCard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeInstrumentosCard";
import { ConservacaoUnidadeMapaCard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeMapaCard";
import { ConservacaoUnidadePopulacaoCard } from "@/components/ConservacaoDashboard/ConservacaoUnidadePopulacaoCard";
import { ConservacaoUnidadeFilterBar } from "@/components/ConservacaoDashboard/ConservacaoUnidadeFilterBar";
import { UC_NOTICES } from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import { useConservacaoUnidadeCardMenuValue } from "@/components/ConservacaoDashboard/useConservacaoUnidadeCardMenuValue";
import {
  type ConservacaoUnidadeCard,
  useConservacaoUnidadePanel,
} from "@/components/ConservacaoDashboard/useConservacaoUnidadePanel";
import type { PanelCardState } from "@/features/panels/panelCardState";
import type { UcContorno } from "@/features/panels/conservacao/conservacaoUnidadeContorno";
import type {
  UcUnidade,
  ConservacaoUnidadePanelData,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

// Linha C do Figma: instrumentos e população lado a lado, uma coluna no
// celular (o mesmo grid do IDHM).
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[700px]:grid-cols-1 ${PROTO_GAP}`;

// Carregou sem erro e sem UC (a view vazia, ou um código da lista em cache
// que a carga nova não tem): os cards não têm o que mostrar, e uma UC vazia
// apareceria como "0,0" e campos em branco.
const hasNoUnit = (
  data: ConservacaoUnidadePanelData,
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
  states: Record<ConservacaoUnidadeCard, PanelCardState>;
  onRetry: () => void;
}) => (
  <div className={`flex flex-col ${PROTO_GAP}`}>
    <ConservacaoUnidadeBigNumbers
      unidade={unidade}
      state={states.bigNumbers}
      onRetry={onRetry}
    />
    <ConservacaoUnidadeMapaCard
      unidade={unidade}
      contorno={contorno}
      state={states.mapa}
      onRetry={onRetry}
    />
    <div className={PAIR_GRID}>
      <ConservacaoUnidadeInstrumentosCard
        unidade={unidade}
        state={states.instrumentos}
        onRetry={onRetry}
      />
      <ConservacaoUnidadePopulacaoCard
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
 * resultado de `loadConservacaoUnidadePanel`.
 *
 * @example <ConservacaoUnidadeDashboard data={panel} failed={!panel} catalogHref={getCatalogHref("Meio Ambiente")} />
 */
export const ConservacaoUnidadeDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
}: {
  data: ConservacaoUnidadePanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useConservacaoUnidadePanel(data, { failed, loading });
  const sticky = useProtoSticky();
  const cardMenu = useConservacaoUnidadeCardMenuValue(data, panel, catalogHref);

  return (
    <ProtoToneContext.Provider value={CONSERVACAO_TONE}>
      <ConservacaoUnidadeFilterBar
        data={data}
        selection={panel.selection}
        disabled={loading}
        onChange={panel.request}
        onClear={panel.reset}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      {/* O painel da aba (`role="tabpanel"`) da casca; a barra de filtros
          fica fora dele, como no IDH. */}
      <ConservacaoVisaoPanel active="unidade">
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
        <ProtoPanelFooter
          source={CONSERVACAO_SOURCE}
          catalogHref={catalogHref}
        />
      </ConservacaoVisaoPanel>
    </ProtoToneContext.Provider>
  );
};
