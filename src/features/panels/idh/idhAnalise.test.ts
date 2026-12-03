import { describe, expect, it } from "vitest";
import { buildIdhAnalise } from "@/features/panels/idh/idhAnalise";
import {
  emptyIdhPanel,
  type IdhGroupSerie,
  type IdhPanelData,
  type IdhYearPoint,
} from "@/features/panels/idh/idhPanel";

// Pernambuco, conferido no gamma em 03/12/2026 (views *_novo_view).
const ponto = (
  ano: number,
  idh: number,
  idhAjustado: number,
  gini: number,
): IdhYearPoint => ({
  ano,
  idh,
  idhAjustado,
  gini,
  rendaPerCapita: 0,
  rendimento: 0,
});

const grupo = (label: string, valores: [number, number][]): IdhGroupSerie => ({
  label,
  serie: valores.map(([ano, idh]) => ({
    ano,
    idh,
    gini: 0,
    rendaPerCapita: 0,
    rendimento: 0,
  })),
});

const PERNAMBUCO: Partial<IdhPanelData> = {
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  serie: [ponto(2012, 0.688, 0.5, 0.574), ponto(2021, 0.719, 0.53, 0.579)],
  sexo: [
    grupo("Homem", [
      [2012, 0.654],
      [2021, 0.691],
    ]),
    grupo("Mulher", [
      [2012, 0.72],
      [2021, 0.747],
    ]),
  ],
  cor: [
    grupo("Branco", [
      [2012, 0.747],
      [2021, 0.754],
    ]),
    grupo("Negro", [
      [2012, 0.656],
      [2021, 0.693],
    ]),
  ],
};

const panel = (
  parts: Partial<IdhPanelData>,
  { ano = 2021, uf = "PE" }: { ano?: number; uf?: string } = {},
): IdhPanelData => ({
  ...emptyIdhPanel({ ano, visao: "geral", uf }, { first: 2012, last: 2021 }),
  ...parts,
});

const textsFor = (data: IdhPanelData) =>
  buildIdhAnalise(data)?.blocks.map(({ text }) => text) ?? [];

describe("buildIdhAnalise", () => {
  it("follows the data team's wording for the chosen state", () => {
    expect(textsFor(panel(PERNAMBUCO))).toEqual([
      "Pernambuco registrou, em 2021, Índice de Desenvolvimento Humano (IDH) de 0,719. O IDH ajustado à desigualdade foi de 0,530. No início da série, em 2012, os valores eram de 0,688 e 0,500, respectivamente. A diferença entre esses indicadores evidencia em que medida as desigualdades na distribuição das conquistas em saúde, educação e renda reduzem o nível de desenvolvimento humano.",
      "Por sexo, o IDH de 2021 foi de 0,747 entre as mulheres e de 0,691 entre os homens. Por cor ou raça, foi de 0,754 para a população branca e de 0,693 para a população negra.",
      "Complementarmente, o Índice de Gini, que permite avaliar o grau de desigualdade na distribuição da renda, foi de 0,579 em 2021. Quanto mais próximo de 1, maior a concentração de renda.",
    ]);
  });

  it("drops the start of the series when the filter is already its first year", () => {
    const [panorama, grupos] = textsFor(panel(PERNAMBUCO, { ano: 2012 }));

    expect(panorama).not.toContain("No início da série");
    expect(panorama).toContain("em 2012, Índice de Desenvolvimento Humano");
    expect(grupos).toContain("o IDH de 2012 foi de 0,720 entre as mulheres");
  });

  it("keeps only the group with data in the year", () => {
    const [, grupos] = textsFor(panel({ ...PERNAMBUCO, cor: [] }));

    expect(grupos).toBe(
      "Por sexo, o IDH de 2021 foi de 0,747 entre as mulheres e de 0,691 entre os homens.",
    );
  });

  it("drops the groups block when neither view has the year", () => {
    const analysis = buildIdhAnalise(
      panel({ ...PERNAMBUCO, sexo: [], cor: [] }),
    );

    expect(analysis?.blocks.map(({ title }) => title)).toEqual([
      "Panorama",
      "Desigualdade de renda",
    ]);
  });

  // O /demo/idh-powerbi ainda mostra a média dos estados, que não é um IDH.
  it("returns null without a state or without data in the year", () => {
    expect(buildIdhAnalise(panel(PERNAMBUCO, { uf: "" }))).toBeNull();
    expect(buildIdhAnalise(panel(PERNAMBUCO, { ano: 2015 }))).toBeNull();
  });

  it("puts the state and the year in the footnote", () => {
    expect(buildIdhAnalise(panel(PERNAMBUCO))?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Pernambuco · 2021.",
    );
  });
});
