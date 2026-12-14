import type { QgisClass } from "@/features/panelMap/geodataTypes";
import type { MapBubble } from "@/features/panelMap/mapBubbles";
import type { MapRecorte } from "@/features/panelMap/mapRecorte";
import {
  INOVA_INSCRITOS_CLASSES,
  inovaQgisClasses,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import type { InovaMapaView } from "@/features/panels/inovaCultura/inovaCulturaRecorte";
import {
  bolhasSelecionados,
  INOVA_BOLHA_COR,
  INOVA_FUNDO_BOLHAS,
  type InovaMedidaBolha,
} from "@/features/panels/inovaCultura/inovaSelecionadosBolhas";

export type InovaMapaCard = {
  valores: ReadonlyMap<string, number>;
  classes: readonly QgisClass[];
};

export type InovaMapaCards = {
  inscritos: InovaMapaCard;
  selecionados: InovaMapaCard & {
    bubbles: { items: ReadonlyMap<string, MapBubble>; color: string };
    medida: InovaMedidaBolha;
  };
};

/**
 * O que cada um dos dois mapas recebe (revisão, item 1): inscritos pintados
 * pela faixa; selecionados com o estado neutro e os círculos do recorte.
 *
 * @example montarInovaMapaCards(mapa, { uf: ["MG"], mun: [] }).selecionados.medida // "valorTotal"
 */
export const montarInovaMapaCards = (
  mapa: InovaMapaView,
  recorte: MapRecorte,
): InovaMapaCards => {
  const { itens, medida } = bolhasSelecionados(
    mapa.selecionados,
    mapa.projetos,
    recorte,
  );

  return {
    inscritos: {
      valores: mapa.inscritos,
      classes: inovaQgisClasses(
        INOVA_INSCRITOS_CLASSES,
        mapa.inscritos.values(),
      ),
    },
    selecionados: {
      valores: mapa.selecionados,
      classes: INOVA_FUNDO_BOLHAS,
      bubbles: { items: itens, color: INOVA_BOLHA_COR },
      medida,
    },
  };
};
