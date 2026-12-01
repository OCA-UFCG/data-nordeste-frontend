import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import type { TerritorialSelection } from "@/features/panels/territorialOptions";

// O painel abre em Recife, como o protótipo (`DEF_UF`, `DEF_MUN`).
export const IDHM_DEFAULT_UF = "PE";
export const IDHM_DEFAULT_MUN = "2611606";

// Os dois primeiros dígitos do código IBGE do município são a UF.
const UF_BY_IBGE_PREFIX: Record<string, string> = {
  "21": "MA",
  "22": "PI",
  "23": "CE",
  "24": "RN",
  "25": "PB",
  "26": "PE",
  "27": "AL",
  "28": "SE",
  "29": "BA",
  "31": "MG",
  "32": "ES",
};

// Município que o painel escolhe quando só o Estado foi pedido: a capital.
// MG e ES não têm a capital na área da Sudene; lá vale o primeiro da lista.
const CAPITAL_BY_UF: Record<string, string> = {
  MA: "2111300",
  PI: "2211001",
  CE: "2304400",
  RN: "2408102",
  PB: "2507507",
  PE: "2611606",
  AL: "2704302",
  SE: "2800308",
  BA: "2927408",
};

/**
 * Garante o Estado no pedido: o IDHM é de um município, então Estado e
 * Município são obrigatórios. Sem Estado, vale o do município pedido; sem
 * nenhum dos dois, Pernambuco.
 *
 * @example withIdhmUf({ ano: 2010, area: "sudene", mun: ["2304400"] }).uf // ["CE"]
 */
export const withIdhmUf = (
  requested: TerritorialFilters,
): TerritorialFilters => {
  if (requested.uf) return requested;
  const fromMun = UF_BY_IBGE_PREFIX[requested.mun?.[0]?.slice(0, 2) ?? ""];

  return { ...requested, uf: [fromMun ?? IDHM_DEFAULT_UF] };
};

/**
 * Completa o Município quando o pedido não tem um válido: a capital do
 * Estado ou, sem ela nas opções, o primeiro município da lista.
 *
 * @example withIdhmMunicipio(selection).filters.mun // ["2611606"]
 */
export const withIdhmMunicipio = (
  selection: TerritorialSelection,
): TerritorialSelection => {
  const { filters, municipios } = selection;

  if (filters.mun) return selection;
  const codes = municipios.map((item) => item.cdMun);
  const capital = CAPITAL_BY_UF[filters.uf?.[0] ?? ""];
  const mun = capital && codes.includes(capital) ? capital : codes[0];

  return mun
    ? { ...selection, filters: { ...filters, mun: [mun] } }
    : selection;
};

/**
 * Os filtros estão no padrão do painel (Recife, último censo)? Sem Estado ou
 * Município também conta: o servidor completa com Recife.
 *
 * @example isDefaultIdhmFilters({ ano: 2010, area: "sudene", uf: ["PE"], mun: ["2611606"] }, 2010) // true
 */
export const isDefaultIdhmFilters = (
  filters: TerritorialFilters,
  lastYear: number,
): boolean =>
  filters.ano === lastYear &&
  (filters.uf ?? [IDHM_DEFAULT_UF]).join() === IDHM_DEFAULT_UF &&
  (filters.mun ?? [IDHM_DEFAULT_MUN]).join() === IDHM_DEFAULT_MUN;
