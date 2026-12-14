import { describe, expect, it } from "vitest";

import {
  stateLabelsFor,
  withLightOnDark,
} from "@/features/panelMap/stateLabels";

const ufsOf = (area: Parameters<typeof stateLabelsFor>[0]) =>
  stateLabelsFor(area).map((label) => label.uf);

describe("stateLabelsFor", () => {
  it("nordeste mostra só as 9 siglas do Nordeste", () => {
    expect(ufsOf("nordeste")).toEqual([
      "MA",
      "PI",
      "CE",
      "RN",
      "PB",
      "PE",
      "AL",
      "SE",
      "BA",
    ]);
  });

  // MG e ES entram quando a área sai do Nordeste (Sudene tem municípios neles).
  it("sudene acrescenta MG e ES às 9 do Nordeste", () => {
    const ufs = ufsOf("sudene");

    expect(ufs).toHaveLength(11);
    expect(ufs).toEqual(expect.arrayContaining(["MG", "ES"]));
  });

  it("devolve uma cópia: alterar o resultado não muda a tabela", () => {
    stateLabelsFor("nordeste").pop();

    expect(ufsOf("nordeste")).toHaveLength(9);
  });
});

describe("withLightOnDark", () => {
  const colorOf = (uf: string) =>
    ({ BA: "#512522", PI: "#EBCDBD" })[uf] ?? null;

  it("clareia a sigla sobre estado escuro", () => {
    const labels = withLightOnDark(stateLabelsFor("nordeste"), colorOf);

    expect(labels.find((label) => label.uf === "BA")?.light).toBe(true);
  });

  it("mantém escura a sigla sobre estado claro ou sem cor", () => {
    const labels = withLightOnDark(stateLabelsFor("nordeste"), colorOf);

    expect(labels.find((label) => label.uf === "PI")?.light).toBeUndefined();
    expect(labels.find((label) => label.uf === "CE")?.light).toBeUndefined();
  });
});
