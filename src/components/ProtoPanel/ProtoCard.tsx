"use client";

import type { CSSProperties, ReactNode } from "react";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";
import {
  BUTTON,
  BUTTON_GHOST,
  CARD_SHADOW,
  staleClass,
} from "@/components/ProtoPanel/protoStyles";
import type { PanelCardState } from "@/features/panels/panelCardState";

// `stale`: o card mostra o dado anterior esmaecido enquanto o filtro pedido
// não chega (ver `resolveDependentCardStates`). Os estados são os de
// `PanelCardState`, a regra compartilhada dos painéis.
export type ProtoCardState = PanelCardState;

// Moldura do card do protótipo; reaproveitada por quem desenha um card sem cabeçalho.
export const PROTO_CARD_CLASS = `flex min-w-0 flex-col rounded-[8px] border border-grey-300 bg-white px-5 py-4 ${CARD_SHADOW} max-[700px]:p-4`;

// Altura do esqueleto de cada tipo de card, a mesma do protótipo.
const SKELETON_HEIGHT = { line: 250, map: 380, rank: 380, grp: 90 } as const;

export type ProtoCardKind = keyof typeof SKELETON_HEIGHT;

export const ProtoSkeleton = ({
  className,
  style,
}: {
  className: string;
  style?: CSSProperties;
}) => (
  <div
    style={style}
    className={`animate-shimmer rounded-[6px] bg-[linear-gradient(90deg,#efefef_25%,#f7f6f7_50%,#efefef_75%)] bg-[length:200%_100%] motion-reduce:animate-none ${className}`}
  />
);

const CardSkeleton = ({
  kind,
  skeleton,
}: {
  kind: ProtoCardKind;
  skeleton?: ReactNode;
}) => (
  <div
    aria-busy="true"
    aria-label="Carregando"
    className={skeleton ? undefined : "flex flex-col gap-3 pt-1"}
  >
    {skeleton ?? (
      <>
        <ProtoSkeleton className="h-3.5 w-[45%]" />
        <ProtoSkeleton
          className="w-full"
          style={{ height: SKELETON_HEIGHT[kind] }}
        />
      </>
    )}
  </div>
);

type NoticeAction = { label: string; onClick: () => void };

const NoticeButton = ({
  action,
  className,
}: {
  action: NoticeAction;
  className: string;
}) => (
  <button type="button" onClick={action.onClick} className={className}>
    {action.label}
  </button>
);

type NoticeTone = "warn" | "error";

// Cores do ícone de aviso, as mesmas no card vazio e na faixa acima dos cards.
const NOTICE_BADGE: Record<NoticeTone, string> = {
  warn: "border-[#ebcb78] bg-[#fff7e0] text-[#8a6200]",
  error: "border-[#efb8bd] bg-[#ffe1e3] text-[#bf1621]",
};

/**
 * Estado de aviso ou de erro de um card (`.empty` do protótipo): ícone, texto
 * e, quando dados, o botão `action` e o `secondaryAction` (ghost, ao lado).
 *
 * @example <ProtoCardNotice tone="warn" action={{ label: "Ver Nordeste · 2022", onClick: reset }} secondaryAction={{ label: "Escolher outro ano", onClick: pickYear }}>…</ProtoCardNotice>
 */
export const ProtoCardNotice = ({
  tone,
  action,
  secondaryAction,
  children,
}: {
  tone: NoticeTone;
  action?: NoticeAction;
  secondaryAction?: NoticeAction;
  children: ReactNode;
}) => (
  <div
    role={tone === "error" ? "alert" : "status"}
    className="flex min-h-[200px] flex-col items-center justify-center gap-3.5 px-4 py-7 text-center"
  >
    <span
      className={`grid size-11 place-items-center rounded-full border ${NOTICE_BADGE[tone]}`}
    >
      <ProtoIcon name="warn" size={24} />
    </span>
    <p className="max-w-[56ch] text-[15px] leading-[22px]">{children}</p>
    {action ? (
      <div className="flex flex-wrap justify-center gap-2">
        <NoticeButton action={action} className={BUTTON} />
        {secondaryAction ? (
          <NoticeButton action={secondaryAction} className={BUTTON_GHOST} />
        ) : null}
      </div>
    ) : null}
  </div>
);

/**
 * Aviso em faixa acima dos cards, para quando os dados aparecem mas pedem
 * cuidado na leitura (ex.: um ano com vacinas faltando). Diferente do
 * `ProtoCardNotice`, não toma o lugar de nenhum card.
 *
 * @example <ProtoInlineNotice>Em 2023 os dados não trazem a Influenza.</ProtoInlineNotice>
 */
