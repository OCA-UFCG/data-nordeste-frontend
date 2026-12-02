import { describe, expect, it } from "vitest";

import { stateLabelsFor } from "@/features/panelMap/stateLabels";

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
