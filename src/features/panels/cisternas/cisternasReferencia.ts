// UTC: sem fuso, o dia 1º de um mês pode virar o último dia do mês anterior.
const MONTH_NAME = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  timeZone: "UTC",
});

const DECEMBER = 12;

/**
 * Nome do último mês com dados quando o ano não vai até dezembro; `null` no
 * ano completo ou sem referência. A carga da SESAN é mensal, então o ano em
 * curso traz o acumulado até o último mês carregado.
 *
 * @example cisternasMesParcial(4) // "abril"
 */
export const cisternasMesParcial = (mes: number | null): string | null => {
  if (!mes || mes >= DECEMBER) return null;

  return MONTH_NAME.format(new Date(Date.UTC(2000, mes - 1, 1)));
};
