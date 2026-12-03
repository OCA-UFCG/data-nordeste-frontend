"use client";

import type { CSSProperties } from "react";
import {
  cardSubtitle,
  type AlfabetizacaoCardProps,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { AlfabetizacaoLegenda } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoLegenda";
import { ALFABETIZACAO_CARD_TITLES } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoTooltip } from "@/components/ProtoPanel/ProtoTooltip";
import {
  useRowTooltip,
  type RowTooltip,
  type RowTooltipHandlers,
} from "@/components/ProtoPanel/useRowTooltip";
import type { TaxaFaixa } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPercent } from "@/features/panels/format";

const TITLE = ALFABETIZACAO_CARD_TITLES.faixas;

// Cores do Figma: homens no laranja do painel, mulheres no rosa do perfil.
const COR = { homens: "#DD7402", mulheres: "#D65384" } as const;

const LEGENDA = [
  { label: "Homens", color: COR.homens },
  { label: "Mulheres", color: COR.mulheres },
];

type Lado = "homens" | "mulheres";

// `.al-h` e `.al-m` do protótipo: pirâmide a partir do eixo central (a borda
// cinza dos homens), barras de 28 px e o valor em 52 px por fora da barra. No
// celular a barra usa a largura toda e o valor vai dentro dela, em branco.
const LADO_CLASS = {
  homens: "flex-row-reverse border-r border-[#676264]",
  mulheres: "",
} as const;

const VALOR_CLASS = {
  homens: "pr-1.5 text-right max-[700px]:right-0",
  mulheres: "pl-1.5 max-[700px]:left-0",
} as const;

const VALOR_MOBILE =
  "max-[700px]:absolute max-[700px]:inset-y-0 max-[700px]:flex max-[700px]:w-[calc(100%*var(--al-v))] max-[700px]:items-center max-[700px]:justify-center max-[700px]:p-0 max-[700px]:text-[11px] max-[700px]:text-white";

const valorOuTraco = (taxa: number | null) =>
  taxa === null ? "–" : formatPercent(taxa);

const Barra = ({
  lado,
  taxa,
  faixa,
}: {
  lado: Lado;
  taxa: number | null;
  faixa: string;
}) => {
  const valor = valorOuTraco(taxa);
  const rotulo = lado === "homens" ? "Homens" : "Mulheres";
  const proporcao = { "--al-v": (taxa ?? 0) / 100 } as CSSProperties;

  return (
    <div
      role="img"
      aria-label={`${rotulo}, ${faixa}: ${taxa === null ? "sem dados" : valor}`}
      className={`relative flex items-center ${LADO_CLASS[lado]}`}
      style={proporcao}
    >
      <i
        className="block h-7 w-[calc((100%-52px)*var(--al-v))] flex-none max-[700px]:w-[calc(100%*var(--al-v))]"
        style={{ background: COR[lado] }}
      />
      <b
        className={`w-[52px] flex-none text-[12px] font-semibold whitespace-nowrap text-[#1B1A1C] tabular-nums ${VALOR_MOBILE} ${VALOR_CLASS[lado]}`}
      >
        {valor}
      </b>
    </div>
  );
};

// `.al-f`: rótulo à direita numa coluna de 96 px (64 px no celular), que
// quebra em duas linhas quando precisa ("65 anos ou mais").
const FaixaRow = ({
  item,
  handlers,
}: {
  item: TaxaFaixa;
  handlers: RowTooltipHandlers;
}) => (
  <div
    {...handlers}
    className="grid grid-cols-[96px_minmax(0,1fr)_minmax(0,1fr)] items-center max-[700px]:grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)]"
  >
    <span className="pr-2 text-right text-[12px]">{item.faixa}</span>
    <Barra lado="homens" taxa={item.homens} faixa={item.faixa} />
    <Barra lado="mulheres" taxa={item.mulheres} faixa={item.faixa} />
  </div>
);

const FaixaTooltip = ({ tooltip }: { tooltip: RowTooltip<TaxaFaixa> }) => (
  <ProtoTooltip
    at={tooltip}
    title={tooltip.row.faixa}
    rows={LEGENDA.map(({ label, color }) => ({
      label,
      color,
      value: valorOuTraco(
        label === "Homens" ? tooltip.row.homens : tooltip.row.mulheres,
      ),
    }))}
  />
);

// O ⓘ promete "Passe o mouse ou toque em uma faixa para ver os valores": o
// balão mostra homens e mulheres da faixa juntos.
const FaixasList = ({ faixas }: { faixas: TaxaFaixa[] }) => {
  const { tooltip, listRef, rowHandlers } = useRowTooltip<TaxaFaixa>();

  return (
    <div ref={listRef} className="flex flex-col gap-1 pt-2">
      {faixas.map((item) => (
        <FaixaRow key={item.faixa} item={item} handlers={rowHandlers(item)} />
      ))}
      {tooltip ? <FaixaTooltip tooltip={tooltip} /> : null}
    </div>
  );
};

/**
 * Card "Alfabetização por faixa etária e sexo" (`.al-fx` do protótipo): por
 * faixa, a taxa dos homens à esquerda e a das mulheres à direita do eixo. As
 * faixas são as do banco (ver `ALFABETIZACAO_FAIXAS`).
 *
 * @example <AlfabetizacaoFaixasCard data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} />
 */
export const AlfabetizacaoFaixasCard = ({
  data,
  place,
  texts,
  state,
  onRetry,
}: AlfabetizacaoCardProps) => (
  <ProtoCard
    title={TITLE}
    subtitle={cardSubtitle(place, data.filters.ano)}
    kind="rank"
    state={state}
    onRetry={onRetry}
    actions={
      <>
        <ProtoCardInfo title={TITLE} text={texts.info.faixas} />
        <ProtoCardMenu title={TITLE} />
      </>
    }
  >
    <FaixasList faixas={data.faixas} />
    <AlfabetizacaoLegenda items={LEGENDA} />
  </ProtoCard>
);
