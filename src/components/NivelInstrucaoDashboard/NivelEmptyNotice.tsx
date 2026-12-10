import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { NIVEL_ETAPA_ADULTOS } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import {
  NIVEL_INSTRUCAO_YEAR_RANGE,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";

/**
 * Aviso do recorte sem adultos no ano, em todas as abas, com o atalho para o
 * padrão do painel ("Ver Nordeste · 2022"). `placeYear` já leva o ano.
 *
 * @example <NivelEmptyNotice placeYear="Recife (PE) · 2000" onReset={reset} />
 */
export const NivelEmptyNotice = ({
  placeYear,
  onReset,
}: {
  placeYear: string;
  onReset: () => void;
}) => (
  <article className={PROTO_CARD_CLASS}>
    <ProtoCardNotice
      tone="warn"
      action={{
        label: describeDefaultPlaceLabel(NIVEL_INSTRUCAO_YEAR_RANGE),
        onClick: onReset,
      }}
    >
      <b>ATENÇÃO:</b> não há dados de nível de instrução para <b>{placeYear}</b>
      .
    </ProtoCardNotice>
  </article>
);

/**
 * Aviso dentro de um card de etapa quando o recorte tem adultos, mas nenhum
 * com o nível (ex.: ninguém com superior completo em Roteiro (AL) em 2000):
 * no lugar do gráfico só com os eixos ou do aviso de falta de amostra das
 * áreas.
 *
 * @example <NivelSemEtapaNotice nivel="sup" placeYear="Roteiro (AL) · 2000" />
 */
export const NivelSemEtapaNotice = ({
  nivel,
  placeYear,
}: {
  nivel: NivelKey;
  placeYear: string;
}) => (
  <ProtoCardNotice tone="warn">
    Não há {NIVEL_ETAPA_ADULTOS[nivel]} em <b>{placeYear}</b>.
  </ProtoCardNotice>
);
