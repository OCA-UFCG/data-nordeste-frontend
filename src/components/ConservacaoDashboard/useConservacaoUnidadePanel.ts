"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import {
  type PanelCardState,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import { withUcParam } from "@/features/panels/conservacao/conservacaoUnidadeParams";
import {
  type UcFilters,
  type ConservacaoUnidadePanelData,
  ucPadrao,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

export type ConservacaoUnidadeCard =
  | "bigNumbers"
  | "mapa"
  | "instrumentos"
  | "populacao";

// Todo card depende só da UC escolhida: trocar a UC esmaece a aba inteira.
const UC_CARD_DEPENDENCIES: Record<
  ConservacaoUnidadeCard,
  readonly (keyof UcFilters)[]
> = {
  bigNumbers: ["uc"],
  mapa: ["uc"],
  instrumentos: ["uc"],
  populacao: ["uc"],
};

const LOADING_STATES: Record<ConservacaoUnidadeCard, PanelCardState> = {
  bigNumbers: "loading",
  mapa: "loading",
  instrumentos: "loading",
  populacao: "loading",
};

/**
 * Estado da aba por unidade: troca a UC pela URL (só o `uc`, preservando o
 * parâmetro da aba), mostra a escolha na hora, esmaece os cards até o
 * servidor responder e tenta de novo depois de um erro.
 *
 * @example const panel = useConservacaoUnidadePanel(data, { failed, loading });
 */
export const useConservacaoUnidadePanel = (
  data: ConservacaoUnidadePanelData,
  { failed, loading }: { failed: boolean; loading: boolean },
) => {
  const search = useSearchParams()?.toString() ?? "";

  // WHY useCallback: `usePanelNavigation` refaz o `applyFilters` quando o
  // `buildSearch` muda; uma função nova a cada render o refaria sempre.
  const buildSearch = useCallback(
    (next: UcFilters) => withUcParam(search, next.uc),
    [search],
  );
  const { isPending, pathname, applyFilters } = usePanelNavigation(buildSearch);
  const { retrying, retry } = useProtoRetry();
  const { pending, selection, request } = usePendingFilters(
    data.filters,
    applyFilters,
    isPending,
  );
  const states = loading
    ? LOADING_STATES
    : resolveDependentCardStates(
        { failed, retrying, pending },
        data.filters,
        UC_CARD_DEPENDENCIES,
      );
  const reset = () => request({ uc: ucPadrao(data.opcoes) });

  return { pathname, search, selection, states, request, reset, retry };
};
