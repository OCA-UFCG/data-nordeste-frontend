"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";

import { BasemapSwitch } from "@/components/PanelMap/BasemapSwitch";
import { PanelMapLegend } from "@/components/PanelMap/PanelMapLegend";
import { ENGINE_UNAVAILABLE } from "@/components/PanelMap/panelMapTexts";
import { PanelMapNoDataBadge } from "@/components/PanelMap/PanelMapNoData";
import { useAreaStates } from "@/components/PanelMap/useAreaStates";
import {
  PanelMapTooltip,
  type PanelMapTooltipState,
  type PanelMapTooltipTarget,
  tooltipTarget,
  usePanelMapTooltip,
} from "@/components/PanelMap/PanelMapTooltip";
import {
  type ReadyGeodata,
  useGeodata,
} from "@/components/PanelMap/useGeodata";
import { useMapRecorte } from "@/components/PanelMap/useMapRecorte";
import { usePanelMapAridez } from "@/components/PanelMap/usePanelMapAridez";
import {
  type PanelMapBubbles,
  usePanelMapBubbles,
} from "@/components/PanelMap/usePanelMapBubbles";
import { usePanelMapControls } from "@/components/PanelMap/usePanelMapControls";
import { usePanelMapEngine } from "@/components/PanelMap/usePanelMapEngine";
import { usePanelMapLayers } from "@/components/PanelMap/usePanelMapLayers";
import { usePanelMapStateLabels } from "@/components/PanelMap/usePanelMapStateLabels";
import { usePanelValuesGeodata } from "@/components/PanelMap/usePanelValuesGeodata";
import {
  aridezModeFor,
  type PanelMapAridez,
} from "@/features/panelMap/aridezRaster";
import {
  type FeatureLevel,
  featureLevelFor,
  recorteForLevel,
} from "@/features/panelMap/featureLevel";
import { featureFileFor } from "@/features/panelMap/geodataFiles";
import { classForValue } from "@/features/panelMap/qgisPaint";
import type {
  PanelIndicator,
  QgisClass,
} from "@/features/panelMap/geodataTypes";
import { hoverLevelFor } from "@/features/panelMap/hoverLevel";
import type { MapTooltipDetails } from "@/features/panelMap/mapTooltip";
import type { MapLevel, MapRecorte } from "@/features/panelMap/mapRecorte";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import type {
  BasemapKind,
  createPanelMapEngine,
  PanelMapEngine,
} from "@/lib/panelMapEngine";

export const GEODATA_UNAVAILABLE =
  "Mapa indisponível: os geodados não foram encontrados neste ambiente.";
export { ENGINE_UNAVAILABLE };

