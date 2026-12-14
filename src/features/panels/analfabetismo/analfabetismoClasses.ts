import type { QgisClass } from "@/features/panelMap/geodataTypes";
import { dropFloatNoise } from "@/features/panels/floatNoise";
import { formatPercent } from "@/features/panels/format";

// Classes da taxa de analfabetismo em múltiplos da média nacional do ano
// (`media_nacional` da vw_analfabetismo: 12,94% em 2000, 9,62% em 2010 e 7% em
// 2022, conferido no gamma em 30/11/2026). O mapa e as barras por porte usam
// as mesmas cores, como no protótipo (`AN_CL` e `AN_PORTE` em "Painéis ·
// Protótipo navegável"). `maxRatio` é o limite superior, inclusivo. Rótulos do
// documento de feedback dos painéis (12/2026, aba Analfabetismo, mapa item 1):
// a média do ano saiu da pílula e foi para a frase abaixo da legenda.
export const ANALFABETISMO_CLASSES = [
  {
    key: "ate_media",
    maxRatio: 1,
    label: "≤ Média Nacional",
    color: "#FFD65A",
  },
  {
    key: "ate_2x",
    maxRatio: 2,
    label: "1 a 2x da Média",
    color: "#FFBE20",
  },
  {
    key: "ate_3x",
    maxRatio: 3,
    label: "2 a 3x da Média",
    color: "#DD7402",
  },
  {
    key: "acima_3x",
    maxRatio: Infinity,
    label: "> 3x da Média",
    color: "#943D0C",
  },
] as const;

export type AnalfabetismoClass = (typeof ANALFABETISMO_CLASSES)[number];

/**
 * Classe de uma taxa (em %) em relação à média nacional (em %). O limite é
 * inclusivo: exatamente o dobro da média fica em "1 a 2x".
 *
 * @example classifyAnalfabetismo(14.2, 7).key // "ate_3x"
 */
export const classifyAnalfabetismo = (
  taxa: number,
  mediaNacional: number,
): AnalfabetismoClass => {
  const ratio = mediaNacional > 0 ? taxa / mediaNacional : Infinity;

  return (
    ANALFABETISMO_CLASSES.find(({ maxRatio }) => ratio <= maxRatio) ??
    ANALFABETISMO_CLASSES[ANALFABETISMO_CLASSES.length - 1]
  );
};

/**
 * A média nacional como o protótipo a escreve: sem casas quando é redonda.
 *
 * @example formatMediaNacional(7) // "7%"
 * @example formatMediaNacional(9.62) // "9,62%"
 */
export const formatMediaNacional = (media: number): string =>
  formatPercent(media, Number.isInteger(media) ? 0 : 2);

/**
 * Frase em cinza abaixo da legenda do mapa, com a média nacional do ano.
 *
 * @example mediaNacionalNote(2022, 7) // "No ano de 2022, a taxa de analfabetismo média nacional foi de 7%."
 */
export const mediaNacionalNote = (ano: number, media: number): string =>
  `No ano de ${ano}, a taxa de analfabetismo média nacional foi de ${formatMediaNacional(media)}.`;

// Teto da última classe: uma taxa não passa de 100%.
const MAX_TAXA = 100;

/**
 * As classes do mapa em taxa (%), no formato que o `PanelMap` usa (semântica
 * do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo), com os
 * mesmos limites inclusivos de `classifyAnalfabetismo`.
 *
 * @example analfabetismoMapClasses(7)[1] // { lower: 7, upper: 14, label: "1 a 2x da Média", color: "#FFBE20" }
 */
export const analfabetismoMapClasses = (mediaNacional: number): QgisClass[] =>
  ANALFABETISMO_CLASSES.map((item, index) => ({
    lower:
      index === 0
        ? 0
        : dropFloatNoise(
            mediaNacional * ANALFABETISMO_CLASSES[index - 1].maxRatio,
          ),
    upper: Number.isFinite(item.maxRatio)
      ? dropFloatNoise(mediaNacional * item.maxRatio)
      : MAX_TAXA,
    label: item.label,
    color: item.color,
  }));
