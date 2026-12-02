import { describe, expect, it } from "vitest";
import {
  fatiasDeMercado,
  topGrupos,
  valoresMedios,
} from "@/features/panels/exportacao/exportacaoRanking";

const GRUPOS = [
  { nome: "Soja", fob: 100, kg: 400 },
  { nome: "Ouro", fob: 300, kg: 0.01 },
  { nome: "Sal", fob: 0, kg: 900 },
  { nome: "Celulose", fob: 100, kg: 200 },
];

describe("topGrupos", () => {
  it("ordena pelo campo, desempata pelo nome e tira os zeros", () => {
    expect(topGrupos(GRUPOS, "fob", 3).map((grupo) => grupo.nome)).toEqual([
      "Ouro",
      "Celulose",
      "Soja",
    ]);
    expect(topGrupos(GRUPOS, "kg", 2).map((grupo) => grupo.nome)).toEqual([
      "Sal",
      "Soja",
    ]);
  });
});

describe("valoresMedios", () => {
  it("divide a soma do valor pela soma do peso, como o Power BI", () => {
    expect(valoresMedios(GRUPOS, 2)).toEqual([
      { nome: "Ouro", valor: 30_000 },
      { nome: "Celulose", valor: 0.5 },
    ]);
  });

  it("deixa de fora produto sem peso ou sem valor", () => {
    expect(valoresMedios([{ nome: "Sal", fob: 0, kg: 10 }], 15)).toEqual([]);
  });
});

describe("fatiasDeMercado", () => {
  const LINHAS = [
    { sigla: "BA", nome: "Bahia", ano: 2025, fob: 60 },
    { sigla: "CE", nome: "Ceará", ano: 2025, fob: 40 },
    { sigla: "BA", nome: "Bahia", ano: 2026, fob: 30 },
    { sigla: "CE", nome: "Ceará", ano: 2026, fob: 70 },
    { sigla: "PI", nome: "Piauí", ano: 2026, fob: 0 },
  ];

  it("dá a parte de cada estado no total da área em cada ano", () => {
    const [primeiro, segundo] = fatiasDeMercado(LINHAS, [2025, 2026]);

    expect(primeiro).toEqual({
      sigla: "CE",
      nome: "Ceará",
      partes: { 2025: 40, 2026: 70 },
    });
    expect(segundo.partes).toEqual({ 2025: 60, 2026: 30 });
  });

  it("deixa null o ano em que o estado não exportou", () => {
    const piaui = fatiasDeMercado(LINHAS, [2010, 2025, 2026]).find(
      (estado) => estado.sigla === "PI",
    );

    expect(piaui?.partes).toEqual({ 2010: null, 2025: null, 2026: 0 });
  });
});
