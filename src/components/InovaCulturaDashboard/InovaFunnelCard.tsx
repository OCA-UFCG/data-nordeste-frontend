"use client";

import { type Ref, useState } from "react";
import { InovaDetalheDialog } from "@/components/InovaCulturaDashboard/InovaDetalheDialog";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";
import { FOCUS_RING } from "@/components/ProtoPanel/protoStyles";
import { formatNumber, formatPercent } from "@/features/panels/format";
import {
  buildInovaFunnel,
  type InovaFunnelGeometry,
} from "@/features/panels/inovaCultura/inovaFunnel";
import {
  type InovaDetalheItem,
  type InovaEtapa,
  rotuloEtapa,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";

export type InovaFunnelCardProps = {
  titulo: string;
  subtitulo: string;
  info: string;
  etapas: readonly InovaEtapa[];
  detalheBotao: string;
  detalheTitulo: string;
  detalheSubtitulo: string;
  detalhe: readonly InovaDetalheItem[];
  state: ProtoCardState;
  onRetry: () => void;
};

// WHY 60%: o centro do funil do protótipo; as barras são centradas nele e o
// rótulo interno segue a mesma linha.
const CENTRO_PCT = 60;

// Cores do funil do Figma: faixa de fundo, ligação entre etapas e barra.
const FAIXA = "#F5E7DF";
const LIGACAO = "#D08267";
const BARRA = "#993F35";

// "100% dos inscritos" (Figma), mas "28,46%" com duas casas.
const pctTexto = (pct: number): string =>
  `${formatPercent(pct, Number.isInteger(pct) ? 0 : 2)} dos inscritos`;

const juntaPt = (partes: readonly string[]): string => {
  if (partes.length <= 1) return partes.join("");
  const ultima = partes[partes.length - 1];

  return `${partes.slice(0, -1).join(", ")} e ${ultima}`;
};

/**
 * Texto alternativo do funil, lido por leitor de tela: a mesma informação das
 * barras, em frase.
 *
 * @example funilDescricao([{ key: "inscritos", valor: 2, pctInscritos: null }]) // "Funil: 2 inscritos"
 */
export const funilDescricao = (etapas: readonly InovaEtapa[]): string =>
  `Funil: ${juntaPt(etapas.map((e) => `${formatNumber(e.valor)} ${rotuloEtapa(e.key, e.valor)}`))}`;

// Largura da barra no celular: nunca menor que 10 px, para uma etapa pequena
// continuar visível.
const larguraRelativa = (valor: number, base: number): string => {
  const pct = base > 0 ? (valor / base) * 100 : 0;

  return `max(10px, ${pct}%)`;
};

const FunilSvg = ({
  geometry,
  svgRef,
}: {
  geometry: InovaFunnelGeometry;
  svgRef: Ref<SVGSVGElement>;
}) => (
  <svg
    ref={svgRef}
    viewBox={`0 0 ${geometry.width} ${geometry.height}`}
    preserveAspectRatio="none"
    aria-hidden="true"
    className="absolute inset-0 h-full w-full"
  >
    {geometry.steps.map((step) => (
      <rect
        key={`faixa-${step.key}`}
        x={step.band.x}
        y={step.band.y}
        width={step.band.width}
        height={step.band.height}
        fill={FAIXA}
      />
    ))}
    {geometry.links.map((d, index) => (
      <path key={`ligacao-${index}`} d={d} fill={LIGACAO} />
    ))}
    {geometry.steps.map((step) => (
      <rect
        key={`barra-${step.key}`}
        x={step.bar.x}
        y={step.bar.y}
        width={step.bar.width}
        height={step.bar.height}
        fill={BARRA}
      />
    ))}
  </svg>
);

// Texto dentro da barra (etapas 0 e 1): o número em negrito e o nome embaixo.
const RotuloDentro = ({ etapa, top }: { etapa: InovaEtapa; top: number }) => (
  <div
    className="absolute -translate-x-1/2 -translate-y-1/2 text-center text-white"
    style={{ left: `${CENTRO_PCT}%`, top: `${top}%` }}
  >
    <b className="block text-[18px] leading-6 whitespace-nowrap">
      {formatNumber(etapa.valor)}
    </b>
    <span className="text-sm">{rotuloEtapa(etapa.key, etapa.valor)}</span>
  </div>
);

// Texto fora da barra à direita (última etapa): "11 selecionados".
const RotuloFora = ({
  etapa,
  top,
  right,
}: {
  etapa: InovaEtapa;
  top: number;
  right: number;
}) => (
  <p
    className="absolute -translate-y-1/2 text-sm whitespace-nowrap text-[#1B1A1C]"
    style={{ left: `calc(${right}% + 8px)`, top: `${top}%` }}
  >
    <b>{formatNumber(etapa.valor)}</b> {rotuloEtapa(etapa.key, etapa.valor)}
  </p>
);

const rotulosDoFunil = (
  etapas: readonly InovaEtapa[],
  geometry: InovaFunnelGeometry,
) =>
  etapas.map((etapa, index) => {
    const step = geometry.steps[index];
    const ultima = index === etapas.length - 1;

    return (
      <span key={etapa.key}>
        {etapa.pctInscritos !== null && index > 0 ? (
          <span
            className="absolute left-3 -translate-y-1/2 text-sm font-semibold whitespace-nowrap text-[#512522]"
            style={{ top: `${step.labelTopPct}%` }}
          >
            {pctTexto(etapa.pctInscritos)}
          </span>
        ) : null}
        {index < 2 ? (
          <RotuloDentro etapa={etapa} top={step.labelTopPct} />
        ) : null}
        {ultima && index >= 2 ? (
          <RotuloFora
            etapa={etapa}
            top={step.labelTopPct}
            right={step.barRightPct}
          />
        ) : null}
      </span>
    );
  });

// Desktop: o funil desenhado e os rótulos em HTML sobre ele, para o texto não
// esticar com o SVG (que usa preserveAspectRatio="none").
const FunilDesktop = ({
  etapas,
  svgRef,
}: {
  etapas: readonly InovaEtapa[];
  svgRef: Ref<SVGSVGElement>;
}) => {
  const geometry = buildInovaFunnel(etapas);

  return (
    <div
      role="img"
      aria-label={funilDescricao(etapas)}
      className="relative h-[384px] w-full max-[700px]:hidden"
    >
      <FunilSvg geometry={geometry} svgRef={svgRef} />
      {rotulosDoFunil(etapas, geometry)}
    </div>
  );
};

// Celular: a lista de barras horizontais, no lugar do funil.
const FunilMobile = ({ etapas }: { etapas: readonly InovaEtapa[] }) => {
  const base = etapas[0]?.valor ?? 0;

  return (
    <ol className="hidden flex-col gap-4 max-[700px]:flex">
      {etapas.map((etapa) => (
        <li key={etapa.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <b className="text-[#1B1A1C]">
              {formatNumber(etapa.valor)} {rotuloEtapa(etapa.key, etapa.valor)}
            </b>
            {etapa.pctInscritos !== null ? (
              <span className="text-[#512522]">
                {pctTexto(etapa.pctInscritos)}
              </span>
            ) : null}
          </div>
          <div className="h-9 rounded-[4px] bg-[#F5E7DF]">
            <div
              className="mx-auto h-full rounded-[4px] bg-[#993F35]"
              style={{ width: larguraRelativa(etapa.valor, base) }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
};

const DetalheButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <div className="mb-3 flex justify-end max-[700px]:mb-4">
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={onClick}
      className={`inline-flex min-h-9 items-center gap-2 rounded-[6px] border border-(--proto-accent) bg-white px-3.5 text-[13px] font-semibold text-(--proto-accent-strong) hover:bg-[#FBF5F1] max-[700px]:min-h-11 max-[700px]:w-full max-[700px]:justify-center ${FOCUS_RING}`}
    >
      {label}
      <ProtoIcon name="fullscreen" size={18} />
    </button>
  </div>
);

/**
 * Card do funil de inscritos → habilitados → selecionados do Inova Cultura:
 * o funil no desktop, a lista de barras no celular e o botão que abre o
 * detalhe por categoria ou estado.
 *
 * @example <InovaFunnelCard titulo="Funil de seleção" subtitulo="Nordeste" info="…" etapas={etapas} detalheBotao="Detalhar cada estado" detalheTitulo="Seleção por estado" detalheSubtitulo="Área da Sudene" detalhe={itens} state="ok" onRetry={retry} />
 */
export const InovaFunnelCard = (props: InovaFunnelCardProps) => {
  const { titulo, subtitulo, info, etapas, state, onRetry } = props;
  const chart = useSvgChart();
  const [detalheAberto, setDetalheAberto] = useState(false);

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={titulo}
      subtitle={subtitulo}
      kind="rank"
      overlay={
        <InovaDetalheDialog
          open={detalheAberto}
          onOpenChange={setDetalheAberto}
          titulo={props.detalheTitulo}
          subtitulo={props.detalheSubtitulo}
          itens={props.detalhe}
        />
      }
      actions={
        <>
          <ProtoCardInfo title={titulo} text={info} />
          <ProtoCardMenu title={titulo} chart={chart} />
        </>
      }
    >
      <DetalheButton
        label={props.detalheBotao}
        onClick={() => setDetalheAberto(true)}
      />
      <FunilDesktop etapas={etapas} svgRef={chart.ref} />
      <FunilMobile etapas={etapas} />
    </ProtoCard>
  );
};