export const ProtoInlineNotice = ({ children }: { children: ReactNode }) => (
  <div
    role="note"
    className="flex items-start gap-3 rounded-[8px] border border-[#ebcb78] bg-[#fffbef] px-4 py-3 max-[700px]:px-3"
  >
    <span
      className={`grid size-8 shrink-0 place-items-center rounded-full border ${NOTICE_BADGE.warn}`}
    >
      <ProtoIcon name="warn" size={18} />
    </span>
    <p className="self-center text-[14px] leading-[21px]">{children}</p>
  </div>
);

// Título e subtítulo têm versão curta no celular (`.d-t` / `.m-t`).
const Responsive = ({ wide, narrow }: { wide: string; narrow?: string }) =>
  narrow ? (
    <>
      <span className="max-[700px]:hidden">{wide}</span>
      <span className="hidden max-[700px]:inline">{narrow}</span>
    </>
  ) : (
    wide
  );

export type ProtoCardProps = {
  title: string;
  mobileTitle?: string;
  subtitle: string;
  mobileSubtitle?: string;
  actions: ReactNode;
  state: ProtoCardState;
  kind: ProtoCardKind;
  onRetry: () => void;
  bodyClassName?: string;

  // INTENTIONAL: sem fonte no card; ela fica em "Fonte dos dados".
  updatedAt?: string;

  // Esqueleto com a altura do corpo pronto, no lugar do genérico do `kind`.
  skeleton?: ReactNode;

  // IMPORTANT: o que vai em `overlay` (como o mapa em tela cheia) fica fora do
  // CardBody: dentro dos children, o esqueleto do carregando o desmontaria a
  // cada filtro (revisão da PR #401).
  overlay?: ReactNode;
  children: ReactNode;
};

const CardBody = ({
  state,
  kind,
  skeleton,
  onRetry,
  children,
}: Pick<
  ProtoCardProps,
  "state" | "kind" | "skeleton" | "onRetry" | "children"
>) => {
  if (state === "loading")
    return <CardSkeleton kind={kind} skeleton={skeleton} />;
  if (state === "error") {
    return (
      <ProtoCardNotice
        tone="error"
        action={{ label: "Tentar de novo", onClick: onRetry }}
      >
        Não foi possível carregar os dados deste gráfico.
      </ProtoCardNotice>
    );
  }

  return children;
};

const CardUpdatedAt = ({ updatedAt }: { updatedAt: string }) => (
  <p className="mt-3.5 text-right text-[11px] leading-4 text-grey-800">
    Atualizado em {updatedAt}
  </p>
);

/**
 * Card de gráfico do painel ("Caixa do gráfico" do protótipo): cabeçalho com
 * ações, corpo com os estados (esmaecido com o dado anterior, carregando e
 * erro) e a data de atualização (quando `updatedAt` é dado). `overlay` é
 * renderizado depois do rodapé, fora do corpo, e sobrevive aos estados (ex.:
 * diálogo em tela cheia).
 *
 * @example <ProtoCard title="Mapa do IDH por estado" subtitle="…" actions={…} state="ok" kind="map" onRetry={retry} updatedAt="10/2026" overlay={<ProtoMapFullscreen … />}>…</ProtoCard>
 */
export const ProtoCard = (props: ProtoCardProps) => (
  <article className={PROTO_CARD_CLASS}>
    <div className="mb-3 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <h3 className="text-base leading-[22px] font-semibold text-grey-1100">
          <Responsive wide={props.title} narrow={props.mobileTitle} />
        </h3>
        <p className="mt-0.5 text-xs leading-4 text-grey-800">
          <Responsive wide={props.subtitle} narrow={props.mobileSubtitle} />
        </p>
      </div>
      <div className="-mt-1 -mr-2 flex flex-none gap-0.5">{props.actions}</div>
    </div>
    <div
      aria-busy={props.state === "stale" || props.state === "loading"}
      className={`min-w-0 flex-1 ${props.bodyClassName ?? ""} ${staleClass(props.state === "stale")}`}
    >
      <CardBody
        state={props.state}
        kind={props.kind}
        skeleton={props.skeleton}
        onRetry={props.onRetry}
      >
        {props.children}
      </CardBody>
    </div>
    {props.updatedAt ? <CardUpdatedAt updatedAt={props.updatedAt} /> : null}
    {props.overlay}
  </article>
);
