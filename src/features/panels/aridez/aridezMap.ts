import type { MapTooltipDetails } from "@/features/panelMap/mapTooltip";
import {
  ARIDEZ_CLASSES,
  type AridezAreas,
  type AridezClassKey,
  asdShare,
  classifiedArea,
  classShares,
  EMPTY_ARIDEZ_AREAS,
} from "@/features/panels/aridez/aridezClasses";
import type { AridezMunicipio } from "@/features/panels/aridez/aridezPanel";
import { formatSharePercent } from "@/features/panels/aridez/aridezFormat";

/**
 * Número do tooltip e do ranking do mapa: o % da área classificada de cada
 * município que é suscetível à desertificação, por código IBGE. É o mesmo
 * número do card de municípios.
 *
 * @example aridezMapValues([{ cdMun: "2611101", nome: "Petrolina (PE)", areas }]).get("2611101") // 65
 */
export const aridezMapValues = (
  municipios: readonly AridezMunicipio[],
): Map<string, number> =>
  new Map(
    municipios
      .filter(({ areas }) => classifiedArea(areas) > 0)
      .map(({ cdMun, areas }): [string, number] => [cdMun, asdShare(areas)]),
  );

/**
 * Municípios de cada classe, pelo `dn_uni` numérico da classe (o mesmo
 * `value` da paleta do mapa), na ordem das classes. INTENTIONAL: o município
 * entra em toda classe em que tem área, não só na predominante (um município
 * 76% árido e 24% semiárido está nas duas), como pediu a equipe em 12/2026.
 * Por isso a soma das contagens passa do número de municípios. Classe sem
 * município fica de fora.
 *
 * @example aridezClassMembers(municipios).get(3) // ["2611101", "2507507"]
 */
export const aridezClassMembers = (
  municipios: readonly AridezMunicipio[],
): Map<number, string[]> => {
  const members = new Map<number, string[]>();

  for (const { key, code } of ARIDEZ_CLASSES) {
    const codes = municipios
      .filter(({ areas }) => areas[key] > 0)
      .map(({ cdMun }) => cdMun);

    if (codes.length > 0) members.set(Number(code), codes);
  }

  return members;
};

/**
 * Legenda do mapa: quantos municípios têm área em cada classe
 * (`aridezClassMembers`), pelo valor da classe na paleta.
 *
 * @example aridezClassCounts(municipios).get(3) // 1.200
 */
export const aridezClassCounts = (
  municipios: readonly AridezMunicipio[],
): Map<number, number> =>
  new Map(
    [...aridezClassMembers(municipios)].map(([value, codes]) => [
      value,
      codes.length,
    ]),
  );

// O tooltip concorda em gênero com "área" ("Percentual de área semiárida").
const CLASS_ADJECTIVES: Record<AridezClassKey, string> = {
  arido: "árida",
  semiarido: "semiárida",
  subumido: "subúmida seca",
  umido: "úmida",
};

const addAreas = (total: AridezAreas, areas: AridezAreas): AridezAreas => {
  const sum = { ...total };

  for (const { key } of ARIDEZ_CLASSES) sum[key] += areas[key];

  return sum;
};

// Área de cada classe somada por UF; a soma das classes (não a média dos %)
// é o que faz a razão do estado.
const sumStateAreas = (
  municipios: readonly AridezMunicipio[],
): Map<string, AridezAreas> => {
  const byState = new Map<string, AridezAreas>();

  for (const { uf, areas } of municipios) {
    const sum = byState.get(uf) ?? { ...EMPTY_ARIDEZ_AREAS };

    byState.set(uf, addAreas(sum, areas));
  }

  return byState;
};

// Texto de uma classe sem área. Uma lasca abaixo de 0,005% também sai assim no
// formato de 2 casas, por isso o filtro compara o texto, não o número.
const ZERO_SHARE_TEXT = formatSharePercent(0);

// Uma linha por classe com área, na ordem das classes: "Percentual de área
// semiárida: 90,00%". Classe sem área fica de fora, e também a que arredonda
// para 0,00%: listá-la daria a entender que a classe está presente.
const classShareLines = (areas: AridezAreas): string[] => {
  const shares = classShares(areas);

  return ARIDEZ_CLASSES.map(({ key }) => ({
    adjective: CLASS_ADJECTIVES[key],
    share: formatSharePercent(shares[key]),
  }))
    .filter(({ share }) => share !== ZERO_SHARE_TEXT)
    .map(({ adjective, share }) => `Percentual de área ${adjective}: ${share}`);
};

/**
 * Número do hover por estado do mapa (só a área de interesse ativa): o % da
 * área classificada do estado, dentro da área, que é suscetível à
 * desertificação, por sigla. IMPORTANT: é a razão das áreas somadas, não a
 * média dos % dos municípios (um município pequeno pesaria como um grande).
 * Estado sem área classificada fica de fora ("sem dado" no mapa).
 *
 * @example aridezStateShares(data.mapa).get("PE") // 72,4
 */
export const aridezStateShares = (
  municipios: readonly AridezMunicipio[],
): Map<string, number> => {
  const shares = new Map<string, number>();

  for (const [uf, areas] of sumStateAreas(municipios)) {
    if (classifiedArea(areas) > 0) shares.set(uf, asdShare(areas));
  }

  return shares;
};

/**
 * Linhas extras do tooltip do mapa de aridez: o % de cada classe da área do
 * município (por `cdMun`) e do estado (por UF, com as áreas somadas). Classe
 * sem área não aparece.
 *
 * @example aridezTooltipDetails(municipios).feature.get("2611101") // ["Percentual de área semiárida: 90,00%", "Percentual de área úmida: 10,00%"]
 */
export const aridezTooltipDetails = (
  municipios: readonly AridezMunicipio[],
): MapTooltipDetails => {
  const feature = new Map<string, string[]>(
    municipios.map(({ cdMun, areas }) => [cdMun, classShareLines(areas)]),
  );
  const state = new Map<string, string[]>(
    [...sumStateAreas(municipios)].map(([uf, areas]) => [
      uf,
      classShareLines(areas),
    ]),
  );

  return { feature, state };
};
