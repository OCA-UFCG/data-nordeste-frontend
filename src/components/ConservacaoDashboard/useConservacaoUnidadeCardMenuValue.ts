"use client";

import { useMemo } from "react";
import type { ProtoCardMenuContextValue } from "@/components/ProtoPanel/ProtoCardMenu";
import { UC_CARD_SOURCE } from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import { withUcParam } from "@/features/panels/conservacao/conservacaoUnidadeParams";
import type { ConservacaoUnidadePanelData } from "@/features/panels/conservacao/conservacaoUnidadePanel";

/**
 * Contexto do menu ⋮ dos cards da aba. O `useProtoCardMenuValue` é
 * territorial (filtros de área, chips de lugar); aqui o link leva `?uc=` e o
 * chip é o nome da UC. Sem `poster`: a aba não tem mapa para baixar.
 *
 * @example const menu = useConservacaoUnidadeCardMenuValue(data, { pathname, search }, "/catalog?category=meio-ambiente");
 */
export const useConservacaoUnidadeCardMenuValue = (
  data: ConservacaoUnidadePanelData,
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
