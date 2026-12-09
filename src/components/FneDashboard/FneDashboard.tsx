"use client";

import Link from "next/link";
import { useId, useMemo } from "react";
import { FneFilterBar } from "@/components/FneDashboard/FneFilterBar";
import { FneGrids } from "@/components/FneDashboard/FneGrids";
import {
  FNE_ICON_NAME,
  FNE_MACROTHEME,
  FNE_SOURCE_LINE,
} from "@/components/FneDashboard/fnePanelTexts";
import {
  type FneDashboardModel,
  useFneDashboard,
} from "@/components/FneDashboard/useFneDashboard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoViewBar } from "@/components/ProtoPanel/ProtoViewBar";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { buildFneAnalise } from "@/features/panels/fne/fneAnalise";
import {
  FNE_SEMIARIDO,
  FNE_VISOES,
  FNE_YEAR_RANGE,
} from "@/features/panels/fne/fneFilters";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";
import { fneToTerritorial } from "@/features/panels/fne/fneTerritorial";
import { cn } from "@/lib/utils";

const LAYOUT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;

const IMAGE_SOURCE = "Fonte: Banco do Nordeste (BNB) · Data Nordeste";

// Semiárido e Bioma no "Compartilhar" e no cartaz, depois dos chips de lugar.
const recorteChips = ({ semiarido, bioma }: FnePanelData["filters"]) => [
  `Semiárido: ${FNE_SEMIARIDO.find((item) => item.value === semiarido)?.label ?? "Todos"}`,
  `Bioma: ${bioma ?? "Todos"}`,
];

const useCardMenu = (
  data: FnePanelData,
  dashboard: FneDashboardModel,
  catalogHref: string | null,
  { macroTheme = FNE_MACROTHEME, updatedAt }: PosterPanelInfo,
) => {
  const territorial = useMemo(
    () => ({
      ufs: data.ufs,
      municipios: data.municipios,
      filters: fneToTerritorial(data.filters),
    }),
    [data],
  );
  const extraChips = useMemo(() => recorteChips(data.filters), [data.filters]);

  return useProtoCardMenuValue(territorial, dashboard.pathname, catalogHref, {
    range: FNE_YEAR_RANGE,
    icon: FNE_ICON_NAME,
    tone: "fne",
    imageSource: IMAGE_SOURCE,
    macroTheme,
    updatedAt,
    showArea: false,
    search: dashboard.share,
    extraChips,
  });
};

/**
 * Painel do FNE no formato dos painéis novos: abas Quantidade e Valor acima
 * da barra de filtros, os cards da aba aberta, a fonte e o botão do catálogo.
 * `failed`: a consulta falhou e os cards mostram "Tentar de novo";
 * `loading`: o `loading.tsx` da rota, com os cards em esqueleto.
 *
 * @example <FneDashboard data={panel} catalogHref="/catalog?category=instrumentos" macroTheme="Instrumentos da Sudene" updatedAt="11/2026" />
 */
export const FneDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  ...poster
}: PosterPanelInfo & {
  data: FnePanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const prefix = useId();
  const ids = { bar: `${prefix}-tab`, panel: `${prefix}-panel` };
  const sticky = useProtoSticky();
  const dashboard = useFneDashboard(data, failed, loading);
  const cardMenu = useCardMenu(data, dashboard, catalogHref, poster);

  return (
    <ProtoToneContext.Provider value="fne">
      <ProtoViewBar
        tone="fne"
        visoes={FNE_VISOES}
        idPrefix={ids.bar}
        panelId={ids.panel}
        active={dashboard.tab}
        onSelect={dashboard.selectTab}
      />
      <FneFilterBar
        data={data}
        dashboard={dashboard}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div style={protoToneStyle("fne")} className={LAYOUT_CLASS}>
        {/* Mesmo espaço até os cards que nos outros painéis: 24 px, 16 no
        celular. O texto não muda com a aba: cita quantidade e valor. */}
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={buildFneAnalise(data)}
            state={dashboard.states.total}
            icon={FNE_ICON_NAME}
          />
        </div>
        <ProtoCardMenuContext.Provider value={cardMenu}>
          <div
            id={ids.panel}
            role="tabpanel"
            aria-labelledby={`${ids.bar}-${dashboard.tab}`}
          >
            <FneGrids data={data} dashboard={dashboard} />
          </div>
        </ProtoCardMenuContext.Provider>
        <p className="mt-6 text-sm text-grey-800">{FNE_SOURCE_LINE}</p>
        <Link
          href={catalogHref ?? "/catalog"}
          className={cn(BUTTON, "mt-4 flex w-full")}
        >
          Acessar o catálogo de dados
        </Link>
      </div>
    </ProtoToneContext.Provider>
  );
};
