import { describe, expect, it } from "vitest";
import {
  ucLegenda,
  ucNomeCurto,
  ucOpcoesRotuladas,
  ucRotuloCurto,
  ucSigla,
} from "@/features/panels/conservacao/conservacaoUnidadeNome";

const APA = "Área de Proteção Ambiental";

// Nomes reais de `meio_ucs.vw_ucs` (gamma, 02/12/2026), inclusive as grafias
// que não começam exatamente pela categoria.
describe("ucNomeCurto", () => {
  it.each([
    ["Área de Proteção Ambiental Aldeia-Beberibe", APA, "Aldeia-Beberibe"],
    ["Area de Proteção Ambiental de Jenipabu", APA, "Jenipabu"],
    [
      "Arie Mangue de Santa Teresa",
      "Área de Relevante Interesse Ecológico",
      "Mangue de Santa Teresa",
    ],
    [
      "Reserva Particular de Patrimônio Natural Quizanga",
      "Reserva Particular do Patrimônio Natural",
      "Quizanga",
    ],
    ["Parque Estadual Alto do Cariri", "Parque", "Alto do Cariri"],
    ["Floresta Municipal Mata do Ronca", "Floresta", "Mata do Ronca"],
    [
      "Reserva Estadual de Desenvolvimento Sustentável Veredas do Acari",
      "Reserva de Desenvolvimento Sustentável",
      "Veredas do Acari",
    ],
    ["Estação Ecologica Bita e Utinga", "Estação Ecológica", "Bita e Utinga"],
    [
      "Área de Proteção Ambiental da Foz do Rio das Preguiças - Pequenos Lençóis - Região Lagunar Adjacente",
      APA,
      "Foz do Rio das Preguiças - Pequenos Lençóis - Região Lagunar Adjacente",
    ],
    ["Mata do Junco", "Refúgio de Vida Silvestre", "Mata do Junco"],

    // A esfera depois da categoria também sai.
    [
      "Reserva de Desenvolvimento Sustentável Estadual Ponta do Tubarão",
      "Reserva de Desenvolvimento Sustentável",
      "Ponta do Tubarão",
    ],
    [
      "Monumento Natural Estadual Várzea do Lageado e Serra do Raio",
      "Monumento Natural",
      "Várzea do Lageado e Serra do Raio",
    ],

    // "Municipal Natural" (a ordem do banco) e o "Rppn" repetido no nome.
    ["Parque Municipal Natural da Boa Esperança", "Parque", "Boa Esperança"],
    [
      "Reserva Particular do Patrimônio Natural Rppn Quizanga",
      "Reserva Particular do Patrimônio Natural",
      "Quizanga",
    ],
    [
      "Reserva Particular do Patrimônio Natural Rppn-Pedra D'Ántas",
      "Reserva Particular do Patrimônio Natural",
      "Pedra D'Ántas",
    ],
    [
      "Reserva Particular do Patrimônio Natural Rppn do Benendito",
      "Reserva Particular do Patrimônio Natural",
      "Benendito",
    ],

    // O adjetivo é parte do tipo ("Parque Nacional Marinho"): fica o nome
    // inteiro, e não "Marinho dos Abrolhos" nem "Botânico do Ceará".
    [
      "Parque Nacional Marinho dos Abrolhos",
      "Parque",
      "Parque Nacional Marinho dos Abrolhos",
    ],
    [
      "Parque Estadual Botânico do Ceará",
      "Parque",
      "Parque Estadual Botânico do Ceará",
    ],

    // O corte cairia numa conjunção ("e Histórico…"): fica o nome inteiro.
    [
      "Parque Nacional e Histórico do Monte Pascoal",
      "Parque",
      "Parque Nacional e Histórico do Monte Pascoal",
    ],
  ])("shortens %j", (nome, categoria, curto) => {
    expect(ucNomeCurto(nome, categoria)).toBe(curto);
  });
});

describe("ucSigla", () => {
  it.each([
    [APA, "APA"],
    ["Área de Relevante Interesse Ecológico", "ARIE"],
    ["Reserva Particular do Patrimônio Natural", "RPPN"],
    ["Refúgio de Vida Silvestre", "REVIS"],
    ["Monumento Natural", "MONA"],
    ["Estação Ecológica", "ESEC"],
    ["Reserva Extrativista", "RESEX"],
    ["Reserva Biológica", "REBIO"],
    ["Reserva de Desenvolvimento Sustentável", "RDS"],
  ])("abbreviates %j as %j", (categoria, sigla) => {
    expect(ucSigla(categoria)).toBe(sigla);
  });

  // "PE" (Parque Estadual) se confundiria com Pernambuco.
  it.each(["Parque", "Floresta"])("has no abbreviation for %j", (categoria) => {
    expect(ucSigla(categoria)).toBeNull();
  });
});

describe("ucRotuloCurto", () => {
  it("joins the abbreviation and the short name", () => {
    expect(
      ucRotuloCurto({
        nome: "Área de Proteção Ambiental Aldeia-Beberibe",
        categoria: APA,
      }),
    ).toBe("APA Aldeia-Beberibe");
  });

  it("does not repeat the category when the name has no short form", () => {
    expect(
      ucRotuloCurto({
        nome: "Refúgio Estadual de Vida Silvestre Rio Pandeiros",
        categoria: "Refúgio de Vida Silvestre",
      }),
    ).toBe("Refúgio Estadual de Vida Silvestre Rio Pandeiros");
  });

  it("keeps the full name without an abbreviation", () => {
    expect(
      ucRotuloCurto({
        nome: "Parque Estadual Alto do Cariri",
        categoria: "Parque",
      }),
    ).toBe("Parque Estadual Alto do Cariri");
  });
});

describe("ucLegenda", () => {
  it("joins the short name and the source", () => {
    expect(
      ucLegenda(
        { nome: "Área de Proteção Ambiental Aldeia-Beberibe", categoria: APA },
        "CNUC ago/2026",
      ),
    ).toBe("Aldeia-Beberibe · CNUC ago/2026");
  });

  // Carregando ou com erro não há UC: nada de " · CNUC ago/2026" solto.
  it("has no caption without a unit name", () => {
    expect(
      ucLegenda({ nome: "", categoria: "" }, "CNUC ago/2026"),
    ).toBeUndefined();
  });
});

describe("ucOpcoesRotuladas", () => {
  it("tells repeated names apart by the CNUC code", () => {
    const boaVista =
      "Reserva Particular do Patrimônio Natural Fazenda Boa Vista";

    expect(
      ucOpcoesRotuladas([
        { cdCnuc: "1389", nome: boaVista },
        { cdCnuc: "1391", nome: boaVista },
        {
          cdCnuc: "261928",
          nome: "Área de Proteção Ambiental Aldeia-Beberibe",
        },
      ]),
    ).toEqual([
      { value: "1389", label: `${boaVista} (CNUC 1389)` },
      { value: "1391", label: `${boaVista} (CNUC 1391)` },
      { value: "261928", label: "Área de Proteção Ambiental Aldeia-Beberibe" },
    ]);
  });
});
