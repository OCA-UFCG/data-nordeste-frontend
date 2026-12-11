import {
  cardSubtitle,
  type AlfabetizacaoCardProps,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { ALFABETIZACAO_CARD_TITLES } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { estadoTip } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTips";
import { AlfabetizacaoTooltipTarget } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoTooltipTarget";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { TaxaEstado } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPercent } from "@/features/panels/format";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = ALFABETIZACAO_CARD_TITLES.estados;

// Amarelo das barras do Figma ("Barra e valor").
const BAR_COLOR = "#FFBE20";

// Como no protótipo (`alUfBody`): a maior taxa ocupa 82% da coluna da barra,
// e o resto fica para o número.
const barWidth = (taxa: number, maior: number) =>
  maior > 0 ? `${((taxa / maior) * 82).toFixed(1)}%` : "0%";

// `.al-r`: nome à direita numa coluna de 132 px (112 px no celular), barra de
// 16 px. O estado escolhido no filtro fica com o nome em negrito: o card não
// muda com o filtro, então é ali que o filtro aparece.
const EstadoRow = ({
  estado,
  maior,
  escolhido,
}: {
  estado: TaxaEstado;
  maior: number;
  escolhido: boolean;
}) => (
  <AlfabetizacaoTooltipTarget
    tip={estadoTip(estado, BAR_COLOR)}
    label={`${estado.nome}: ${formatPercent(estado.taxa)}`}
    className="grid grid-cols-[132px_minmax(0,1fr)] items-center gap-2 text-[12px] max-[700px]:grid-cols-[112px_minmax(0,1fr)]"
  >
    <span className={`text-right ${escolhido ? "font-bold" : ""}`}>
      {estado.nome}
    </span>
    <div className="flex items-center gap-1.5">
      <i
        className="block h-4 rounded-[2px]"
        style={{ width: barWidth(estado.taxa, maior), background: BAR_COLOR }}
      />
      <span className="whitespace-nowrap tabular-nums">
        {formatPercent(estado.taxa)}
      </span>
    </div>
  </AlfabetizacaoTooltipTarget>
);

/**
 * Card "Taxa de alfabetização por estado" (`.al-uf` do protótipo): uma barra
 * por estado da área, da maior taxa para a menor. Não segue o Estado nem o
 * Município do filtro (feedback dos painéis, 12/2026), por isso o subtítulo
 * leva só a área.
 *
 * @example <AlfabetizacaoEstadosCard data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} />
 */
export const AlfabetizacaoEstadosCard = ({
  data,
  texts,
  state,
  onRetry,
}: AlfabetizacaoCardProps) => {
  const maior = Math.max(0, ...data.estados.map(({ taxa }) => taxa));
  const escolhidos = new Set(data.filters.uf ?? []);

  return (
    <ProtoCard
      title={TITLE}
      subtitle={cardSubtitle(areaLabel(data.filters.area), data.filters.ano)}
      kind="rank"
      state={state}
      onRetry={onRetry}
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={protoInfoContent(texts.info.estados)}
          />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <div className="flex flex-col gap-2.5 pt-2">
        {data.estados.map((estado) => (
          <EstadoRow
            key={estado.sigla}
            estado={estado}
            maior={maior}
            escolhido={escolhidos.has(estado.sigla)}
          />
        ))}
      </div>
    </ProtoCard>
  );
};
