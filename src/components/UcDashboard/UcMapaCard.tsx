"use client";

import {
  ProtoCard,
  ProtoCardNotice,
  ProtoSkeleton,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import type { UcCardProps } from "@/components/UcDashboard/ucCardProps";
import {
  UC_CARD_INFO,
  UC_CARD_TITLES,
  UC_NOTICES,
} from "@/components/UcDashboard/ucUnidadeTexts";
import { ucNomeCurto } from "@/features/panels/ucs/ucNome";
import { UC_CNUC_EDICAO } from "@/features/panels/ucs/ucUnidadePanel";

const TITLE = UC_CARD_TITLES.mapa;

// Altura do mapa no Figma (`UC · Delimitação territorial`): 560 px no desktop
// e 340 no celular. O aviso ocupa a mesma altura para o layout não pular
// quando o contorno chegar.
const MAP_HEIGHT = "h-[560px] max-[700px]:h-[340px]";

/**
 * Linha B da aba. WARNING: não há polígono de UC no banco nem em
 * "Mapas_painéis" (02/12/2026, pedido ao time de dados), então o card fica
 * em "sem dado": sem tela cheia, sem baixar imagem e sem legenda.
 *
 * @example <UcMapaCard unidade={aldeia} state="ok" onRetry={retry} />
 */
export const UcMapaCard = ({ unidade, state, onRetry }: UcCardProps) => (
  <ProtoCard
    title={TITLE}
    subtitle={unidade.nome}
    mobileSubtitle={`${ucNomeCurto(unidade.nome, unidade.categoria)} · CNUC ${UC_CNUC_EDICAO}`}
    actions={<ProtoCardInfo title={TITLE} text={UC_CARD_INFO.mapa} />}
    state={state}
    kind="map"
    onRetry={onRetry}
    skeleton={<ProtoSkeleton className={`${MAP_HEIGHT} w-full`} />}
  >
    <div className={`grid place-items-center ${MAP_HEIGHT}`}>
      <ProtoCardNotice tone="warn">{UC_NOTICES.mapa}</ProtoCardNotice>
    </div>
  </ProtoCard>
);
