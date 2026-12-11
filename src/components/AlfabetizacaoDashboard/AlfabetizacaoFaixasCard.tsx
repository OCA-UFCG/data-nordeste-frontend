import type { CSSProperties } from "react";
import {
  cardSubtitle,
  type AlfabetizacaoCardProps,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { AlfabetizacaoLegenda } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoLegenda";
import { ALFABETIZACAO_CARD_TITLES } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { faixaTip } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTips";
import { AlfabetizacaoTooltipTarget } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoTooltipTarget";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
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

const Barra = ({ lado, taxa }: { lado: Lado; taxa: number | null }) => {
  const valor = taxa === null ? "–" : formatPercent(taxa);
  const proporcao = { "--al-v": (taxa ?? 0) / 100 } as CSSProperties;

  // O rótulo acessível fica na linha da faixa (`FaixaRow`), com a dica.
  return (
    <div
      aria-hidden="true"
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

const descreveTaxa = (taxa: number | null) =>
  taxa === null ? "sem dados" : formatPercent(taxa);

// `.al-f`: rótulo à direita numa coluna de 96 px (64 px no celular), que
// quebra em duas linhas quando precisa ("65 anos ou mais"). Passar o mouse na
// linha mostra a taxa e as pessoas alfabetizadas de cada sexo.
const FaixaRow = ({ item }: { item: TaxaFaixa }) => (
  <AlfabetizacaoTooltipTarget
    tip={faixaTip(item, COR)}
    label={`${item.faixa}: homens ${descreveTaxa(item.homens)}, mulheres ${descreveTaxa(item.mulheres)}`}
    className="grid grid-cols-[96px_minmax(0,1fr)_minmax(0,1fr)] items-center max-[700px]:grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)]"
  >
    <span className="pr-2 text-right text-[12px]">{item.faixa}</span>
    <Barra lado="homens" taxa={item.homens} />
    <Barra lado="mulheres" taxa={item.mulheres} />
  </AlfabetizacaoTooltipTarget>
);

/**
 * Card "Alfabetização por faixa etária e sexo" (`.al-fx` do protótipo): por
 * faixa, a taxa dos homens à esquerda e a das mulheres à direita do eixo. As
 * faixas são as de cada população (ver `faixas` em `ALFABETIZACAO_GRUPOS`).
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
        <ProtoCardInfo
          title={TITLE}
          text={protoInfoContent(texts.info.faixas)}
        />
        <ProtoCardMenu title={TITLE} />
      </>
    }
  >
    <div className="flex flex-col gap-1 pt-2">
      {data.faixas.map((item) => (
        <FaixaRow key={item.faixa} item={item} />
      ))}
    </div>
    <AlfabetizacaoLegenda items={LEGENDA} />
  </ProtoCard>
);