export type PanelMapProps = {
  indicator: PanelIndicator;
  ano: number;
  area: TerritorialArea;
  recorte: MapRecorte;
  deepest: MapLevel;
  onRecorteChange: (recorte: MapRecorte) => void;
  formatValue: (value: number) => string;

  // Nome do indicador no tooltip: "<valueLabel>: <valor formatado>".
  valueLabel: string;
  label: string;

  // Raster do índice de aridez: "off" não mostra; "base" mostra o da década do
  // `ano`, sempre ligado, sob os contornos. Não há controle no mapa. Padrão:
  // "base" no indicador "aridez", "off" nos outros.
  aridez?: PanelMapAridez;

  // Números do tooltip e do ranking por `code` da feição, vindos do painel
  // (aridez: a malha não tem valores). Sem eles, o `v<ano>` do GeoJSON;
  // feição fora do mapa = "sem dado".
  values?: ReadonlyMap<string, number>;

  // Hover por estado (só a área de interesse ativa): o número de cada estado
  // por sigla. Obrigatório quando os `values` não se somam (aridez: % de ASD
  // do estado, não a soma dos %). Sem ele, a soma do `v<ano>` dos municípios
  // do estado que estão na área.
  stateValues?: ReadonlyMap<string, number>;

  // Indicador `valores`: as classes do painel (limites, rótulo, cor), na
  // semântica do QGIS. Os `values` pintam as feições e vão para o tooltip.
  // Nos outros indicadores, ignoradas: as classes vêm do styles.json.
  classes?: readonly QgisClass[];

  // Indicador `valores`: rótulo da pílula das feições sem número na legenda e
  // no cartaz. Padrão: "Sem dado" (`NO_DATA_LABEL`).
  noDataLabel?: string;

  // Indicador `valores`: número da feição ausente dos `values` na cor, na
  // legenda e no tooltip. Sem ele, ausente = "sem dado". A exportação passa
  // 0: a consulta só traz os municípios que exportaram no mês.
  missingValue?: number;

  // Legenda: a pílula de classe sem feição (contagem 0) fica na cor da faixa,
  // em vez de apagada. A exportação liga (feedback dos painéis, 12/2026).
  emptyClassesInColor?: boolean;

  // Linhas extras do tooltip, entre o nome e o valor (aridez: % de cada classe
  // por município e por estado). Chaves: `code` IBGE e sigla. Sem ele, só o
  // nome, o valor e a posição.
  tooltipDetails?: MapTooltipDetails;

  // Legenda da aridez: quantas feições por valor de classe da paleta.
  classCounts?: ReadonlyMap<number, number>;

  // Aridez: os `code` dos municípios com área em cada classe (valor da
  // paleta); é o que a pílula da legenda destaca no mapa. Sem ela, a aridez
  // não destaca.
  classMembers?: ReadonlyMap<number, readonly string[]>;
  onEngine?: (engine: PanelMapEngine | null) => void;

  // Os geodados prontos (e `null` ao desmontar): o card os usa na legenda e no
  // mini-mapa do cartaz de download.
  onGeodata?: (geodata: ReadyGeodata | null) => void;

  // O usuário trocou o basemap (o card ajusta o crédito da imagem baixada).
  onBasemapChange?: (kind: BasemapKind) => void;

  // Basemap controlado por fora (sem ele, o mapa guarda o seu e começa no
  // Padrão). O card e a tela cheia leem o mesmo valor: abrir a tela cheia
  // mantém o basemap do card, e a troca feita nela volta para o card.
  basemap?: BasemapKind;

  // Gestos cooperativos (Ctrl/⌘ + roda, dois dedos): o mapa no card não
  // sequestra a rolagem da página. A tela cheia deixa desligado.
  cooperative?: boolean;

  // "flat" é o mapa chapado do Figma (Novos painéis): sem ladrilhos, vizinhos
  // cinza, contorno branco, siglas, sem controles no card. Padrão: "basemap".
  variant?: "basemap" | "flat";

  // Só no chapado, que por padrão segue o Figma (legenda sem contagem, card
  // sem botões de zoom). O IDHM pede os dois de volta, como nos mapas com
  // basemap (feedback dos painéis, 12/2026). Padrão: false.
  flatLegendCounts?: boolean;
  flatCardZoom?: boolean;

  // Feições de estado no indicador `valores` (os `values` por sigla): o mapa
  // pinta os estados recortados pela `area`. Padrão: o nível do indicador
  // (municípios; estados só no IDH).
  featureLevel?: "estado";

  // Siglas dos estados sobre o mapa. Padrão: só no chapado.
  stateLabels?: boolean;

  // Sigla clara (branca, contorno escuro) sobre estado de cor escura, pela
  // classe do `values` da sigla. Padrão: todas escuras, como sempre.
  lightStateLabelsOnDark?: boolean;

  // Círculos por `code` da feição (sigla ou IBGE): tamanho pelo `value`, o
  // `label` dentro. Sem eles, nenhum círculo.
  bubbles?: PanelMapBubbles;

  // Legenda do painel no lugar das pílulas de classe (ex.: a do tamanho dos
  // círculos). Padrão: as pílulas das classes do indicador.
  legend?: ReactNode;

  // Tooltip desenhado pelo painel para a feição sob o ponteiro; `null` volta
  // ao tooltip padrão. Sem a prop, sempre o padrão.
  renderTooltip?: (target: PanelMapTooltipTarget) => ReactNode | null;

  // Classes do quadro do mapa (a legenda fica abaixo dele): é dele a altura,
  // então defina uma, ex.: `h-[480px]`. Sem ela, `min-h-80`.
  className?: string;
  createEngine?: typeof createPanelMapEngine;
};

// WARNING: o CSS do MapLibre põe `.maplibregl-cooperative-gesture-screen` (o
// aviso "Use Ctrl + roda do mouse") com z-index 99999. `isolate` cria um
// contexto de empilhamento no quadro, então esse aviso e as siglas ficam
// dentro do card e não passam por cima do cabeçalho fixo do site.
const FRAME = "relative isolate w-full overflow-hidden";
const DEFAULT_FRAME_HEIGHT = "min-h-80";

const frameClass = (className: string | undefined) =>
  `${FRAME} ${className ?? DEFAULT_FRAME_HEIGHT}`;

const PanelMapNotice = ({
  className,
  busy = false,
  children,
}: {
  className?: string;
  busy?: boolean;
  children: ReactNode;
}) => (
  <div
    aria-busy={busy}
    className={`${frameClass(className)} flex items-center justify-center bg-grey-100 p-6 text-center text-sm text-grey-800`}
  >
    <p>{children}</p>
  </div>
);

