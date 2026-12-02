"use client";

import { ProtoViewBar } from "@/components/ProtoPanel/ProtoViewBar";
import { IDH_VISOES, type IdhVisao } from "@/features/panels/idh/idhPanel";

/**
 * Barra de abas das visões do IDH: o `ProtoViewBar` com as visões e o tom do
 * IDH.
 *
 * @example <IdhViewBar idPrefix="idh-tab" panelId="idh-panel" active="geral" onSelect={setView} />
 */
export const IdhViewBar = (props: {
  idPrefix: string;
  panelId: string;
  active: IdhVisao;
  onSelect: (visao: IdhVisao) => void;
}) => <ProtoViewBar tone="idh" visoes={IDH_VISOES} {...props} />;
