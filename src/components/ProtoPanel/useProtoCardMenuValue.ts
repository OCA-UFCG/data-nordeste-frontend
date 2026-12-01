"use client";

import { useMemo } from "react";
import type { ProtoCardMenuContextValue } from "@/components/ProtoPanel/ProtoCardMenu";
import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import { buildPosterBase } from "@/components/ProtoPanel/posterBase";
import type { ProtoTone } from "@/components/ProtoPanel/protoStyles";
import { posterPlace } from "@/features/panels/mapPosterBuild";
import {
  buildTerritorialSearch,
  type YearRange,
} from "@/features/panels/territorialFilters";
import type { TerritorialSelection } from "@/features/panels/territorialOptions";
import { describeTerritorialShareChips } from "@/features/panels/territorialPlace";

export type ProtoCardMenuPanel = {
  range: YearRange;
  icon: ProtoIconName;
  tone: ProtoTone;

  // Fonte da imagem baixada de cada card ("Fonte: IBGE · Data Nordeste").
  imageSource: string;
  macroTheme: string;
  updatedAt?: string;

  // `false`: o painel não tem o filtro de Área e os chips não a citam (IDHM).
  showArea?: boolean;
};

/**
 * Contexto do menu ⋯ dos cards de um painel territorial: o link de
 * compartilhar leva os filtros da carga atual, com o caminho da página, e o
 * cartaz de download leva o macrotema, o ícone, o tom e o lugar.
 *
 * @example const cardMenu = useProtoCardMenuValue(data, pathname, catalogHref, { range, icon: "health", tone: "saude", imageSource, macroTheme: "Saúde" });
 */
export const useProtoCardMenuValue = (
  data: TerritorialSelection,
  pathname: string,
  catalogHref: string | null,
  panel: ProtoCardMenuPanel,
): ProtoCardMenuContextValue => {
  const { range, icon, tone, imageSource, macroTheme, updatedAt } = panel;
  const showArea = panel.showArea ?? true;

  return useMemo(
    () => ({
      share: {
        path: `${pathname}${buildTerritorialSearch(data.filters, range)}`,
        chips: describeTerritorialShareChips(data, showArea),
      },
      catalogHref,
      imageSource,
      poster: buildPosterBase({
        macroTheme,
        icon,
        tone,
        updatedAt,
        place: posterPlace(data),
        chips: describeTerritorialShareChips(data, showArea),
      }),
    }),
    [
      data,
      pathname,
      catalogHref,
      range,
      icon,
      tone,
      imageSource,
      macroTheme,
      updatedAt,
      showArea,
    ],
  );
};
