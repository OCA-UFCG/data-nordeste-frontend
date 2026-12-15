import type { Ref } from "react";
import type { UcContorno } from "@/features/panels/conservacao/conservacaoUnidadeContorno";

// Fundo cinza do miolo e texto da legenda do Figma (nó `19425:201616`). A forma
// e o ponto da legenda usam o verde claro do Doc de revisão (seção 20), que
// deixa ver os limites municipais por cima.
export const UC_CONTORNO_COR = "#9db360";
const UC_CONTORNO_FUNDO = "bg-[#CCCCCC]";

/**
 * A silhueta da UC em SVG. Mantém a proporção do contorno dentro da caixa;
 * `evenodd` deixa os buracos vazados.
 *
 * @example <ConservacaoUnidadeSilhueta contorno={contorno} nome="APA Aldeia-Beberibe" className="h-full w-full" />
 */
export const ConservacaoUnidadeSilhueta = ({
  contorno,
  nome,
  svgRef,
  className,
}: {
  contorno: UcContorno;
  nome: string;
  svgRef?: Ref<SVGSVGElement>;
  className?: string;
}) => (
  <svg
    ref={svgRef}
    viewBox={contorno.viewBox}
    preserveAspectRatio="xMidYMid meet"
    role="img"
    aria-label={`Contorno de ${nome}`}
    className={className}
  >
    <path d={contorno.d} fill={UC_CONTORNO_COR} fillRule="evenodd" />
  </svg>
);

/**
 * O miolo do card: fundo cinza com 16 px de margem em volta da silhueta.
 * `frameClassName` dá a altura (560/340 no card, a do palco na tela cheia).
 *
 * @example <UcSilhuetaFrame contorno={contorno} nome={nome} frameClassName="h-[560px]" />
 */
export const UcSilhuetaFrame = ({
  frameClassName,
  ...silhueta
}: Parameters<typeof ConservacaoUnidadeSilhueta>[0] & {
  frameClassName: string;
}) => (
  <div className={`${frameClassName} ${UC_CONTORNO_FUNDO} rounded-[4px] p-4`}>
    <ConservacaoUnidadeSilhueta {...silhueta} className="block h-full w-full" />
  </div>
);

/**
 * Legenda do Figma: ponto de 9 px na cor da forma e "Área da unidade".
 *
 * @example <UcContornoLegenda />
 */
export const UcContornoLegenda = () => (
  <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#454244]">
    <span
      aria-hidden="true"
      className="size-[9px] rounded-full"
      style={{ backgroundColor: UC_CONTORNO_COR }}
    />
    Área da unidade
  </p>
);
