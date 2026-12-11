import type { AlfabetizacaoCardProps } from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import { AlfabetizacaoColunas } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoColunas";
import { ALFABETIZACAO_CARD_TITLES } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";

const TITLE = ALFABETIZACAO_CARD_TITLES.serie;

/**
 * Card "Série histórica" do Figma indígena: um gráfico por censo (2010 e
 * 2022), com alfabetizados e não alfabetizados. Mostra todos os censos do
 * recorte, qualquer que seja o Ano escolhido; por isso o subtítulo não tem ano.
 *
 * @example <AlfabetizacaoSerieCard data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} />
 */
export const AlfabetizacaoSerieCard = ({
  data,
  place,
  texts,
  state,
  onRetry,
}: AlfabetizacaoCardProps) => (
  <ProtoCard
    title={TITLE}
    subtitle={place}
    kind="line"
    state={state}
    onRetry={onRetry}
    actions={
      <>
        <ProtoCardInfo
          title={TITLE}
          text={protoInfoContent(texts.info.serie)}
        />
        <ProtoCardMenu title={TITLE} />
      </>
    }
  >
    <AlfabetizacaoColunas
      grupos={data.serie.map(({ ano, contagem }) => ({
        titulo: String(ano),
        contagem,
      }))}
    />
  </ProtoCard>
);
