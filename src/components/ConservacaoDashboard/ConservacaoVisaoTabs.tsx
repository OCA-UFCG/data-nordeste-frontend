"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { CONSERVACAO_VISAO_EM_PREPARACAO } from "@/components/ConservacaoDashboard/conservacaoTexts";
import {
  CONSERVACAO_TAB_IDS,
  CONSERVACAO_TONE,
} from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import {
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoViewBar } from "@/components/ProtoPanel/ProtoViewBar";
import {
  buildConservacaoVisaoSearch,
  CONSERVACAO_VISOES,
  type ConservacaoVisao,
} from "@/features/panels/conservacao/conservacaoVisao";

/**
 * Abas do painel (`ProtoViewBar`) ligadas a `?visao=`: trocar de aba mantém
 * os outros parâmetros da URL, então os filtros de cada visão sobrevivem à
 * ida e volta.
 *
 * @example <ConservacaoVisaoTabs active="geral" />
 */
export const ConservacaoVisaoTabs = ({
  active,
}: {
  active: ConservacaoVisao;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const select = (visao: ConservacaoVisao) =>
    router.push(
      `${pathname}${buildConservacaoVisaoSearch(searchParams.toString(), visao)}`,
      { scroll: false },
    );

  return (
    <ProtoViewBar
      tone={CONSERVACAO_TONE}
      visoes={CONSERVACAO_VISOES}
      idPrefix={CONSERVACAO_TAB_IDS.bar}
      panelId={CONSERVACAO_TAB_IDS.panel}
      active={active}
      onSelect={select}
    />
  );
};

// Espaço do conteúdo da aba, o mesmo dos outros painéis demo.
export const CONSERVACAO_CONTENT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;

/**
 * O painel da aba aberta (`role="tabpanel"`), que as abas controlam. Sem
 * margens: a Visão geral começa pela barra de filtros fixa, de largura toda;
 * o espaço do conteúdo fica com quem está dentro (`CONSERVACAO_CONTENT_CLASS`).
 *
 * @example <ConservacaoVisaoPanel active="geral">{conteúdo}</ConservacaoVisaoPanel>
 */
export const ConservacaoVisaoPanel = ({
  active = "geral",
  children,
}: {
  active?: ConservacaoVisao;
  children: ReactNode;
}) => (
  <div
    role="tabpanel"
    id={CONSERVACAO_TAB_IDS.panel}
    aria-labelledby={`${CONSERVACAO_TAB_IDS.bar}-${active}`}
    style={protoToneStyle(CONSERVACAO_TONE)}
    className="w-full"
  >
    {children}
  </div>
);

/**
 * Conteúdo provisório da aba enquanto a visão não entra (cada uma vem no
 * seu PR).
 *
 * @example <ConservacaoEmPreparacao />
 */
export const ConservacaoEmPreparacao = () => (
  <ConservacaoVisaoPanel>
    <div className={CONSERVACAO_CONTENT_CLASS}>
      <article className={PROTO_CARD_CLASS}>
        <ProtoCardNotice tone="warn">
          {CONSERVACAO_VISAO_EM_PREPARACAO}
        </ProtoCardNotice>
      </article>
    </div>
  </ConservacaoVisaoPanel>
);
