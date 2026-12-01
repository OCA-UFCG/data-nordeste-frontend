import {
  coberturaVacinal,
  type CoberturaEstado,
  type CoberturaVacina,
  type ImunizacaoPanelData,
} from "@/features/panels/imunizacao/imunizacaoPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";

/**
 * Parágrafo "Panorama": doses aplicadas, público-alvo e a cobertura agregada
 * do recorte. Sem público-alvo, não há texto.
 *
 * @example describePanorama({ doses: 18_600_000, publico: 24_400_000 }, "Nordeste · 2025") // "No recorte Nordeste · 2025, foram aplicadas 18.600.000 doses para um público-alvo de 24.400.000, uma cobertura de 76,2% somando todas as vacinas."
 */
export const describePanorama = (
  { doses, publico }: ImunizacaoPanelData["totais"],
  place: string,
): string | null => {
  const cobertura = coberturaVacinal(doses, publico);

  if (cobertura === null) return null;

  return `No recorte ${place}, foram aplicadas ${formatNumber(doses)} doses para um público-alvo de ${formatNumber(publico)}, uma cobertura de ${formatPercent(cobertura)} somando todas as vacinas.`;
};

const abaixoDaMeta = ({ cobertura, meta }: CoberturaVacina) =>
  meta !== null && cobertura < meta;

/**
 * Parágrafo "Metas": quantas vacinas com meta ficaram abaixo dela. Sem vacina
 * com meta no recorte, não há texto.
 *
 * @example describeMetas([{ vacina: "BCG", cobertura: 102.9, meta: 90 }, { vacina: "Varicela", cobertura: 65.8, meta: 95 }]) // "1 de 2 vacinas com meta ficou abaixo dela."
 */
export const describeMetas = (vacinas: CoberturaVacina[]): string | null => {
  const comMeta = vacinas.filter(({ meta }) => meta !== null);

  if (comMeta.length === 0) return null;
  const abaixo = comMeta.filter(abaixoDaMeta).length;

  if (abaixo === 0) return "Todas as vacinas com meta alcançaram a meta.";

  return abaixo === 1
    ? `1 de ${comMeta.length} vacinas com meta ficou abaixo dela.`
    : `${abaixo} de ${comMeta.length} vacinas com meta ficaram abaixo dela.`;
};

const vacinaLine = (rotulo: string, { vacina, cobertura }: CoberturaVacina) =>
  `${rotulo}: ${vacina} (${formatPercent(cobertura, 2)}).`;

/**
 * Lista "Vacinas": a maior e a menor cobertura (a lista já vem em ordem
 * decrescente); com uma vacina só, não há o que comparar.
 *
 * @example describeVacinas(vacinas) // ["Maior cobertura: BCG (102,86%).", "Menor cobertura: Varicela (65,82%)."]
 */
export const describeVacinas = (vacinas: CoberturaVacina[]): string[] => {
  if (vacinas.length < 2) return [];

  return [
    vacinaLine("Maior cobertura", vacinas[0]),
    vacinaLine("Menor cobertura", vacinas[vacinas.length - 1]),
  ];
};

/**
 * Parágrafo "Estados": o de maior e o de menor cobertura agregada.
 *
 * @example describeEstados(estados) // "Maior cobertura: Ceará (88,1%). Menor cobertura: Maranhão (70,4%)."
 */
export const describeEstados = (estados: CoberturaEstado[]): string | null => {
  if (estados.length < 2) return null;
  const ordem = [...estados].sort((a, b) => b.cobertura - a.cobertura);
  const maior = ordem[0];
  const menor = ordem[ordem.length - 1];

  // INTENTIONAL: "Maior cobertura: Bahia" evita o artigo de cada estado, como
  // no "Veja mais" da alfabetização.
  return `Maior cobertura: ${maior.nome} (${formatPercent(maior.cobertura)}). Menor cobertura: ${menor.nome} (${formatPercent(menor.cobertura)}).`;
};

/**
 * Texto do "Veja mais" da imunização, com os números do banco. Sem público-alvo
 * no recorte não há texto (null). `place` já leva o ano ("Nordeste · 2025").
 *
 * @example buildImunizacaoAnalise(panel, "Nordeste · 2025")?.blocks[0].title // "Panorama"
 */
export const buildImunizacaoAnalise = (
  data: Pick<ImunizacaoPanelData, "totais" | "vacinas" | "estados">,
  place: string,
): PanelAnalysis | null => {
  const panorama = describePanorama(data.totais, place);

  if (!panorama) return null;
  const metas = describeMetas(data.vacinas);
  const vacinas = describeVacinas(data.vacinas);
  const estados = describeEstados(data.estados);

  return {
    blocks: [
      { title: "Panorama", text: panorama },
      ...(metas ? [{ title: "Metas", text: metas }] : []),
      ...(vacinas.length ? [{ title: "Vacinas", items: vacinas }] : []),
      ...(estados ? [{ title: "Estados", text: estados }] : []),
    ],
    footnote: `Texto gerado conforme os filtros: ${place}.`,
  };
};
