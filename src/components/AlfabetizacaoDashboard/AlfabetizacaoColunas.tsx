import { AlfabetizacaoLegenda } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoLegenda";
import { colunaTip } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTips";
import { AlfabetizacaoTooltipTarget } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoTooltipTarget";
import {
  taxaAlfabetizacao,
  type AlfabetizacaoContagem,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPercent } from "@/features/panels/format";

// Cores das colunas do Figma ("Alfabetização · Comparativo" e "Série histórica").
const COR = { alfabetizados: "#F79339", naoAlfabetizados: "#E65E10" } as const;

const LEGENDA = [
  { label: "Alfabetizados", color: COR.alfabetizados },
  { label: "Não alfabetizados", color: COR.naoAlfabetizados },
];

// Não alfabetizados = 100 − taxa, com a mesma casa decimal: as duas colunas
// somam 100% na tela (78,4% + 21,6%), como no Figma.
const partes = (contagem: AlfabetizacaoContagem) => {
  const taxa = taxaAlfabetizacao(contagem.alfabetizados, contagem.populacao);

  return taxa === null
    ? null
    : [
        {
          label: "Alfabetizados",
          value: taxa,
          color: COR.alfabetizados,
          pessoas: contagem.alfabetizados,
        },
        {
          label: "Não alfabetizados",
          value: Math.round(10 * (100 - taxa)) / 10,
          color: COR.naoAlfabetizados,
          pessoas: contagem.naoAlfabetizados,
        },
      ];
};

// `.al-col` do protótipo: o valor em cima e a barra com altura proporcional à
// do gráfico (`--al-ch`: 180 px; 150 px no celular). A dica mostra as pessoas
// da coluna e a população de referência.
const Coluna = ({
  grupo,
  label,
  value,
  color,
  pessoas,
  populacao,
}: {
  grupo: string;
  label: string;
  value: number;
  color: string;
  pessoas: number;
  populacao: number;
}) => (
  <AlfabetizacaoTooltipTarget
    tip={colunaTip({ grupo, label, color, value, pessoas, populacao })}
    label={`${grupo}, ${label}: ${formatPercent(value)}`}
    className="flex w-[72px] flex-col items-center gap-1 max-[700px]:w-12"
  >
    <b className="text-[12px] font-semibold tabular-nums max-[700px]:text-[11px]">
      {formatPercent(value)}
    </b>
    <i
      className="block w-full rounded-t-[2px]"
      style={{
        height: `calc(var(--al-ch) * ${value / 100})`,
        background: color,
      }}
    />
  </AlfabetizacaoTooltipTarget>
);

// `.al-y`: 100%, 50% e 0% na altura do gráfico, com a linha no meio de cada rótulo.
const Eixo = () => (
  <div
    aria-hidden="true"
    className="flex h-(--al-ch) flex-col justify-between text-right text-[11px] text-grey-800 max-[700px]:text-[10px] [&>span]:leading-[0]"
  >
    <span>100%</span>
    <span>50%</span>
    <span>0%</span>
  </div>
);

// Sem população no grupo (ex.: um município sem indígenas em 2010), o gráfico
// fica com o eixo e o aviso no lugar das colunas.
const Grupo = ({
  titulo,
  contagem,
}: {
  titulo: string;
  contagem: AlfabetizacaoContagem;
}) => {
  const colunas = partes(contagem);

  return (
    <figure className="m-0 min-w-0">
      <figcaption className="mt-2 mb-3 text-center text-[14px] font-semibold">
        {titulo}
      </figcaption>
      <div className="flex items-end gap-2">
        <Eixo />
        <div className="flex min-h-[calc(var(--al-ch)+22px)] flex-1 items-end justify-center gap-3 border-b border-grey-300">
          {colunas ? (
            colunas.map((coluna) => (
              <Coluna
                key={coluna.label}
                grupo={titulo}
                populacao={contagem.populacao}
                {...coluna}
              />
            ))
          ) : (
            <span className="self-center text-[12px] text-grey-800">
              Sem dados
            </span>
          )}
        </div>
      </div>
    </figure>
  );
};

/**
 * Gráficos de colunas lado a lado, um por grupo (quilombolas e população
 * total, ou um censo por gráfico), com alfabetizados e não alfabetizados e a
 * legenda embaixo. Usado no comparativo e na série histórica.
 *
 * @example <AlfabetizacaoColunas grupos={[{ titulo: "2010", contagem }, { titulo: "2022", contagem }]} />
 */
export const AlfabetizacaoColunas = ({
  grupos,
}: {
  grupos: { titulo: string; contagem: AlfabetizacaoContagem }[];
}) => (
  <>
    <div className="grid grid-cols-2 gap-8 [--al-ch:180px] max-[700px]:gap-3 max-[700px]:[--al-ch:150px]">
      {grupos.map((grupo) => (
        <Grupo key={grupo.titulo} {...grupo} />
      ))}
    </div>
    <AlfabetizacaoLegenda items={LEGENDA} />
  </>
);
