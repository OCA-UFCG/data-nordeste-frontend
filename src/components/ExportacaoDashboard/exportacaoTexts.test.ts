import { describe, expect, it } from "vitest";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_SAIBA_MAIS_PARAGRAPHS,
  EXPORTACAO_SAIBA_MAIS_TITLE,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";

// Cada parágrafo do ⓘ como texto corrido, sem a marcação.
const paragraphs = (info: ProtoInfoText) =>
  typeof info === "string"
    ? [info]
    : info.map((runs) =>
        runs
          .map((run) =>
            typeof run === "string" ? run : run.bold ?? run.italic,
          )
          .join(""),
      );

// O termo em negrito do ⓘ, com o "Free" em itálico dentro dele.
const FOB_TERMO = [
  { bold: "valor líquido " },
  { bold: "Free", italic: true },
  { bold: " on Board (FOB)" },
];

const DOMICILIO =
  "A atribuição geográfica das exportações considera o domicílio fiscal da empresa exportadora, que não corresponde necessariamente ao local de produção das mercadorias.";

describe("textos da exportação", () => {
  // Feedback dos painéis (12/2026): título curto, como na imunização.
  it("chama a seção de Saiba mais", () => {
    expect(EXPORTACAO_SAIBA_MAIS_TITLE).toBe("Saiba mais");
  });

  // Feedback dos painéis (12/2026): o big number do peso (abas Geral e
  // Produto) deixa o "Quilograma líquido exportado (Kg)".
  it("chama o big number do peso de Peso líquido das exportações", () => {
    expect(EXPORTACAO_CARD_TITLES.kg).toBe("Peso líquido das exportações");
  });
});

// Feedback de conteúdo da aba Geral (12/2026): os ⓘ ganham o texto da equipe,
// com os termos em negrito e o "Free" em itálico.
describe("ⓘ da aba Geral", () => {
  it("big number do valor: o termo FOB e o domicílio fiscal", () => {
    expect(EXPORTACAO_INFO.fobGeral[0].slice(0, 4)).toEqual([
      "O ",
      ...FOB_TERMO,
    ]);
    expect(paragraphs(EXPORTACAO_INFO.fobGeral)).toEqual([
      "O valor líquido Free on Board (FOB), expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas no mês de referência, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
      DOMICILIO,
    ]);
  });

  it("big number do peso: o peso líquido total em kg", () => {
    expect(EXPORTACAO_INFO.kgGeral[0][0]).toEqual({
      bold: "Peso líquido total",
    });
    expect(paragraphs(EXPORTACAO_INFO.kgGeral)).toEqual([
      "Peso líquido total das mercadorias exportadas no mês de referência, expresso em quilogramas (kg), sem considerar o peso das embalagens e dos demais materiais utilizados no acondicionamento e transporte das mercadorias.",
    ]);
  });

  it("dinâmica temporal: o termo FOB e o domicílio fiscal", () => {
    expect(EXPORTACAO_INFO.serieAnual[0].slice(1, 4)).toEqual(FOB_TERMO);
    expect(paragraphs(EXPORTACAO_INFO.serieAnual)).toEqual([
      "Dinâmica temporal do valor líquido Free on Board (FOB), expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas no mês de referência, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
      DOMICILIO,
    ]);
  });

  it("estados: a ordem decrescente e o domicílio fiscal", () => {
    const [primeiro, segundo] = paragraphs(EXPORTACAO_INFO.estados);

    expect(EXPORTACAO_INFO.estados[0][1]).toEqual({
      bold: "Free",
      italic: true,
    });
    expect(primeiro).toMatch(
      /^Valor líquido Free on Board \(FOB\), expresso em dólares americanos \(US\$\), corresponde ao valor das mercadorias exportadas por cada estado/,
    );
    expect(primeiro).toMatch(/Os estados são ordenados de forma decrescente/);
    expect(segundo).toMatch(/^A atribuição geográfica das exportações/);
  });

  it("seções por valor: o FOB, o SH e a ordem", () => {
    const texto = paragraphs(EXPORTACAO_INFO.secoesFob);

    expect(texto).toHaveLength(3);
    expect(texto[1]).toMatch(/^O SH é uma nomenclatura internacional/);
    expect(texto[2]).toMatch(
      /^As seções são ordenadas de forma decrescente pelo valor FOB/,
    );
    expect(texto[2]).toMatch(/domicílio fiscal da empresa exportadora/);
  });

  it("seções por peso: o peso líquido, o SH e a ordem", () => {
    const texto = paragraphs(EXPORTACAO_INFO.secoesKg);

    expect(EXPORTACAO_INFO.secoesKg[0][0]).toEqual({
      bold: "Peso líquido das mercadorias exportadas",
    });
    expect(texto).toHaveLength(3);
    expect(texto[0]).toMatch(/sem incluir suas embalagens\.$/);
    expect(texto[2]).toMatch(
      /^As seções são ordenadas de forma decrescente pelo peso líquido exportado/,
    );
  });
});

// Os trechos em itálico de um texto rico, em todas as abas.
const italicos = (info: ProtoInfoText) =>
  typeof info === "string"
    ? []
    : info
        .flat()
        .flatMap((run) =>
          typeof run !== "string" &&
          (run.italic === true || run.bold === undefined)
            ? [run.bold ?? run.italic]
            : [],
        );

// Feedback de conteúdo (12/2026): o "Free" de "Free on Board" sempre em
// itálico, também fora da aba Geral.
describe("Free em itálico nas outras abas", () => {
  it("ⓘ do mapa da aba Mercado", () => {
    expect(EXPORTACAO_INFO.mapa[0].slice(1, 4)).toEqual(FOB_TERMO);
  });

  it("parágrafo do Saiba mais", () => {
    const indicadores = EXPORTACAO_SAIBA_MAIS_PARAGRAPHS[3];

    expect(typeof indicadores).not.toBe("string");
    expect(italicos([indicadores as never])).toEqual(["Free"]);
    expect(paragraphs([indicadores as never])[0]).toMatch(
      /O valor FOB \(Free on Board\) representa o valor da mercadoria/,
    );
  });
});
