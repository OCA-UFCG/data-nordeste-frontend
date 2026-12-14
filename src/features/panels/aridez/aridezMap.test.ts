import { describe, expect, it } from "vitest";
import {
  aridezClassCounts,
  aridezClassMembers,
  aridezMapValues,
  aridezStateShares,
  aridezTooltipDetails,
} from "@/features/panels/aridez/aridezMap";
import type { AridezMunicipio } from "@/features/panels/aridez/aridezPanel";

const town = (
  cdMun: string,
  arido: number,
  semiarido: number,
  subumido: number,
  umido: number,
  uf = "PE",
): AridezMunicipio => ({
  cdMun,
  uf,
  nome: cdMun,
  areas: { arido, semiarido, subumido, umido },
});

describe("aridezMapValues", () => {
  it("maps each municipality code to its ASD share of the classified area", () => {
    const values = aridezMapValues([
      town("1", 10, 20, 10, 60),
      town("2", 0, 0, 0, 100),
    ]);

    expect(values.get("1")).toBeCloseTo(40);
    expect(values.get("2")).toBe(0);
    expect(values.size).toBe(2);
  });

  it("distinguishes unclassified area from a classified 0% ASD", () => {
    const missing = town("3", 0, 0, 0, 0);
    missing.areas.semDados = 12;
    expect(aridezMapValues([missing]).has("3")).toBe(false);
  });

  it("is empty without municipalities", () => {
    expect(aridezMapValues([]).size).toBe(0);
  });
});

describe("aridezClassMembers", () => {
  it("puts a municipality in every class it has area in, not only the largest", () => {
    const members = aridezClassMembers([
      town("1", 76, 24, 0, 0),
      town("2", 0, 30, 20, 10),
      town("3", 0, 0, 0, 5),
    ]);

    expect([...members]).toEqual([
      [2, ["1"]],
      [3, ["1", "2"]],
      [4, ["2"]],
      [5, ["2", "3"]],
    ]);
  });

  it("leaves out classes without area and municipalities without classified area", () => {
    const members = aridezClassMembers([
      town("1", 0, 9, 0, 0),
      town("2", 0, 0, 0, 0),
    ]);

    expect([...members]).toEqual([[3, ["1"]]]);
  });
});

describe("aridezClassCounts", () => {
  it("counts every municipality that has area in each class", () => {
    const counts = aridezClassCounts([
      town("1", 76, 24, 0, 0),
      town("2", 0, 30, 20, 10),
      town("3", 0, 10, 60, 10),
      town("4", 0, 0, 0, 5),
    ]);

    expect(counts.get(2)).toBe(1);
    expect(counts.get(3)).toBe(3);
    expect(counts.get(4)).toBe(2);
    expect(counts.get(5)).toBe(3);
  });

  it("can add up to more than the number of municipalities", () => {
    const counts = aridezClassCounts([town("1", 10, 10, 10, 10)]);

    expect([...counts.values()].reduce((sum, n) => sum + n, 0)).toBe(4);
  });

  it("uses the numeric dn_uni code of the class as key", () => {
    expect([...aridezClassCounts([town("1", 0, 9, 0, 0)]).keys()]).toEqual([3]);
  });
});

describe("aridezStateShares", () => {
  it("gives each state the ASD share of its summed classified area", () => {
    // PE: (100 + 0) de (100 + 900) = 10%. A média dos % seria (100 + 0) / 2 = 50.
    const shares = aridezStateShares([
      town("1", 0, 100, 0, 0, "PE"),
      town("2", 0, 0, 0, 900, "PE"),
      town("3", 10, 0, 10, 20, "PB"),
    ]);

    expect(shares.get("PE")).toBeCloseTo(10);
    expect(shares.get("PB")).toBeCloseTo(50);
  });

  it("counts every ASD class (arid, semiarid and dry subhumid), not the humid", () => {
    const shares = aridezStateShares([town("1", 1, 1, 1, 1, "CE")]);

    expect(shares.get("CE")).toBeCloseTo(75);
  });

  it("leaves out a state without classified area", () => {
    expect(aridezStateShares([town("1", 0, 0, 0, 0, "RN")]).has("RN")).toBe(
      false,
    );
  });
});

describe("aridezTooltipDetails", () => {
  it("lists the share of each class of the municipality, in class order", () => {
    const { feature } = aridezTooltipDetails([town("1", 10, 20, 10, 60)]);

    expect(feature.get("1")).toEqual([
      "Percentual de área árida: 10,00%",
      "Percentual de área semiárida: 20,00%",
      "Percentual de área subúmida seca: 10,00%",
      "Percentual de área úmida: 60,00%",
    ]);
  });

  it("leaves out a class without area", () => {
    const { feature } = aridezTooltipDetails([town("2", 0, 0, 0, 100)]);

    expect(feature.get("2")).toEqual(["Percentual de área úmida: 100,00%"]);
  });

  it("leaves out a class whose share rounds to 0,00%", () => {
    // Árido: 3 de 100.000 km² = 0,003%, que o formato de 2 casas mostra 0,00%.
    const { feature } = aridezTooltipDetails([town("4", 3, 0, 0, 99_997)]);

    expect(feature.get("4")).toEqual(["Percentual de área úmida: 100,00%"]);
  });

  it("keeps the smallest share the format can show", () => {
    // Árido: 1 de 10.000 km² = 0,01%.
    const { feature } = aridezTooltipDetails([town("5", 1, 0, 0, 9_999)]);

    expect(feature.get("5")).toEqual([
      "Percentual de área árida: 0,01%",
      "Percentual de área úmida: 99,99%",
    ]);
  });

  it("gives a municipality without classified area no lines", () => {
    const { feature } = aridezTooltipDetails([town("3", 0, 0, 0, 0)]);

    expect(feature.get("3")).toEqual([]);
  });

  it("gives each state the class shares of its summed areas, not the mean", () => {
    // PE: semiárido (100 + 0) de (100 + 900) = 10%. A média seria 50%.
    const { state } = aridezTooltipDetails([
      town("1", 0, 100, 0, 0, "PE"),
      town("2", 0, 0, 0, 900, "PE"),
    ]);

    expect(state.get("PE")).toEqual([
      "Percentual de área semiárida: 10,00%",
      "Percentual de área úmida: 90,00%",
    ]);
  });
});
