"use client";

import { useComexDashboard } from "@/components/ExportacaoDashboard/useExportacaoDashboard";
import {
  allImportacaoCards,
  resolveImportacaoCardStates,
  withMissingImportacaoCards,
} from "@/features/panels/importacao/importacaoCardState";
import type { ImportacaoPanelData } from "@/features/panels/importacao/importacaoPanel";

/**
 * Estado do painel de importação: o mesmo da exportação
 * (`useComexDashboard`), com os cards e as dependências da importação.
 *
 * @example const dashboard = useImportacaoDashboard(panel, false, false);
 */
export const useImportacaoDashboard = (
  data: ImportacaoPanelData,
  failed: boolean,
  loading: boolean,
) =>
  useComexDashboard(data, failed, loading, {
    all: allImportacaoCards,
    resolve: (status) =>
      withMissingImportacaoCards(
        resolveImportacaoCardStates(status, data.filters),
        data,
      ),
  });

export type ImportacaoDashboardModel = ReturnType<
  typeof useImportacaoDashboard
>;
