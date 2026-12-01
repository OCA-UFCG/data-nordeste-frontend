/**
 * Descreve os anos de uma série para o subtítulo do card: anos seguidos viram
 * "2020 a 2025" e os trechos separados por lacuna são unidos com " e ".
 *
 * WHY: uma série com lacunas (ex.: 2010 e de 2020 em diante) não tem dados em
 * todos os anos do intervalo; "2010 a 2026" diria o contrário, o que não é verdade.
 *
 * @example describeYearSpans([2010, 2020, 2021, 2022]) // "2010 e 2020 a 2022"
 */
export const describeYearSpans = (anos: readonly number[]): string =>
  splitRuns(anos).map(describeRun).join(" e ");

// Um trecho é uma sequência de anos sem lacuna, na ordem da série.
const splitRuns = (anos: readonly number[]): number[][] =>
  anos.reduce<number[][]>((runs, ano) => {
    const last = runs.at(-1);

    if (last && ano === last[last.length - 1] + 1) {
      last.push(ano);

      return runs;
    }

    return [...runs, [ano]];
  }, []);

const describeRun = (run: readonly number[]): string =>
  run.length === 1 ? `${run[0]}` : `${run[0]} a ${run[run.length - 1]}`;
