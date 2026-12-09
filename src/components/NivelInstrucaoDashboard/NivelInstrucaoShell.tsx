"use client";

import type { ReactNode } from "react";
import {
  NIVEL_INSTRUCAO_CARD_SOURCE,
  NIVEL_INSTRUCAO_SOURCE,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import {
  NIVEL_INSTRUCAO_ICON,
  NIVEL_INSTRUCAO_MACROTHEME,
  NIVEL_INSTRUCAO_TITLE,
  NIVEL_INSTRUCAO_TONE,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { NivelInstrucaoVisaoPanel } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoVisaoTabs";
import type { NivelInstrucaoTabVisao } from "@/components/NivelInstrucaoDashboard/useNivelInstrucaoPanel";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";
import type { PanelCardState } from "@/features/panels/panelCardState";
import { NIVEL_INSTRUCAO_YEAR_RANGE } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { buildNivelInstrucaoSearch } from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";
import {
  listYears,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import type { TerritorialSelection } from "@/features/panels/territorialOptions";
import { isDefaultTerritorialFilters } from "@/features/panels/territorialPlace";

const YEARS = listYears(NIVEL_INSTRUCAO_YEAR_RANGE);

// O que a casca usa do `useNivelInstrucaoPanel` da aba.
export type NivelInstrucaoShellPanel = {
  pathname: string;
  selection: TerritorialFilters;
  request: (filters: TerritorialFilters) => void;
  reset: () => void;
};

export type NivelInstrucaoShellProps = PosterPanelInfo & {
  visao: NivelInstrucaoTabVisao;
  data: TerritorialSelection;
  panel: NivelInstrucaoShellPanel;
  loading: boolean;
  catalogHref: string | null;

  // "Veja análise" da aba; null mostra o aviso padrão (recorte sem dados).
  analysis: PanelAnalysis | null;
  analysisState: PanelCardState;
  children: ReactNode;
};

// O link de compartilhar de cada card leva a aba aberta, além dos filtros.
const useNivelCardMenu = (props: NivelInstrucaoShellProps) =>
  useProtoCardMenuValue(props.data, props.panel.pathname, props.catalogHref, {
    range: NIVEL_INSTRUCAO_YEAR_RANGE,
    icon: NIVEL_INSTRUCAO_ICON,
    tone: NIVEL_INSTRUCAO_TONE,
    imageSource: NIVEL_INSTRUCAO_CARD_SOURCE,
    macroTheme: props.macroTheme ?? NIVEL_INSTRUCAO_MACROTHEME,
    updatedAt: props.updatedAt,
    search: buildNivelInstrucaoSearch(props.data.filters, props.visao),
  });

const NivelFilterBar = ({ data, panel, loading }: NivelInstrucaoShellProps) => {
  const sticky = useProtoSticky();

  return (
    <ProtoTerritorialFilters
      brand={{ icon: NIVEL_INSTRUCAO_ICON, title: NIVEL_INSTRUCAO_TITLE }}
      brandInBar
      disabled={loading}
      data={{ ...data, filters: panel.selection }}
      years={YEARS}
      onChange={panel.request}
      onClear={panel.reset}
      isDefault={isDefaultTerritorialFilters(
        panel.selection,
        NIVEL_INSTRUCAO_YEAR_RANGE,
      )}
      top={sticky.filterTop}
      stuck={sticky.stuck}
      barRef={sticky.filterRef}
    />
  );
};

/**
 * O que as duas abas do nível de instrução têm em comum: a barra de filtros
 * (Figma `19429:209423`) fixa no topo, o painel da aba com o "Veja análise",
 * o menu ⋯ dos cards, a linha "Fonte dos dados" e o botão do catálogo. A
 * linha da fonte é exceção à decisão do time de 30/11/2026: segue o Figma
 * deste painel (pedido de 09/12/2026).
 *
 * @example <NivelInstrucaoShell visao="geral" data={geral} panel={panel} loading={false} catalogHref={href} analysis={analise} analysisState="ok"><NivelGeralGrids … /></NivelInstrucaoShell>
 */
export const NivelInstrucaoShell = (props: NivelInstrucaoShellProps) => {
  const cardMenu = useNivelCardMenu(props);

  return (
    <ProtoToneContext.Provider value={NIVEL_INSTRUCAO_TONE}>
      <NivelFilterBar {...props} />
      {/* A barra de filtros fica fora do painel da aba, como nas Unidades de
          Conservação. */}
      <NivelInstrucaoVisaoPanel active={props.visao}>
        <ProtoVejaMais analysis={props.analysis} state={props.analysisState} />
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {props.children}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter
          source={NIVEL_INSTRUCAO_SOURCE}
          catalogHref={props.catalogHref}
        />
      </NivelInstrucaoVisaoPanel>
    </ProtoToneContext.Provider>
  );
};
