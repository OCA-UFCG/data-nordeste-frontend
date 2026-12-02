"use client";

import { useMemo } from "react";
import type { ProtoCardMenuContextValue } from "@/components/ProtoPanel/ProtoCardMenu";
import { UC_CARD_SOURCE } from "@/components/UcDashboard/ucUnidadeTexts";
import { withUcParam } from "@/features/panels/ucs/ucUnidadeParams";
import type { UcUnidadePanelData } from "@/features/panels/ucs/ucUnidadePanel";

/**
 * Contexto do menu ⋮ dos cards da aba. O `useProtoCardMenuValue` é
 * territorial (filtros de área, chips de lugar); aqui o link leva `?uc=` e o
 * chip é o nome da UC. Sem `poster`: a aba não tem mapa para baixar.
 *
 * @example const menu = useUcCardMenuValue(data, { pathname, search }, "/catalog?category=meio-ambiente");
 */
export const useUcCardMenuValue = (
  data: UcUnidadePanelData,
  { pathname, search }: { pathname: string; search: string },
  catalogHref: string | null,
): ProtoCardMenuContextValue =>
  useMemo(
    () => ({
      share: {
        path: `${pathname}${withUcParam(search, data.filters.uc)}`,
        chips: data.unidade ? [data.unidade.nome] : [],
      },
      catalogHref,
      imageSource: UC_CARD_SOURCE,
    }),
    [pathname, search, data.filters.uc, data.unidade, catalogHref],
  );
