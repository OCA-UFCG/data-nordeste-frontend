import type { ReactNode } from "react";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoSkeleton } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  type ProtoCardImage,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoIcon,
  type ProtoIconName,
} from "@/components/ProtoPanel/ProtoIcon";
import { CARD_SHADOW, staleClass } from "@/components/ProtoPanel/protoStyles";
import type { ProtoStatCell } from "@/components/ProtoPanel/ProtoStatCards";
import {
  Pill,
  RetryMessage,
  statCardImage,
} from "@/components/ProtoPanel/ProtoStatParts";

// Visual "Big Number" do Figma (Novos painéis). Os painéis antigos seguem o
// protótipo em `ProtoStatCards`; este card é só para os painéis novos, por
// isso fica num módulo à parte e não muda o cartão do protótipo.
const BIG_NUMBER_CELL_CLASS = `flex h-full min-w-0 flex-col rounded-[8px] border border-[#dcdbdc] bg-white p-4 ${CARD_SHADOW}`;

// Topo alinhado ao início do card (sem `mt-auto`): o valor fica logo abaixo.
// A altura mínima de 40 é a do chip, para o cabeçalho não encolher sem ícone.
const BigNumberTop = ({
  icon,
  label,
  iconClassName,
  image,
  info,
}: {
  icon: ProtoIconName;
  label: string;
  iconClassName: string;
  image?: ProtoCardImage;
  info?: ReactNode;
}) => (
  <div className="flex min-h-10 items-center gap-2.5">
    <span
      className={`grid size-10 flex-none place-items-center rounded-[10px] ${iconClassName}`}
    >
      {/* 24 px dentro do chip de 40: a mesma proporção do protótipo (20 px em 32). */}
      <ProtoIcon name={icon} size={24} />
    </span>
    <div className="min-w-0 flex-1 text-[14px] leading-5 font-medium text-[#292829]">
      {label}
    </div>
    {/* Botões de 28 × 32 no Figma (o ICON_BUTTON é 32 × 32): os 8 px que sobram
        deixam "Atividades escolares" numa linha só, como no desenho. */}
    <div className="ml-auto flex flex-none items-center [&_button]:w-7">
      {info ? <ProtoCardInfo title={label} text={info} /> : null}
      <ProtoCardMenu title={label} chart={image} />
    </div>
  </div>
);

// Valor 2 px acima da legenda; 12 px entre o cabeçalho e o bloco do valor.
const BIG_NUMBER_VALUE_CLASS =
  "mt-3 text-[28px] leading-8 font-bold text-[#292829]";

// Números numa linha só e com algarismos de largura fixa; texto (`wrapValue`)
// quebra entre palavras.
const valueLayout = (wrap?: boolean): string =>
  wrap ? "text-balance break-words" : "whitespace-nowrap tabular-nums";

const BigNumberValue = ({ cell }: { cell: ProtoStatCell }) => (
  <>
    <div
      className={`${BIG_NUMBER_VALUE_CLASS} ${valueLayout(cell.wrapValue)} ${cell.value ? "" : "text-[#b7b3b5]"}`}
    >
      {cell.value ?? "—"}
    </div>
    {cell.value === null ? (
      <div className="mt-0.5 text-[12px] leading-4 font-semibold text-[#595557]">
        sem dado neste ano
      </div>
    ) : null}
    {cell.value && cell.caption ? (
      <div className="mt-0.5 text-[12px] leading-4 font-semibold text-[#595557]">
        {cell.caption}
      </div>
    ) : null}
    {cell.value && cell.pill ? <Pill pill={cell.pill} /> : null}
  </>
);

const BigNumberLoading = ({ pill }: { pill: boolean }) => (
  <div aria-busy="true" className={BIG_NUMBER_CELL_CLASS}>
    <div className="flex min-h-10 items-center gap-2.5">
      <ProtoSkeleton className="size-10 rounded-[10px]" />
      <ProtoSkeleton className={`h-3.5 ${pill ? "w-[40%]" : "w-[60%]"}`} />
    </div>
    <div className="mt-3">
      <ProtoSkeleton className="h-8 w-[70%]" />
      {pill ? <ProtoSkeleton className="mt-2 h-5 w-[30%]" /> : null}
    </div>
  </div>
);

const BigNumberError = ({
  cell,
  onRetry,
  iconClassName,
}: {
  cell: ProtoStatCell;
  onRetry: () => void;
  iconClassName: string;
}) => (
  <div className={BIG_NUMBER_CELL_CLASS}>
    <BigNumberTop
      icon={cell.icon}
      label={cell.label}
      iconClassName={iconClassName}
      info={cell.info}
    />
    <RetryMessage
      onRetry={onRetry}
      className="mt-3 text-sm leading-5 font-medium"
    />
  </div>
);

/**
 * Um número de destaque no visual "Big Number". `state` decide entre o
 * esqueleto, o erro e o card pronto, como em `ProtoStatCards`.
 *
 * @example <BigNumberCell cell={cell} state="ok" onRetry={retry} iconClassName="bg-[#d3f2fa] text-[#35b2db]" pill={false} />
 */
export const BigNumberCell = ({
  cell,
  state,
  onRetry,
  pill,
  iconClassName,
}: {
  cell: ProtoStatCell;
  state: ProtoCardState;
  onRetry: () => void;
  pill: boolean;
  iconClassName: string;
}) => {
  if (state === "loading") return <BigNumberLoading pill={pill} />;
  if (state === "error")
    return (
      <BigNumberError
        cell={cell}
        onRetry={onRetry}
        iconClassName={iconClassName}
      />
    );

  return (
    <div
      aria-busy={state === "stale"}
      className={`${BIG_NUMBER_CELL_CLASS} ${staleClass(state === "stale")}`}
    >
      <BigNumberTop
        icon={cell.icon}
        label={cell.label}
        iconClassName={iconClassName}
        image={statCardImage(cell)}
        info={cell.info}
      />
      <BigNumberValue cell={cell} />
    </div>
  );
};
