import type { AlfabetizacaoTip } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoTooltipTarget";
import type {
  TaxaEstado,
  TaxaFaixa,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPercent, formatPessoas } from "@/features/panels/format";

// Linhas sem série (contagens): sem a bolinha de cor.
const SEM_COR = "transparent";

const POPULACAO_15 = "População de 15 anos ou mais";

/**
 * Dica de uma coluna do comparativo ou da série: a taxa da coluna, as pessoas
 * dela e a população de referência (o valor absoluto pedido no feedback).
 *
 * @example colunaTip({ grupo: "Quilombolas", label: "Alfabetizados", color, value: 78.4, pessoas: 541313, populacao: 690459 }).rows[1].value // "541.313"
 */
export const colunaTip = ({
  grupo,
  label,
  color,
  value,
  pessoas,
  populacao,
}: {
  grupo: string;
  label: string;
  color: string;
  value: number;
  pessoas: number;
  populacao: number;
}): AlfabetizacaoTip => ({
  title: grupo,
  rows: [
    { color, label, value: formatPercent(value) },
    { color: SEM_COR, label: "Pessoas", value: formatPessoas(pessoas) },
    { color: SEM_COR, label: POPULACAO_15, value: formatPessoas(populacao) },
  ],
});

/**
 * Dica de uma barra da taxa por estado: a taxa, as pessoas alfabetizadas e a
 * população de referência do estado.
 *
 * @example estadoTip(bahia, "#FFBE20").rows[1].value // "8.166"
 */
export const estadoTip = (
  estado: TaxaEstado,
  color: string,
): AlfabetizacaoTip => ({
  title: estado.nome,
  rows: [
    {
      color,
      label: "Taxa de alfabetização",
      value: formatPercent(estado.taxa),
    },
    {
      color: SEM_COR,
      label: "Alfabetizados",
      value: formatPessoas(estado.alfabetizados),
    },
    {
      color: SEM_COR,
      label: POPULACAO_15,
      value: formatPessoas(estado.populacao),
    },
  ],
});

const taxaOuTraco = (taxa: number | null) =>
  taxa === null ? "–" : formatPercent(taxa);

/**
 * Dica de uma faixa etária: a taxa de homens e mulheres e quantos de cada
 * sexo são alfabetizados, como a pirâmide do perfil mostra os dois lados.
 *
 * @example faixaTip(faixa, { homens: "#DD7402", mulheres: "#D65384" }).rows[0] // { color: "#DD7402", label: "Homens", value: "95,1%" }
 */
export const faixaTip = (
  { faixa, homens, mulheres, pessoas }: TaxaFaixa,
  cores: Record<"homens" | "mulheres", string>,
): AlfabetizacaoTip => ({
  title: faixa,
  rows: [
    { color: cores.homens, label: "Homens", value: taxaOuTraco(homens) },
    { color: cores.mulheres, label: "Mulheres", value: taxaOuTraco(mulheres) },
    {
      color: SEM_COR,
      label: "Homens alfabetizados",
      value: formatPessoas(pessoas.homens.alfabetizados),
    },
    {
      color: SEM_COR,
      label: "Mulheres alfabetizadas",
      value: formatPessoas(pessoas.mulheres.alfabetizados),
    },
  ],
});
