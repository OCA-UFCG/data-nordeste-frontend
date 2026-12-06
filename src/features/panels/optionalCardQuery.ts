/**
 * Consulta de um card que pode falhar sem derrubar o painel: devolve null e
 * loga `<painel>_card_query_failed`. O card com dado null mostra o erro com
 * "Tentar de novo"; os outros seguem. Feita para as consultas que varrem a
 * matview do comércio exterior inteira e, a frio, passam do
 * `statement_timeout` de 15 s do gamma (ver docs/README.md, painel de
 * exportação).
 *
 * @example await loadOptionalCard("balanca", "serieAnual", loadSerieAnual(query, filters)) // null quando estoura o tempo
 */
export const loadOptionalCard = async <Result>(
  panel: string,
  card: string,
  load: Promise<Result>,
): Promise<Result | null> => {
  try {
    return await load;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: `${panel}_card_query_failed`,
        card,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};
