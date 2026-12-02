import { describe, expect, it } from "vitest";
import {
  buildLixoAnalise,
  describeEstados,
  describeEvolucao,
  describeMunicipios,
  describePanorama,
  describeSemColeta,
} from "@/features/panels/lixo/lixoAnalise";
import {
  toLixoContagem,
  type LixoMunicipio,
} from "@/features/panels/lixo/lixoPanel";

// Nordeste em 2022 no gamma (01/12/2026).
const TOTAIS = toLixoContagem({
  total: 18_794_816,
  coletado: 14_023_339,
  cacamba: 1_632_191,
  queimado: 2_748_740,
  enterrado: 52_366,
  jogado: 279_630,
  outro: 58_550,
});

const municipio = (code: string, total: number, coleta: number) => ({
  code,
  name: code,
  ...toLixoContagem({
    total,
    coletado: coleta,
    cacamba: 0,
    queimado: total - coleta,
    enterrado: 0,
    jogado: 0,
    outro: 0,
  }),
});

describe("describePanorama", () => {
  it("repete o texto do Power BI com os números do recorte", () => {
    expect(describePanorama(TOTAIS, "Nordeste · 2022")).toBe(
      "No recorte Nordeste · 2022, 83,3% dos 18.794.816 domicílios tinham lixo coletado por serviço de limpeza ou depositado em caçamba. 1,5% tinham lixo jogado em terreno baldio, encosta ou área pública.",
    );
  });

  it("sem domicílios não há texto", () => {
    expect(describePanorama(toLixoContagem(), "Nordeste · 2022")).toBeNull();
  });
});

describe("describeEvolucao", () => {
  it("compara o primeiro e o último censo em pontos percentuais", () => {
    expect(
      describeEvolucao([
        { ano: 2010, percentual: 75 },
        { ano: 2022, percentual: 83.3 },
      ]),
    ).toBe(
      "Entre 2010 e 2022, os domicílios com coleta passaram de 75,0% para 83,3% (+8,3 p.p.).",
    );
  });

  it("com um censo só não há texto", () => {
    expect(describeEvolucao([{ ano: 2022, percentual: 83.3 }])).toBeNull();
  });
});

describe("describeSemColeta", () => {
  it("aponta o destino mais comum fora da coleta", () => {
    expect(describeSemColeta(TOTAIS)).toBe(
      "Fora da coleta, o destino mais comum é queimado na propriedade: 14,6% dos domicílios.",
    );
  });
});

describe("describeEstados", () => {
  it("cita o maior e o menor percentual com coleta", () => {
    expect(
      describeEstados([
        { sigla: "MA", nome: "Maranhão", percentual: 70.1 },
        { sigla: "PE", nome: "Pernambuco", percentual: 90.2 },
      ]),
    ).toBe(
      "Maior percentual com coleta: Pernambuco (90,2%). Menor: Maranhão (70,1%).",
    );
  });
});

describe("describeMunicipios", () => {
  it("conta os municípios com coleta em menos da metade dos domicílios", () => {
    const municipios: LixoMunicipio[] = [
      municipio("a", 100, 40),
      municipio("b", 100, 60),
      municipio("c", 100, 49),
    ];

    expect(describeMunicipios(municipios)).toBe(
      "2 dos 3 municípios têm coleta em menos da metade dos domicílios.",
    );
  });

  it("com um município só não há o que contar", () => {
    expect(describeMunicipios([municipio("a", 100, 40)])).toBeNull();
  });
});

describe("buildLixoAnalise", () => {
  it("monta os blocos que têm texto e a nota dos filtros", () => {
    const analise = buildLixoAnalise(
      { totais: TOTAIS, serie: [], estados: [], porMunicipio: [] },
      "Nordeste · 2022",
    );

    expect(analise?.blocks.map(({ title }) => title)).toEqual([
      "Panorama",
      "Sem coleta",
    ]);
    expect(analise?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2022.",
    );
  });
});
