"use client";

import type { ReactNode } from "react";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  type ProtoCardImage,
} from "@/components/ProtoPanel/ProtoCardMenu";

/**
 * ⓘ e ⋮ de um card do painel, com o texto do protótipo no ⓘ.
 *
 * @example <ConservacaoCardActions title="Existência de Plano de Manejo" info={CONSERVACAO_CARD_INFO.plano} chart={chart} />
 */
export const ConservacaoCardActions = ({
  title,
  info,
  chart,
}: {
  title: string;
  info: ReactNode;
  chart: ProtoCardImage;
}) => (
  <>
    <ProtoCardInfo title={title} text={info} />
    <ProtoCardMenu title={title} chart={chart} />
  </>
);
