import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card da aba Geral depende (as consultas de
// `loadNivelInstrucaoGeral`): todos seguem o recorte inteiro.
const NIVEL_GERAL_CARD_DEPENDENCIES = {
  niveis: ["area", "uf", "mun", "ano"],
  sexo: ["area", "uf", "mun", "ano"],
  municipios: ["area", "uf", "mun", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

// Os de uma aba de etapa (`loadNivelEtapa`). Como no analfabetismo, o mapa
// usa os municípios da área inteira e ignora Estado e Município; a série
// mostra os três censos e ignora o Ano.
const NIVEL_ETAPA_CARD_DEPENDENCIES = {
  bigNumbers: ["area", "uf", "mun", "ano"],
  serie: ["area", "uf", "mun"],
  map: ["area", "ano"],
  corIdade: ["area", "uf", "mun", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

// Os da aba Ensino Superior (`loadNivelInstrucaoSuperior`): os da etapa e as
// áreas de formação, que seguem o recorte inteiro.
const NIVEL_SUPERIOR_CARD_DEPENDENCIES = {
  ...NIVEL_ETAPA_CARD_DEPENDENCIES,
  areas: ["area", "uf", "mun", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

export type NivelGeralCardKey = keyof typeof NIVEL_GERAL_CARD_DEPENDENCIES;
export type NivelEtapaCardKey = keyof typeof NIVEL_ETAPA_CARD_DEPENDENCIES;
export type NivelSuperiorCardKey =
  keyof typeof NIVEL_SUPERIOR_CARD_DEPENDENCIES;

export type NivelGeralCardStates = Record<NivelGeralCardKey, PanelCardState>;
export type NivelEtapaCardStates = Record<NivelEtapaCardKey, PanelCardState>;
export type NivelSuperiorCardStates = Record<
  NivelSuperiorCardKey,
  PanelCardState
>;

/**
 * Estado de cada card da aba Geral enquanto um filtro carrega: só o card cujo
 * dado muda fica esmaecido.
 *
 * @example resolveNivelGeralCardStates({ failed: false, retrying: false, pending: null }, filters).sexo // "ok"
 */
export const resolveNivelGeralCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): NivelGeralCardStates =>
  resolveDependentCardStates(status, current, NIVEL_GERAL_CARD_DEPENDENCIES);

/**
 * Estado de cada card de uma aba de etapa enquanto um filtro carrega: só o
 * card cujo dado muda fica esmaecido.
 *
 * @example resolveNivelEtapaCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie // "ok"
 */
export const resolveNivelEtapaCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): NivelEtapaCardStates =>
  resolveDependentCardStates(status, current, NIVEL_ETAPA_CARD_DEPENDENCIES);

/**
 * Estado de cada card da aba Ensino Superior enquanto um filtro carrega: só o
 * card cujo dado muda fica esmaecido.
 *
 * @example resolveNivelSuperiorCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie // "ok"
 */
export const resolveNivelSuperiorCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): NivelSuperiorCardStates =>
  resolveDependentCardStates(status, current, NIVEL_SUPERIOR_CARD_DEPENDENCIES);
