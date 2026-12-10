"use client";

import { type PointerEvent, type ReactNode, type Ref, useState } from "react";
import { InovaProjetosTooltip } from "@/components/InovaCulturaDashboard/InovaProjetosTooltip";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { formatNumber } from "@/features/panels/format";
import {
  classeInova,
  INOVA_FILL_ESCURO,
  type InovaMapClass,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import type {
  UfMapGeometry,
  UfShape,
} from "@/features/panels/inovaCultura/ufMapGeometry";

export type InovaUfMapModo = "classes" | "bolhas";

export type InovaUfMapProps = {
  geometry: UfMapGeometry;
  modo: InovaUfMapModo;
  valores: ReadonlyMap<string, number>;
  classes: readonly InovaMapClass[];
  destaque: string | null;
  rotuloValor: string;
  label: string;

  // Só o mapa de selecionados passa: com projetos na UF, a dica vira o
  // "Detalhes do projeto" em vez do número.
  projetos?: ReadonlyMap<string, InovaProjeto[]>;
  svgRef?: Ref<SVGSVGElement>;
  className?: string;
};

// WHY estes estados: o mapa do Figma põe o nome do estado menor quando a UF
// é pequena demais para caber o valor no tamanho normal.
const SMALL_LABEL_UFS: ReadonlySet<string> = new Set([
  "RN",
  "PB",
  "AL",
  "SE",
  "ES",
]);

const BUBBLE_COLOR = "#993F35";
const BUBBLE_MIN_RADIUS = 7;
const BUBBLE_RANGE = 22;

/**
 * Raio da bolha de uma UF. A área cresce com a raiz do valor, então dobrar
 * os inscritos não dobra o raio; o mínimo mantém a bolha de 1 visível.
 *
 * @example bolhaRaio(50, 50) // 29
 */
export const bolhaRaio = (valor: number, max: number): number => {
  if (max <= 0) return BUBBLE_MIN_RADIUS;

  return BUBBLE_MIN_RADIUS + Math.sqrt(valor / max) * BUBBLE_RANGE;
};

const maiorValor = (valores: ReadonlyMap<string, number>): number =>
  Math.max(0, ...valores.values());

const valorDe = (valores: ReadonlyMap<string, number>, uf: string): number =>
  valores.get(uf) ?? 0;

// SVG pinta na ordem do documento: a UF destacada vai por último para o
// contorno grosso dela não ficar por baixo das vizinhas.
const comDestaqueNoFim = (
  ufs: readonly UfShape[],
  destaque: string | null,
): UfShape[] =>
  destaque === null
    ? [...ufs]
    : [
        ...ufs.filter((shape) => shape.uf !== destaque),
        ...ufs.filter((shape) => shape.uf === destaque),
      ];

const opacidadeDe = (uf: string, destaque: string | null): number =>
  destaque === null || destaque === uf ? 1 : 0.35;

type Contorno = {
  stroke: string;
  strokeWidth: number;
  strokeOpacity?: number;
};

// IMPORTANT: o destaque engrossa o contorno da UF escolhida; sem isso ela some
// no meio das outras esmaecidas.
const contornoDe = (modo: InovaUfMapModo, destacada: boolean): Contorno => {
  if (destacada) return { stroke: "#512522", strokeWidth: 2.5 };
  if (modo === "classes")
    return { stroke: "#512522", strokeWidth: 1.2, strokeOpacity: 0.55 };

  return { stroke: "#BEBBBD", strokeWidth: 1 };
};

// UF sob o ponteiro: a caixa escura (`ProtoTooltip`, como nos outros
// painéis) mostra o nome do estado e o valor, na cor da UF.
type UfHover = { uf: string; at: TooltipAt };
type UfHoverHandler = (hover: UfHover | null) => void;

const pointerAt = (event: PointerEvent): TooltipAt => ({
  x: event.clientX,
  y: event.clientY,
});

type UfMarkProps = {
  shape: UfShape;
  modo: InovaUfMapModo;
  valor: number;
  max: number;
  classes: readonly InovaMapClass[];
  destaque: string | null;
  onHover: UfHoverHandler;
};

const UfPath = ({
  shape,
  fill,
  contorno,
  opacity,
  onHover,
}: {
  shape: UfShape;
  fill: string;
  contorno: Contorno;
  opacity: number;
  onHover: UfHoverHandler;
}) => (
  <path
    d={shape.d}
    fill={fill}
    stroke={contorno.stroke}
    strokeWidth={contorno.strokeWidth}
    strokeOpacity={contorno.strokeOpacity}
    opacity={opacity}
    data-uf={shape.uf}
    onPointerMove={(event) => onHover({ uf: shape.uf, at: pointerAt(event) })}
    onPointerLeave={() => onHover(null)}
  />
);

const ClasseLabel = ({
  shape,
  texto,
  cor,
}: {
  shape: UfShape;
  texto: string;
  cor: string;
}) => (
  <text
    x={shape.labelX}
    y={shape.labelY}
    textAnchor="middle"
    dominantBaseline="middle"
    fontSize={SMALL_LABEL_UFS.has(shape.uf) ? 12 : 15}
    fontWeight={700}
    fill={INOVA_FILL_ESCURO.has(cor) ? "#FFFFFF" : "#1B1A1C"}
    pointerEvents="none"
  >
    {texto}
  </text>
);

const BolhaMark = ({
  shape,
  valor,
  max,
}: {
  shape: UfShape;
  valor: number;
  max: number;
}) => {
  if (valor <= 0) return null;

  return (
    <g pointerEvents="none">
      <circle
        cx={shape.labelX}
        cy={shape.labelY}
        r={bolhaRaio(valor, max)}
        fill={BUBBLE_COLOR}
        fillOpacity={0.88}
        stroke="#FFFFFF"
        strokeWidth={1.5}
      />
      <text
        x={shape.labelX}
        y={shape.labelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={13}
        fontWeight={700}
        fill="#FFFFFF"
      >
        {valor}
      </text>
    </g>
  );
};

const UfMark = ({
  shape,
  modo,
  valor,
  max,
  classes,
  destaque,
  onHover,
}: UfMarkProps) => {
  const destacada = destaque === shape.uf;
  const contorno = contornoDe(modo, destacada);
  const opacity = opacidadeDe(shape.uf, destaque);
  const porClasse = modo === "classes";
  const cor = porClasse ? corDaUf(modo, classes, valor) : "#FAFAFA";

  const marcas: ReactNode = porClasse ? (
    <ClasseLabel shape={shape} texto={`${shape.uf} ${valor}`} cor={cor} />
  ) : (
    <BolhaMark shape={shape} valor={valor} max={max} />
  );

  return (
    <g>
      <UfPath
        shape={shape}
        fill={cor}
        contorno={contorno}
        opacity={opacity}
        onHover={onHover}
      />
      <g opacity={opacity}>{marcas}</g>
    </g>
  );
};

// Cor da UF no mapa: a da classe, ou o vinho da bolha no modo bolhas.
const corDaUf = (
  modo: InovaUfMapModo,
  classes: readonly InovaMapClass[],
  valor: number,
): string =>
  modo === "classes" ? classeInova(classes, valor).color : BUBBLE_COLOR;

const UfTooltip = ({
  hover,
  geometry,
  valor,
  cor,
  rotuloValor,
  projetos,
}: {
  hover: UfHover;
  geometry: UfMapGeometry;
  valor: number;
  cor: string;
  rotuloValor: string;
  projetos?: ReadonlyMap<string, InovaProjeto[]>;
}) => {
  const shape = geometry.ufs.find((item) => item.uf === hover.uf);
  if (!shape) return null;

  const projetosDaUf = projetos?.get(hover.uf) ?? [];
  if (projetosDaUf.length > 0)
    return (
      <InovaProjetosTooltip
        at={hover.at}
        estado={shape.nome}
        projetos={projetosDaUf}
      />
    );

  return (
    <ProtoTooltip
      at={hover.at}
      title={shape.nome}
      rows={[{ color: cor, label: rotuloValor, value: formatNumber(valor) }]}
    />
  );
};

type UfMarksProps = Pick<
  InovaUfMapProps,
  "geometry" | "modo" | "valores" | "classes" | "destaque"
> & { onHover: UfHoverHandler };

const UfMarks = ({
  geometry,
  modo,
  valores,
  classes,
  destaque,
  onHover,
}: UfMarksProps) => {
  const max = maiorValor(valores);

  return (
    <>
      {comDestaqueNoFim(geometry.ufs, destaque).map((shape) => (
        <UfMark
          key={shape.uf}
          shape={shape}
          modo={modo}
          valor={valorDe(valores, shape.uf)}
          max={max}
          classes={classes}
          destaque={destaque}
          onHover={onHover}
        />
      ))}
    </>
  );
};

// O `<svg>` do mapa: fundo, moldura e as UFs. O hover fica com o pai, que
// também desenha a caixa do ponteiro.
type UfMapSvgProps = UfMarksProps & {
  label: string;
  svgRef?: Ref<SVGSVGElement>;
  className?: string;
};

const UfMapSvg = ({ label, svgRef, className, ...marks }: UfMapSvgProps) => (
  <svg
    ref={svgRef}
    viewBox={`0 0 ${marks.geometry.width} ${marks.geometry.height}`}
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label={label}
    className={`block h-full w-full ${className ?? ""}`}
  >
    <rect
      width={marks.geometry.width}
      height={marks.geometry.height}
      fill="#CFD3D4"
    />
    <path
      d={marks.geometry.backdrop}
      fill="#F2F2F2"
      stroke="#C8C6C4"
      strokeWidth={1}
    />
    <UfMarks {...marks} />
  </svg>
);

/**
 * Mapa dos estados da Sudene do Inova Cultura: pinta cada UF pela faixa do
 * valor (modo "classes") ou desenha uma bolha proporcional (modo "bolhas").
 * UF sem valor conta como zero; `destaque` esmaece as outras. Passar o
 * ponteiro sobre uma UF abre a caixa com o nome e o valor, ou com os
 * projetos selecionados dela quando `projetos` vem.
 *
 * @example <InovaUfMap geometry={geo} modo="bolhas" valores={new Map([["BA", 56]])} classes={[]} destaque={null} rotuloValor="Projetos inscritos" label="Mapa: inscritos por estado" />
 */
export const InovaUfMap = ({
  geometry,
  modo,
  valores,
  classes,
  destaque,
  rotuloValor,
  label,
  projetos,
  svgRef,
  className,
}: InovaUfMapProps) => {
  const [hover, setHover] = useState<UfHover | null>(null);

  return (
    <>
      <UfMapSvg
        geometry={geometry}
        modo={modo}
        valores={valores}
        classes={classes}
        destaque={destaque}
        label={label}
        svgRef={svgRef}
        className={className}
        onHover={setHover}
      />
      {hover ? (
        <UfTooltip
          hover={hover}
          geometry={geometry}
          valor={valorDe(valores, hover.uf)}
          cor={corDaUf(modo, classes, valorDe(valores, hover.uf))}
          rotuloValor={rotuloValor}
          projetos={projetos}
        />
      ) : null}
    </>
  );
};