// Só com a área de interesse, o hover das feições municipais nomeia estados.
function useHoverLevel(
  engine: PanelMapEngine | null,
  level: FeatureLevel,
  recorte: MapRecorte,
) {
  const hoverLevel = hoverLevelFor(level, recorte);

  useEffect(() => engine?.setHoverLevel(hoverLevel), [engine, hoverLevel]);
}

// Camadas e recorte pelo zoom: o zoom emite pelo `onRecorteChange` das props.
function usePanelMapRecorte(
  props: PanelMapProps,
  geodata: ReadyGeodata,
  engine: PanelMapEngine | null,
  level: FeatureLevel,
) {
  const aridez = aridezModeFor(props.indicator, props.aridez);

  // Hover e seleção de estado só na parte dele dentro da área de interesse; a
  // parte de fora do estado escolhido fica sob o véu.
  const areaStates = useAreaStates(props.area, geodata.states);
  const layers = { ...props, engine, geodata, areaStates, aridez, level };
  usePanelMapLayers(layers);

  const [color, setColor] = useState<string | null>(null);
  const missingRaster = usePanelMapAridez(
    engine,
    geodata.manifest,
    aridez,
    props.ano,
    props.area,
    color,
  );

  // IMPORTANT: o zoom resolve a partir do recorte que o mapa desenha. Com
  // feições de estado, um município da barra prenderia o nível em município
  // (sem município no centro, nada muda) e afastar o tiraria sem aviso.
  const recorte = recorteForLevel(props.recorte, level);

  useMapRecorte({ ...layers, recorte });
  useHoverLevel(engine, level, props.recorte);

  return { onRasterColor: setColor, missingRaster };
}

// Cor de cada estado pela classe do seu número, só quando o painel pede a
// sigla clara. PERF: memorizada, porque as siglas são refeitas quando muda.
function useStateFillColor({
  lightStateLabelsOnDark,
  values,
  classes,
}: PanelMapProps) {
  return useMemo(
    () =>
      lightStateLabelsOnDark && values && classes
        ? (uf: string) =>
            classForValue([...classes], values.get(uf) ?? null)?.color ?? null
        : undefined,
    [lightStateLabelsOnDark, values, classes],
  );
}

// Motor, controles, camadas e tooltip, já com os geodados em mãos.
function usePanelMapStage(
  props: PanelMapProps,
  geodata: ReadyGeodata,
  level: FeatureLevel,
) {
  const cooperative = props.cooperative ?? false;
  const flat = props.variant === "flat";
  const { containerRef, engine, failed } = usePanelMapEngine({
    municipal: level === "municipio",
    cooperative,
    basemap: props.basemap,
    flat,

    // WHY controles só fora do card chapado: o card fica limpo, a tela cheia tem zoom.
    controls: !(flat && cooperative && !props.flatCardZoom),
    createEngine: props.createEngine,
    onEngine: props.onEngine,
  });
  usePanelMapStateLabels(
    engine,
    props.stateLabels ?? flat,
    props.area,
    useStateFillColor(props),
  );
  const controls = usePanelMapControls(
    engine,
    props.onBasemapChange,
    props.basemap,
  );
  const { features, states } = geodata;
  usePanelMapBubbles(engine, props.bubbles, props.area, features);
  const tooltip = usePanelMapTooltip({ ...props, engine, features, states });

  const raster = usePanelMapRecorte(props, geodata, engine, level);

  return { containerRef, engine, controls, tooltip, failed, ...raster };
}

// WARNING: `onGeodata` precisa ter identidade estável (um `setState`); uma
// função nova a cada render refaria o efeito sem fim.
function useReportGeodata(
  geodata: ReadyGeodata,
  onGeodata: PanelMapProps["onGeodata"],
) {
  useEffect(() => {
    onGeodata?.(geodata);

    return () => onGeodata?.(null);
  }, [geodata, onGeodata]);
}

// O tooltip do painel quando ele desenha um para a feição; senão, o padrão.
const PanelMapStageTooltip = ({
  tooltip,
  renderTooltip,
}: {
  tooltip: PanelMapTooltipState | null;
  renderTooltip: PanelMapProps["renderTooltip"];
}) => {
  const target = renderTooltip ? tooltipTarget(tooltip) : null;
  const custom = target ? renderTooltip?.(target) : null;

  return custom ?? <PanelMapTooltip tooltip={tooltip} />;
};

// A área dos estados pintados quando o painel pede feições de estado.
const stateAreaOf = (props: PanelMapProps) =>
  props.featureLevel === "estado" ? props.area : undefined;

