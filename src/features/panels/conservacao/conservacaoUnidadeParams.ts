// `cd_cnuc` só tem dígitos. Qualquer outra coisa em `?uc=` é ignorada, e a
// aba abre na UC padrão em vez de consultar o banco com lixo da URL.
const UC_CODE = /^\d+$/;

/**
 * Lê o `?uc=` da aba por unidade: o primeiro valor, só se for um código do
 * CNUC (dígitos). O resto vira null.
 *
 * @example parseUcParam(["261928", "1"]) // "261928"
 */
export const parseUcParam = (
  value: string | string[] | undefined,
): string | null => {
  const first = Array.isArray(value) ? value[0] : value;

  return first && UC_CODE.test(first) ? first : null;
};

/**
 * A busca da URL com `uc` trocado e os outros parâmetros (o da aba, por
 * exemplo) preservados.
 *
 * @example withUcParam("visao=unidade", "261928") // "?visao=unidade&uc=261928"
 */
export const withUcParam = (search: string, uc: string): string => {
  const params = new URLSearchParams(search);

  params.set("uc", uc);

  return `?${params.toString()}`;
};
