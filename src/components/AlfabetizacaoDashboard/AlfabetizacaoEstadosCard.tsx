import {
  cardSubtitle,
  type AlfabetizacaoCardProps,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { ALFABETIZACAO_CARD_TITLES } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import type { TaxaEstado } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPercent } from "@/features/panels/format";

const TITLE = ALFABETIZACAO_CARD_TITLES.estados;

// Amarelo das barras do Figma ("Barra e valor").
const BAR_COLOR = "#FFBE20";

// Como no protótipo (`alUfBody`): a maior taxa ocupa 82% da coluna da barra,
// e o resto fica para o número.
const barWidth = (taxa: number, maior: number) =>
  maior > 0 ? `${((taxa / maior) * 82).toFixed(1)}%` : "0%";

// `.al-r`: nome à direita numa coluna de 132 px (112 px no celular), barra de 16 px.
const EstadoRow = ({
  estado,
  maior,
}: {
  estado: TaxaEstado;
  maior: number;
}) => (
  <div className="grid grid-cols-[132px_minmax(0,1fr)] items-center gap-2 text-[12px] max-[700px]:grid-cols-[112px_minmax(0,1fr)]">
    <span className="text-right">{estado.nome}</span>
    <div className="flex items-center gap-1.5">
      <i
        className="block h-4 rounded-[2px]"
        style={{ width: barWidth(estado.taxa, maior), background: BAR_COLOR }}
      />
      <span className="whitespace-nowrap tabular-nums">
        {formatPercent(estado.taxa)}
      </span>
    </div>
  </div>
);

/**
 * Card "Taxa de alfabetização por estado" (`.al-uf` do protótipo): uma barra
 * por estado da área, da maior taxa para a menor.
 *
 * @example <AlfabetizacaoEstadosCard data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} />
 */
export const AlfabetizacaoEstadosCard = ({
  data,
  place,
  texts,
  state,
  onRetry,
}: AlfabetizacaoCardProps) => {
  const maior = Math.max(0, ...data.estados.map(({ taxa }) => taxa));

  return (
    <ProtoCard
      title={TITLE}
      subtitle={cardSubtitle(place, data.filters.ano)}
      kind="rank"
      state={state}
      onRetry={onRetry}
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={texts.info.estados} />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <div className="flex flex-col gap-2.5 pt-2">
        {data.estados.map((estado) => (
          <EstadoRow key={estado.sigla} estado={estado} maior={maior} />
        ))}
      </div>
    </ProtoCard>
  );
};
