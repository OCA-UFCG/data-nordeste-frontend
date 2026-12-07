import { NIVEL_COLORS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { NIVEIS } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

/**
 * Legenda dos quatro níveis de instrução embaixo do gráfico de sexo, no
 * mesmo desenho da legenda da lista por município (`ProtoStackedBarList`),
 * que fica ao lado no Figma. Em HTML: a imagem baixada leva só as barras.
 *
 * @example <NivelNiveisLegend />
 */
export const NivelNiveisLegend = () => (
  <ul
    aria-label="Níveis de instrução"
    className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] leading-[18px] text-grey-1100"
  >
    {NIVEIS.map(({ key, label }) => (
      <li key={key} className="flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-full"
          style={{ background: NIVEL_COLORS[key].color }}
        />
        {label}
      </li>
    ))}
  </ul>
);