const PanelMapStage = ({
  geodata: loaded,
  ...props
}: PanelMapProps & { geodata: ReadyGeodata }) => {
  const level = featureLevelFor(props.indicator, props.featureLevel);
  const geodata = usePanelValuesGeodata(loaded, {
    ...props,
    stateArea: stateAreaOf(props),
  });

  useReportGeodata(geodata, props.onGeodata);
  const stage = usePanelMapStage(props, geodata, level);
  const { containerRef, engine, controls, tooltip } = stage;

  if (stage.failed) {
    return (
      <PanelMapNotice className={props.className}>
        {ENGINE_UNAVAILABLE}
      </PanelMapNotice>
    );
  }

  // INTENTIONAL: a legenda é irmã do quadro, não filha: o quadro tem altura
  // fixa e `overflow-hidden`, e dentro dele a legenda seria cortada.
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        role="region"
        aria-label={props.label}
        className={frameClass(props.className)}
      >
        {/* IMPORTANT: o maplibre-gl.css força `.maplibregl-map { position: relative }`
            e anula o `absolute inset-0` da classe. Com `relative`, o `h-full` só
            vale num quadro de altura definida: no de só `min-height` (o
            PROTO_MAP_FILL_CLASS fora da grade, como no layout "sem dados") o
            contêiner ficava com altura 0 e o mapa sumia. O `position` inline
            vence o CSS da lib e o `inset-0` volta a preencher qualquer quadro. */}
        <div
          ref={containerRef}
          className="absolute inset-0 h-full w-full"
          style={{ position: "absolute" }}
        />
        {/* WHY sem o switch no chapado: não há ladrilhos para trocar. */}
        {props.variant !== "flat" && (
          <BasemapSwitch
            value={controls.basemap}
            onChange={controls.setBasemap}
          />
        )}
        {stage.missingRaster && (
          <p
            role="status"
            className="pointer-events-none absolute inset-x-4 bottom-8 rounded-md bg-white p-2 text-center text-sm shadow"
          >
            Mapa de aridez indisponível para {props.ano}. Selecione outro ano.
          </p>
        )}
        <PanelMapNoDataBadge />
        <PanelMapStageTooltip
          tooltip={tooltip}
          renderTooltip={props.renderTooltip}
        />
      </div>
      {props.legend ?? (
        <PanelMapLegend
          styles={geodata.styles}
          features={geodata.features}
          indicator={props.indicator}
          area={props.area}
          ano={props.ano}
          onRasterColor={stage.onRasterColor}
          classCounts={props.classCounts}
          classMembers={props.classMembers}
          engine={engine}
          showCounts={
            props.variant !== "flat" || props.flatLegendCounts === true
          }
          emptyClassesInColor={props.emptyClassesInColor}
        />
      )}
    </div>
  );
};

/**
 * Mapa MapLibre compartilhado dos painéis (PIB, Demografia, IDH, aridez,
 * analfabetismo): carrega os geodados, pinta o indicador com as classes do
 * `.qgz` e transforma o zoom do usuário no recorte territorial do painel. Na
 * aridez, o raster da década é a camada principal e as feições são só
 * contornos, com os números do painel (`values`, `classCounts`,
 * `tooltipDetails`). No `valores`, a malha municipal é pintada com os
 * `values` e as `classes` do painel, sem arquivo próprio no GEODATA_DIR. Sem
 * geodados no ambiente, mostra um aviso no lugar do mapa e o card continua de pé.
 *
 * @example <PanelMap indicator="aridez" ano={2021} area="semiarido" recorte={recorte} deepest="municipio" onRecorteChange={apply} values={asdPorMunicipio} classCounts={municipiosPorClasse} tooltipDetails={linhasPorClasse} formatValue={formatPercent} valueLabel="Percentual de área suscetível à desertificação" label="Mapa do índice de aridez" />
 * @example <PanelMap indicator="valores" ano={2022} area="nordeste" recorte={recorte} deepest="municipio" onRecorteChange={apply} values={taxaPorMunicipio} stateValues={taxaPorEstado} classes={classesDaMedia} formatValue={formatPercent} valueLabel="Taxa de analfabetismo" label="Mapa da taxa de analfabetismo" />
 * @example <PanelMap indicator="pib" ano={2023} area="nordeste" recorte={recorte} deepest="municipio" onRecorteChange={apply} formatValue={formatPibReais} valueLabel="PIB" label="Mapa do PIB por município" />
 */
export const PanelMap = (props: PanelMapProps) => {
  const geodata = useGeodata(
    props.indicator,
    undefined,
    featureFileFor(props.indicator, stateAreaOf(props)),
  );

  if (geodata.status === "error") {
    return (
      <PanelMapNotice className={props.className}>
        {GEODATA_UNAVAILABLE}
      </PanelMapNotice>
    );
  }
  if (geodata.status === "loading") {
    return (
      <PanelMapNotice busy className={props.className}>
        Carregando mapa…
      </PanelMapNotice>
    );
  }

  return <PanelMapStage {...props} geodata={geodata} />;
};
