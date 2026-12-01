import type { YearRange } from "@/features/panels/territorialFilters";

// Os dois censos que a view traz (2.074 municípios da área da Sudene em cada
// um; conferido no gamma em 01/12/2026), os mesmos do painel Power BI.
export const LIXO_YEARS: YearRange = {
  first: 2010,
  last: 2022,
  available: [2022, 2010],
};

// Destinos do lixo do Censo, na ordem da rosca e da legenda do Figma. `column`
// é a coluna da view (literal fixo no SQL, nunca valor vindo da URL); `coleta`
// marca os dois destinos que contam como "com coleta" (serviço de limpeza no
// domicílio ou caçamba), como no Power BI ("P_F_Coletado").
export const LIXO_DESTINOS = [
  {
    key: "coletado",
    label: "Coletado no domicílio por serviço de limpeza",
    column: "coletado_por_servico_de_limpeza",
    coleta: true,
  },
  {
    key: "cacamba",
    label: "Depositado em caçamba de serviço de limpeza",
    column: "depositado_em_cacamba_de_servico_de_limpeza",
    coleta: true,
  },
  {
    key: "queimado",
    label: "Queimado na propriedade",
    column: "queimado_na_propriedade",
    coleta: false,
  },
  {
    key: "enterrado",
    label: "Enterrado na propriedade",
    column: "enterrado_na_propriedade",
    coleta: false,
  },
  {
    key: "jogado",
    label: "Jogado em terreno baldio, encosta ou área pública",
    column: "jogado_em_terreno_baldio_ou_encosta_ou_area_publica",
    coleta: false,
  },
  {
    key: "outro",
    label: "Outro destino",
    column: "outro_destino",
    coleta: false,
  },
] as const;

export type LixoDestinoKey = (typeof LIXO_DESTINOS)[number]["key"];

/**
 * Subconsulta com as linhas de `infra_destino_lixo.destinacao_lixo_geral_view`
 * no formato do painel: uma linha por município e censo, com as colunas de
 * recorte que buildTerritorialWhere e a malha do mapa esperam e um domicílio
 * contado uma vez só (`total` = soma dos seis destinos; conferido no gamma em
 * 01/12/2026, diferença zero nos dois censos).
 * IMPORTANT: na view, `cd_mun` é bigint; o cast/TRIM dá a ele o formato da
 * malha e dos filtros (texto de 7 dígitos). A Caatinga está em `caat_25`.
 *
 * @example `SELECT SUM(total) FROM ${LIXO_ROWS} WHERE ano = 2022`
 */
export const LIXO_ROWS = `(SELECT TRIM(cd_mun::text) AS cd_mun, nm_mun,
    sigla_uf, uf AS estado_uf, ano::int AS ano, ne AS nordeste,
    semi_21 AS semiarido, caat_25 AS caatinga, aas_21 AS sudene, total,
    ${LIXO_DESTINOS.map(({ key, column }) => `${column} AS ${key}`).join(", ")}
  FROM infra_destino_lixo.destinacao_lixo_geral_view) AS lixo`;

// INTENTIONAL: as opções de Estado e Município são as que têm domicílios no
// censo; um município sem linha abriria o painel vazio.
export const LIXO_MUNICIPIOS = `(SELECT DISTINCT cd_mun,
    nm_mun || ' (' || sigla_uf || ')' AS municipio_uf, sigla_uf, estado_uf,
    ano, nordeste, semiarido, caatinga, sudene
  FROM ${LIXO_ROWS}
  WHERE total > 0) AS municipios`;

// As somas de cada destino na ordem de LIXO_DESTINOS, para os SELECTs.
export const LIXO_DESTINO_SUMS = LIXO_DESTINOS.map(
  ({ key }) => `SUM(${key}) AS ${key}`,
).join(", ");
