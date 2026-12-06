"use client";

import { useState } from "react";

/**
 * Aba aberta de um painel em que trocar de aba é estado local (só
 * `replaceState`), mas que acompanha a `visao` do servidor quando um link
 * muda ?visao= sem trocar de página. Mesma regra do IDH (`useIdhTab`):
 * comparar com a visão anterior, sem `key`, para não remontar o painel nem
 * fechar a folha de filtros do celular.
 *
 * @example const [tab, setTab] = useServerTab(data.filters.visao);
 */
export const useServerTab = <Tab extends string>(serverTab: Tab) => {
  const [tab, setTab] = useState(serverTab);
  const [lastServerTab, setLastServerTab] = useState(serverTab);

  if (serverTab !== lastServerTab) {
    setLastServerTab(serverTab);
    setTab(serverTab);
  }

  return [tab, setTab] as const;
};
