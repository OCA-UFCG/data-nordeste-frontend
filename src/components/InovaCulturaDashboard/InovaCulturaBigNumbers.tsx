"use client";

import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import {
  ProtoStatCards,
  type ProtoStatCell,
} from "@/components/ProtoPanel/ProtoStatCards";
import { INOVA_CULTURA_INFO } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  formatNumber,
  formatPercent,
  formatReais,
} from "@/features/panels/format";
import type { InovaTotais } from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import { inovaSelecaoInfo } from "@/features/panels/inovaCultura/inovaSelecaoInfo";

// Os seis números do edital, na ordem do Figma. A taxa de seleção só tem valor
// com habilitados; sem eles mostra o traço, como os demais campos sem dado.
/**
 * Células dos seis números do edital; a legenda vai em todas como caption.
 *
 * @example inovaBigNumbers(totaisInova(data), "Todos os estados")[5].value // "14,86%"
 */
export const inovaBigNumbers = (
  totais: InovaTotais,
  legenda: string,
): ProtoStatCell[] => [
  {
    icon: "wallet",
    label: "Valor total",
    value: formatReais(totais.valorTotal),
    caption: legenda,
    info: INOVA_CULTURA_INFO.valorTotal,
  },
  {
    icon: "coinsCircle",
    label: "Valor total das subvenções",
    value: formatReais(totais.subvencao),
    caption: legenda,
    info: INOVA_CULTURA_INFO.subvencao,
  },
  {
    icon: "handshake",
    label: "Valor total das contrapartidas",
    value: formatReais(totais.contrapartida),
    caption: legenda,
    info: INOVA_CULTURA_INFO.contrapartida,
  },
  {
    icon: "filePlus",
    label: "Projetos inscritos",
    value: formatNumber(totais.inscritos),
    caption: legenda,
    info: INOVA_CULTURA_INFO.inscritos,
  },
  {
    icon: "badgeCheck",
    label: "Habilitados",
    value: formatNumber(totais.habilitados),
    caption: legenda,
    info: INOVA_CULTURA_INFO.habilitados,
  },
  {
    icon: "star",
    label: "Seleção entre habilitados",
    value:
      totais.selecaoEntreHabilitados === null
        ? null
        : formatPercent(totais.selecaoEntreHabilitados, 2),
    caption: legenda,
    info: inovaSelecaoInfo(totais),
  },
];

/**
 * Os seis números do edital em três colunas (`bigNumber`), com a legenda do
 * recorte embaixo de cada um.
 *
 * @example <InovaCulturaBigNumbers totais={totais} legenda="Bahia" state="ok" onRetry={retry} />
 */
export const InovaCulturaBigNumbers = ({
  totais,
  legenda,
  state,
  onRetry,
}: {
  totais: InovaTotais;
  legenda: string;
  state: ProtoCardState;
  onRetry: () => void;
}) => (
  <ProtoStatCards
    label="Principais números do edital Inova Cultura"
    cells={inovaBigNumbers(totais, legenda)}
    state={state}
    onRetry={onRetry}
    variant="trio"
    cellStyle="bigNumber"
    iconClassName="bg-(--proto-accent-chip) text-(--proto-accent-strong)"
  />
);
