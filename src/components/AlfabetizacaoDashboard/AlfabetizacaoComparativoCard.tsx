import {
  cardSubtitle,
  type AlfabetizacaoCardProps,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { AlfabetizacaoColunas } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoColunas";
import { ALFABETIZACAO_CARD_TITLES } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";

const TITLE = ALFABETIZACAO_CARD_TITLES.comparativo;

/**
 * Card "Comparativo entre taxas de alfabetização" (`.al-cmp` do protótipo):
 * um gráfico para a população do painel e outro para a população total do
 * mesmo recorte, com as colunas de alfabetizados e não alfabetizados.
 *
 * @example <AlfabetizacaoComparativoCard data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} />
 */
export const AlfabetizacaoComparativoCard = ({
  data,
  place,
  texts,
  state,
  onRetry,
}: AlfabetizacaoCardProps) => (
  <ProtoCard
    title={TITLE}
    subtitle={cardSubtitle(place, data.filters.ano)}
    kind="line"
    state={state}
    onRetry={onRetry}
    actions={
      <>
        <ProtoCardInfo
          title={TITLE}
          text={protoInfoContent(texts.info.comparativo)}
        />
        <ProtoCardMenu title={TITLE} />
      </>
    }
  >
    <AlfabetizacaoColunas
      grupos={[
        { titulo: texts.grupoLabel, contagem: data.grupo },
        { titulo: "População total", contagem: data.geral },
      ]}
    />
  </ProtoCard>
);
