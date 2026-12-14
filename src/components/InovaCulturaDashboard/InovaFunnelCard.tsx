"use client";

import { useState } from "react";
import { InovaDetalheDialog } from "@/components/InovaCulturaDashboard/InovaDetalheDialog";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  type ProtoCardImage,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoIcon } from "@/components/ProtoPanel/ProtoIcon";
import {
  ProtoTooltipBox,
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { FOCUS_RING } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import { svgMarkupSource } from "@/lib/chartImage";
import { formatNumber } from "@/features/panels/format";
import {
  buildInovaFunnel,
  INOVA_FUNNEL_BOX,
  INOVA_FUNNEL_COLORS,
  type InovaFunnelGeometry,
  pctInscritosTexto,
  rotuloCabeNaBarra,
} from "@/features/panels/inovaCultura/inovaFunnel";
import { buildInovaFunnelImage } from "@/features/panels/inovaCultura/inovaFunnelImage";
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

const FunilSvg = ({ geometry }: { geometry: InovaFunnelGeometry }) => (
  <svg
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
        fill={INOVA_FUNNEL_COLORS.faixa}
      />
    ))}
    {geometry.links.map((d, index) => (
      <path key={`ligacao-${index}`} d={d} fill={INOVA_FUNNEL_COLORS.ligacao} />
    ))}
    {geometry.steps.map((step) => (
      <rect
        key={`barra-${step.key}`}
        x={step.bar.x}
        y={step.bar.y}
        width={step.bar.width}
        height={step.bar.height}
        fill={INOVA_FUNNEL_COLORS.barra}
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

// Os textos de uma etapa: a parcela (a partir da segunda), o rótulo de dentro
// da barra ou o de fora, à direita.
const FunilEtapaRotulos = ({
  etapa,
  index,
  geometry,
  containerPx,
}: {
  etapa: InovaEtapa;
  index: number;
  geometry: InovaFunnelGeometry;
  containerPx: number;
}) => {
  const step = geometry.steps[index];
  const ultima = index === geometry.steps.length - 1;
  const dentro =
    !ultima &&
    rotuloCabeNaBarra(etapa, step.bar.width, geometry.width, containerPx);

  return (
    <span>
      {etapa.pctInscritos !== null && index > 0 ? (
        <span
          className="absolute left-3 -translate-y-1/2 text-sm font-semibold whitespace-nowrap text-[#512522]"
          style={{ top: `${step.labelTopPct}%` }}
        >
          {pctInscritosTexto(etapa.pctInscritos)}
        </span>
      ) : null}
      {dentro ? (
        <RotuloDentro etapa={etapa} top={step.labelTopPct} />
      ) : (
        <RotuloFora
          etapa={etapa}
          top={step.labelTopPct}
          right={step.barRightPct}
        />
      )}
    </span>
  );
};

const nomeEtapa = (etapa: InovaEtapa) =>
  etapa.key.charAt(0).toUpperCase() + etapa.key.slice(1);

// Área de uma barra que mostra a dica "Etapa / Quantidade" no mouse e no foco
// (revisão, itens 8 e 9), em % da caixa, como o SVG esticado.
const FunilBarraDica = ({
  etapa,
  bar,
  geometry,
}: {
  etapa: InovaEtapa;
  bar: InovaFunnelGeometry["steps"][number]["bar"];
  geometry: InovaFunnelGeometry;
}) => {
  const [at, setAt] = useState<TooltipAt | null>(null);
  const quantidade = formatNumber(etapa.valor);

  return (
    <div
      role="img"
      tabIndex={0}
      aria-label={`Etapa: ${nomeEtapa(etapa)}. Quantidade: ${quantidade}.`}
      className={`absolute ${FOCUS_RING}`}
      style={{
        left: `${(bar.x / geometry.width) * 100}%`,
        top: `${(bar.y / geometry.height) * 100}%`,
        width: `${(bar.width / geometry.width) * 100}%`,
        height: `${(bar.height / geometry.height) * 100}%`,
      }}
      onPointerEnter={(event) => setAt({ x: event.clientX, y: event.clientY })}
      onPointerMove={(event) => setAt({ x: event.clientX, y: event.clientY })}
      onPointerLeave={() => setAt(null)}
      onFocus={(event) => setAt(tooltipAtElement(event.currentTarget))}
      onBlur={() => setAt(null)}
    >
      {at ? (
        <ProtoTooltipBox at={at}>
          <span className="block">Etapa: {nomeEtapa(etapa)}</span>
          <span className="block">Quantidade: {quantidade}</span>
        </ProtoTooltipBox>
      ) : null}
    </div>
  );
};

// Desktop: o funil desenhado e os rótulos em HTML sobre ele, para o texto não
// esticar com o SVG (que usa preserveAspectRatio="none").
const FunilDesktop = ({ etapas }: { etapas: readonly InovaEtapa[] }) => {
  const { ref, width } = useElementWidth();
  const geometry = buildInovaFunnel(etapas);

  // WHY: no primeiro render (e no SSR) a largura ainda é 0; a caixa do funil
  // serve de referência até a medida chegar.
  const containerPx = width || INOVA_FUNNEL_BOX.width;

  return (
    <div ref={ref} className="relative h-[384px] w-full max-[700px]:hidden">
      <div
        role="img"
        aria-label={funilDescricao(etapas)}
        className="absolute inset-0"
      >
        <FunilSvg geometry={geometry} />
        {etapas.map((etapa, index) => (
          <FunilEtapaRotulos
            key={etapa.key}
            etapa={etapa}
            index={index}
            geometry={geometry}
            containerPx={containerPx}
          />
        ))}
      </div>
      {etapas.map((etapa, index) => (
        <FunilBarraDica
          key={etapa.key}
          etapa={etapa}
          bar={geometry.steps[index].bar}
          geometry={geometry}
        />
      ))}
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
                {pctInscritosTexto(etapa.pctInscritos)}
              </span>
            ) : null}
          </div>
          <div
            className="h-9 rounded-[4px]"
            style={{ backgroundColor: INOVA_FUNNEL_COLORS.faixa }}
          >
            <div
              className="mx-auto h-full rounded-[4px]"
              style={{
                width: larguraRelativa(etapa.valor, base),
                backgroundColor: INOVA_FUNNEL_COLORS.barra,
              }}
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

// WHY: os rótulos são HTML sobre um SVG esticado, então o SVG da tela não serve
// para baixar. O download redesenha o funil já rotulado, como o stat card faz.
const funilImagem = (etapas: readonly InovaEtapa[]): ProtoCardImage => ({
  getSource: () => svgMarkupSource(buildInovaFunnelImage(etapas)),
});

/**
 * Card do funil de inscritos → habilitados → selecionados do Inova Cultura:
 * o funil no desktop, a lista de barras no celular e o botão que abre o
 * detalhe por categoria ou estado.
 *
 * @example <InovaFunnelCard titulo="Funil de seleção" subtitulo="Nordeste" info="…" etapas={etapas} detalheBotao="Detalhar cada estado" detalheTitulo="Seleção por estado" detalheSubtitulo="Área da Sudene" detalhe={itens} state="ok" onRetry={retry} />
 */
export const InovaFunnelCard = (props: InovaFunnelCardProps) => {
  const { titulo, subtitulo, info, etapas, state, onRetry } = props;
  const chart = funilImagem(etapas);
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
      <FunilDesktop etapas={etapas} />
      <FunilMobile etapas={etapas} />
    </ProtoCard>
  );
};
