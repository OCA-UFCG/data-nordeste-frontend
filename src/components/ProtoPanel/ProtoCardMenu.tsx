"use client";

import { createContext, useContext, useRef } from "react";
import { CardMenu } from "@/components/ProtoPanel/menu/CardMenu";
import type { CardShare } from "@/components/ProtoPanel/menu/CardShareScreen";
import type { MapPosterData } from "@/features/panels/mapPosterData";
import type { MapPosterBase } from "@/features/panels/mapPosterBuild";
import {
  type ChartImageSource,
  canvasImageSource,
  svgImageSource,
} from "@/lib/chartImage";

// O que é igual em todos os cards do painel: o link com os filtros, o catálogo
// do macrotema e a fonte que vai na imagem baixada. A fonte é do painel (IDH,
// perfil), por isso vem no contexto e não aqui. `poster`: o que o painel dá ao
// cartaz de download dos seus mapas (os cards sem mapa não o usam).
export type ProtoCardMenuContextValue = {
  share: CardShare;
  catalogHref: string | null;
  imageSource: string;
  bareSheet?: boolean;
  poster?: MapPosterBase;
};

// De onde o "Baixar imagem" tira o desenho: o `<svg>` do gráfico
// (useSvgChart), o canvas do mapa ou um SVG montado a partir dos dados (os
// indicadores).
export type ProtoCardImage = {
  getSource: () => ChartImageSource | null;

  // O cartaz do mapa: sem ele (gráficos em SVG), a imagem sai como antes.
  getPoster?: () => MapPosterData | null;
};

export const ProtoCardMenuContext =
  createContext<ProtoCardMenuContextValue | null>(null);

/**
 * Ref para o `<svg>` de um gráfico do card e a fonte de imagem do "Baixar
 * imagem" a partir dele.
 *
 * @example const chart = useSvgChart(); <svg ref={chart.ref} /> <ProtoCardMenu title={t} chart={chart} />
 */
export const useSvgChart = () => {
  const ref = useRef<SVGSVGElement | null>(null);

  return {
    ref,
    getSource: () => (ref.current ? svgImageSource(ref.current) : null),
  };
};

/**
 * Ref para a caixa de um gráfico desenhado em canvas (o mapa-múndi do
 * ECharts) e a fonte de imagem do "Baixar imagem" a partir do primeiro
 * `<canvas>` dentro dela. A legenda em HTML não entra na imagem.
 *
 * @example const chart = useCanvasChart(); <div ref={chart.ref}><EChart … /></div> <ProtoCardMenu title={t} chart={chart} />
 */
export const useCanvasChart = () => {
  const ref = useRef<HTMLDivElement | null>(null);

  return {
    ref,
    getSource: () => {
      const canvas = ref.current?.querySelector("canvas");

      return canvas ? canvasImageSource(canvas) : null;
    },
  };
};

/**
 * Menu ⋯ de um card do painel. Com `chart` (um `useSvgChart()` ou o motor do
 * mapa), oferece baixar a imagem;
 * os cards em HTML (ranking, barras de sexo e cor) só compartilham e abrem o
 * catálogo. Os indicadores (big numbers) também são HTML, mas passam um
 * `chart` que redesenha o número em SVG (buildStatImage). `catalog={false}`: o dado não tem página no catálogo (Gini, no
 * protótipo).
 *
 * @example <ProtoCardMenu title="Índice de Gini" catalog={false} />
 */
export const ProtoCardMenu = ({
  title,
  chart,
  catalog = true,
}: {
  title: string;
  chart?: ProtoCardImage;
  catalog?: boolean;
}) => {
  const context = useContext(ProtoCardMenuContext);

  if (!context) return null;

  return (
    <CardMenu
      title={title}
      share={context.share}
      catalogHref={catalog ? context.catalogHref : null}
      bareSheet={context.bareSheet}
      image={
        chart
          ? {
              getSource: chart.getSource,
              getPoster: chart.getPoster,
              source: context.imageSource,
            }
          : undefined
      }
    />
  );
};
