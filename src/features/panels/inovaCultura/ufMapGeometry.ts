import type { Feature, FeatureCollection } from "geojson";
import {
  type Bbox,
  bboxOf,
  makeProjector,
  type Project,
  ringPath,
  ringsOf,
} from "@/features/panels/mapPosterInset";
import { stateLabelsFor } from "@/features/panelMap/stateLabels";

export type UfShape = {
  uf: string;
  nome: string;
  d: string;
  labelX: number;
  labelY: number;
};

export type UfMapGeometry = {
  width: number;
  height: number;
  ufs: UfShape[];
  backdrop: string;
};

// WHY 600x720 e não o tamanho do card: o SVG é reescalado pelo CSS, então a
// geometria só precisa de proporção correta; o tamanho fixo mantém o JSON
// pequeno (meta < 150 KB).
export const UF_MAP_BOX = { width: 600, height: 720 } as const;

const MAP_PADDING = 12;

// WHY 1.5 px e não o MIN_STEP de ringPath (0.6): com o limite do mapa de
// posters o JSON fica em ~196 KB; a 1.5 px o contorno some pouco e a meta de
// 150 KB é atingida sem trocar a caixa.
const SIMPLIFY_STEP = 1.5;

const featurePath = (feature: Feature, project: Project): string =>
  ringsOf(feature)
    .map((ring) => ringPath(ring, project, SIMPLIFY_STEP))
    .join("");

const propertyText = (feature: Feature, key: string): string => {
  const value = feature.properties?.[key];

  if (typeof value !== "string")
    throw new Error(
      `Sudene feature property "${key}" is ${JSON.stringify(value)}; expected a string such as "AL".`,
    );

  return value;
};

const featureBbox = (feature: Feature): Bbox | null =>
  bboxOf({ type: "FeatureCollection", features: [feature] });

const centreOf = (bbox: Bbox, project: Project): [number, number] =>
  project((bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2);

const round1 = (value: number): number => Number(value.toFixed(1));

const labelPointFor = (
  uf: string,
  bbox: Bbox,
  project: Project,
): [number, number] => {
  const label = stateLabelsFor("sudene").find((item) => item.uf === uf);

  const [x, y] = label
    ? project(label.lng, label.lat)
    : centreOf(bbox, project);

  return [round1(x), round1(y)];
};

const toUfShape = (feature: Feature, project: Project): UfShape => {
  const uf = propertyText(feature, "code");
  const bbox = featureBbox(feature);
  const [labelX, labelY] = bbox ? labelPointFor(uf, bbox, project) : [0, 0];

  return {
    uf,
    nome: propertyText(feature, "name"),
    d: featurePath(feature, project),
    labelX,
    labelY,
  };
};

const overlapsFrame = (bbox: Bbox, frame: Bbox): boolean =>
  bbox[0] <= frame[2] &&
  bbox[2] >= frame[0] &&
  bbox[1] <= frame[3] &&
  bbox[3] >= frame[1];

// As duas malhas vêm de arquivos com precisões diferentes; 0,05° separa a UF
// inteira (diferença de centésimos) do recorte de MG e ES (graus).
const BBOX_TOLERANCE_DEG = 0.05;

const sameBbox = (a: Bbox, b: Bbox): boolean =>
  a.every((value, index) => Math.abs(value - b[index]) < BBOX_TOLERANCE_DEG);

// PERF: o fundo é a malha das 27 UFs (`estados.geojson`). As UFs inteiras
// dentro da Sudene ficariam escondidas sob o próprio desenho, então saem do
// fundo; MG e ES ficam, porque a parte fora da Sudene só aparece por ele.
const coveredBySudene = (feature: Feature, sudene: FeatureCollection) => {
  const bbox = featureBbox(feature);
  const twin = sudene.features.find(
    (item) => item.properties?.code === feature.properties?.code,
  );
  const twinBbox = twin ? featureBbox(twin) : null;

  return bbox !== null && twinBbox !== null && sameBbox(bbox, twinBbox);
};

const backdropPath = (
  vizinhos: FeatureCollection | null,
  sudene: FeatureCollection,
  frame: Bbox,
  project: Project,
): string => {
  if (!vizinhos) return "";

  return vizinhos.features
    .filter((feature) => {
      const bbox = featureBbox(feature);
      if (bbox === null || !overlapsFrame(bbox, frame)) return false;

      return !coveredBySudene(feature, sudene);
    })
    .map((feature) => featurePath(feature, project))
    .join("");
};

/**
 * Geometria SVG do mapa da Sudene para o painel de Inova Cultura: um caminho
 * por UF (com a posição do rótulo) e um fundo com as UFs (`estados.geojson`)
 * que caem na moldura, menos as que a Sudene cobre por inteiro. Lança se não houver nenhuma UF, porque um mapa vazio
 * esconderia o erro.
 *
 * @example buildUfMapGeometry(sudeneCollection, vizinhosCollection).ufs[0].uf // "AL"
 */
export const buildUfMapGeometry = (
  sudene: FeatureCollection,
  vizinhos: FeatureCollection | null,
  box: { width: number; height: number } = UF_MAP_BOX,
): UfMapGeometry => {
  if (sudene.features.length === 0)
    throw new Error(
      `Sudene geodata has ${sudene.features.length} features; expected a FeatureCollection with at least one state.`,
    );
  const frame = bboxOf(sudene);

  if (!frame)
    throw new Error(
      "Sudene geodata has no coordinates; expected Polygon or MultiPolygon features.",
    );
  const project = makeProjector(frame, { x: 0, y: 0, ...box }, MAP_PADDING);

  return {
    width: box.width,
    height: box.height,
    ufs: sudene.features.map((feature) => toUfShape(feature, project)),
    backdrop: backdropPath(vizinhos, sudene, frame, project),
  };
};
