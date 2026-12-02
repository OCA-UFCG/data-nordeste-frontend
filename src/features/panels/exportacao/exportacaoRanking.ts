// Valor FOB (US$) e peso líquido (kg) de um grupo: seção, produto, país…
export type ExportacaoGrupo = { nome: string; fob: number; kg: number };

// `valor`: US$ por kg do produto no recorte.
export type ExportacaoValorMedio = { nome: string; valor: number };

// Uma linha da "Fatia de mercado": a parte do estado no total da área em cada
// ano (0 a 100), null no ano sem exportação da área naquele mês.
export type ExportacaoFatiaEstado = {
  sigla: string;
  nome: string;
  partes: Record<number, number | null>;
};

export type ExportacaoEstadoAno = {
  sigla: string;
  nome: string;
  ano: number;
  fob: number;
};

/**
 * Os `limite` maiores pelo campo, do maior para o menor; zeros ficam de fora
 * (um produto só com peso não entra no ranking de valor, e vice-versa).
 *
 * @example topGrupos([{ nome: "Soja", fob: 10, kg: 0 }, { nome: "Sal", fob: 0, kg: 5 }], "fob", 9) // [{ nome: "Soja", fob: 10, kg: 0 }]
 */
export const topGrupos = (
  grupos: readonly ExportacaoGrupo[],
  campo: "fob" | "kg",
  limite: number,
): ExportacaoGrupo[] =>
  grupos
    .filter((grupo) => grupo[campo] > 0)
    .sort((a, b) => b[campo] - a[campo] || a.nome.localeCompare(b.nome))
    .slice(0, limite);

/**
 * Valor médio (US$/kg) dos produtos: a soma do valor dividida pela soma do
 * peso no recorte, os `limite` maiores, como o Power BI (conferido em
 * 02/12/2026: Ouro 117.551,24 US$/kg em agosto de 2026). Produto sem peso fica
 * de fora.
 *
 * @example valoresMedios([{ nome: "Ouro", fob: 1_000_000, kg: 10 }], 15) // [{ nome: "Ouro", valor: 100_000 }]
 */
export const valoresMedios = (
  grupos: readonly ExportacaoGrupo[],
  limite: number,
): ExportacaoValorMedio[] =>
  grupos
    .filter((grupo) => grupo.kg > 0 && grupo.fob > 0)
    .map((grupo) => ({ nome: grupo.nome, valor: grupo.fob / grupo.kg }))
    .sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome))
    .slice(0, limite);

const totaisPorAno = (linhas: readonly ExportacaoEstadoAno[]) =>
  linhas.reduce(
    (totais, { ano, fob }) => totais.set(ano, (totais.get(ano) ?? 0) + fob),
    new Map<number, number>(),
  );

const somaPartes = (estado: ExportacaoFatiaEstado) =>
  Object.values(estado.partes).reduce<number>(
    (soma, parte) => soma + (parte ?? 0),
    0,
  );

/**
 * "Fatia de mercado dos estados": a parte de cada estado no valor exportado
 * pela área, em cada ano. Estados do mais ao menos presente somando os anos
 * (a regra da equipe: maior em cima).
 *
 * @example fatiasDeMercado([{ sigla: "BA", nome: "Bahia", ano: 2026, fob: 3 }, { sigla: "CE", nome: "Ceará", ano: 2026, fob: 1 }], [2026])[0].partes[2026] // 75
 */
export const fatiasDeMercado = (
  linhas: readonly ExportacaoEstadoAno[],
  anos: readonly number[],
): ExportacaoFatiaEstado[] => {
  const totais = totaisPorAno(linhas);
  const estados = new Map<string, ExportacaoFatiaEstado>();

  for (const { sigla, nome } of linhas) {
    const partes = Object.fromEntries(anos.map((ano) => [ano, null]));

    if (!estados.has(sigla)) estados.set(sigla, { sigla, nome, partes });
  }
  for (const { sigla, ano, fob } of linhas) {
    const total = totais.get(ano) ?? 0;

    estados.get(sigla)!.partes[ano] = total > 0 ? (100 * fob) / total : null;
  }

  return [...estados.values()].sort(
    (a, b) => somaPartes(b) - somaPartes(a) || a.nome.localeCompare(b.nome),
  );
};
