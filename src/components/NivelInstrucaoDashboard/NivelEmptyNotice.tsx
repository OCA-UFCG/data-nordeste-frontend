import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { NIVEL_INSTRUCAO_YEAR_RANGE } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { describeDefaultPlaceLabel } from "@/features/panels/territorialPlace";

/**
 * Aviso do recorte sem adultos no ano, nas duas abas, com o atalho para o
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
 * Aviso dentro de um card do Ensino Superior quando o recorte tem adultos,
 * mas nenhum com superior completo (ex.: Roteiro (AL) em 2000): no lugar do
 * gráfico só com os eixos ou do aviso de falta de amostra das áreas.
 *
 * @example <NivelSemSuperiorNotice placeYear="Roteiro (AL) · 2000" />
 */
export const NivelSemSuperiorNotice = ({
  placeYear,
}: {
  placeYear: string;
}) => (
  <ProtoCardNotice tone="warn">
    Não há adultos com ensino superior completo em <b>{placeYear}</b>.
  </ProtoCardNotice>
);
