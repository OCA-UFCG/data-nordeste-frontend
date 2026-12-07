"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import {
  NIVEL_INSTRUCAO_TAB_IDS,
  NIVEL_INSTRUCAO_TONE,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import {
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoViewBar } from "@/components/ProtoPanel/ProtoViewBar";
import {
  buildNivelInstrucaoVisaoSearch,
  NIVEL_INSTRUCAO_VISOES,
  type NivelInstrucaoVisao,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";

/**
 * Abas do painel (`ProtoViewBar`, Figma "Abas · Visões" `19429:209417`)
 * ligadas a `?visao=`: trocar de aba mantém os filtros territoriais, que
 * valem nas duas abas. Sem Instrução, Fundamental e Médio aparecem
 * desabilitadas (decisão de 07/12/2026).
 *
 * @example <NivelInstrucaoVisaoTabs active="geral" />
 */
export const NivelInstrucaoVisaoTabs = ({
  active,
}: {
  active: NivelInstrucaoVisao;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const select = (visao: NivelInstrucaoVisao) =>
    router.push(
      `${pathname}${buildNivelInstrucaoVisaoSearch(searchParams.toString(), visao)}`,
      { scroll: false },
    );

  return (
    <ProtoViewBar
      tone={NIVEL_INSTRUCAO_TONE}
      visoes={NIVEL_INSTRUCAO_VISOES}
      idPrefix={NIVEL_INSTRUCAO_TAB_IDS.bar}
      panelId={NIVEL_INSTRUCAO_TAB_IDS.panel}
      active={active}
      onSelect={select}
    />
  );
};

/**
 * O painel da aba aberta (`role="tabpanel"`), que as abas controlam.
 *
 * @example <NivelInstrucaoVisaoPanel active="superior">{cards}</NivelInstrucaoVisaoPanel>
 */
export const NivelInstrucaoVisaoPanel = ({
  active,
  children,
}: {
  active: NivelInstrucaoVisao;
  children: ReactNode;
}) => (
  <div
    role="tabpanel"
    id={NIVEL_INSTRUCAO_TAB_IDS.panel}
    aria-labelledby={`${NIVEL_INSTRUCAO_TAB_IDS.bar}-${active}`}
    style={protoToneStyle(NIVEL_INSTRUCAO_TONE)}
    className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
  >
    {children}
  </div>
);
