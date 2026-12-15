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

// O termo em negrito do ⓘ, com "Free on Board" em itálico dentro dele, como no
// PDF da revisão de conteúdo.
const FOB_TERMO = [
  { bold: "valor líquido " },
  { bold: "Free on Board", italic: true },
  { bold: " (FOB)" },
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
    expect(EXPORTACAO_CARD_TITLES.kg).toBe("Peso líquido das exportações (Kg)");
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
    expect(EXPORTACAO_INFO.kgBigNumber[0][0]).toEqual({
      bold: "Peso líquido total",
    });
    expect(paragraphs(EXPORTACAO_INFO.kgBigNumber)).toEqual([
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
      bold: "Free on Board",
      italic: true,
    });
    expect(primeiro).toMatch(
      /^Valor líquido Free on Board \(FOB\), expresso em dólares americanos \(US\$\), corresponde ao valor das mercadorias exportadas por cada estado/,
    );
    expect(primeiro).toMatch(/Os estados são ordenados de forma decrescente/);

    // O PDF fecha o parágrafo com ponto.
    expect(segundo).toBe(DOMICILIO);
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

// Feedback de conteúdo (12/2026): "Free on Board" sempre em itálico, também
// fora da aba Geral.
describe("Free on Board em itálico nas outras abas", () => {
  it("ⓘ do mapa da aba Mercado, com o ponto final do PDF", () => {
    expect(EXPORTACAO_INFO.mapa[0].slice(1, 4)).toEqual(FOB_TERMO);
    expect(paragraphs(EXPORTACAO_INFO.mapa)[1]).toBe(DOMICILIO);
  });

  it("parágrafo do Saiba mais", () => {
    const indicadores = EXPORTACAO_SAIBA_MAIS_PARAGRAPHS[3];

    expect(typeof indicadores).not.toBe("string");
    expect(italicos([indicadores as never])).toEqual(["Free on Board"]);
    expect(paragraphs([indicadores as never])[0]).toMatch(
      /O valor FOB \(Free on Board\) representa o valor da mercadoria/,
    );
  });
});

// Feedback de conteúdo da aba Produto (12/2026), pontos 14 a 21.
describe("aba Produto", () => {
  it("big number do valor: mês e ano de referência e o domicílio fiscal", () => {
    expect(EXPORTACAO_INFO.fobProduto[0].slice(0, 4)).toEqual([
      "O ",
      ...FOB_TERMO,
    ]);
    expect(paragraphs(EXPORTACAO_INFO.fobProduto)).toEqual([
      "O valor líquido Free on Board (FOB), expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas no mês e ano de referência, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais.",
      DOMICILIO,
    ]);
  });

  it("dinâmica mensal: o FOB com o domicílio e a comparação entre meses", () => {
    expect(EXPORTACAO_INFO.serieMensal[0].slice(0, 4)).toEqual([
      "O ",
      ...FOB_TERMO,
    ]);
    expect(paragraphs(EXPORTACAO_INFO.serieMensal)).toEqual([
      `O valor líquido Free on Board (FOB), expresso em dólares americanos (US$), corresponde ao valor das mercadorias exportadas, considerando seu preço no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais. ${DOMICILIO}`,
      "A comparação entre os meses permite identificar as variações no valor das exportações ao longo do ano.",
    ]);
  });

  it("valor médio: o cálculo, a escala logarítmica e o domicílio", () => {
    const texto = paragraphs(EXPORTACAO_INFO.valorMedio);

    expect(EXPORTACAO_INFO.valorMedio[0].slice(0, 2)).toEqual([
      "O ",
      { bold: "valor médio das exportações por produto" },
    ]);
    expect(italicos(EXPORTACAO_INFO.valorMedio)).toEqual(["Free on Board"]);
    expect(texto).toHaveLength(3);
    expect(texto[0]).toMatch(/recorte geográfico selecionado\. Esse indicador/);
    expect(texto[0]).toMatch(/\(US\$\/kg\)\.$/);
    expect(texto[1]).toMatch(/escala logarítmica/);
    expect(texto[2]).toBe(DOMICILIO);
  });

  it("produtos por valor: o termo em negrito e o SH4", () => {
    expect(EXPORTACAO_INFO.produtosFob[0].slice(0, 5)).toEqual([
      "Os ",
      { bold: "produtos exportados por " },
      ...FOB_TERMO,
    ]);
    expect(paragraphs(EXPORTACAO_INFO.produtosFob)).toEqual([
      "Os produtos exportados por valor líquido Free on Board (FOB), considerando o mês, o ano e o recorte geográfico selecionados. Esses foram ordenados de forma decrescente pelo valor FOB, permitindo identificar aqueles com maior contribuição para o valor total das exportações.",
      `O valor FOB corresponde ao preço das mercadorias no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais. Os produtos foram classificados segundo as posições do Sistema Harmonizado (SH4). ${DOMICILIO}`,
    ]);
  });

  it("produtos por peso: o peso líquido, a ordem e o domicílio", () => {
    expect(paragraphs(EXPORTACAO_INFO.produtosKg)).toEqual([
      "Os produtos são apresentados por peso líquido exportado, expresso em quilogramas (kg), considerando o mês, o ano e o recorte geográfico selecionados. Os produtos são classificados segundo as posições do Sistema Harmonizado (SH4), sendo que o peso líquido corresponde ao peso das mercadorias exportadas, sem considerar o peso das embalagens.",
      "Os produtos foram ordenados de forma decrescente pelo peso líquido exportado, permitindo identificar aqueles com maior representatividade em termos de massa nas exportações.",
      DOMICILIO,
    ]);
  });

  it("o card de produtos por peso se chama Peso líquido das exportações", () => {
    expect(EXPORTACAO_CARD_TITLES.produtosKg).toBe(
      "Peso líquido das exportações (Kg)",
    );
  });
});

// Feedback de conteúdo da aba Mercado (12/2026), pontos 23 e 24.
describe("aba Mercado", () => {
  it("fatia de mercado: o percentual, o cálculo e as cores", () => {
    expect(EXPORTACAO_INFO.fatia[0].slice(0, 4)).toEqual([
      "Participação percentual de cada estado no ",
      ...FOB_TERMO,
    ]);
    expect(paragraphs(EXPORTACAO_INFO.fatia)).toEqual([
      "Participação percentual de cada estado no valor líquido Free on Board (FOB) total das exportações da área de interesse selecionada, considerando o mesmo mês de referência em cada ano disponível (2010 e a partir de 2020).",
      "O percentual é calculado dividindo-se o valor FOB das exportações de cada estado pelo valor FOB total das exportações da área de interesse, no respectivo mês e ano, e multiplicando-se o resultado por 100.",
      "As diferentes cores representam os anos analisados, permitindo identificar mudanças na participação de cada estado no valor total das exportações ao longo do tempo.",
    ]);
  });

  it("top 10 destinos: os dez países, a ordem e o domicílio", () => {
    expect(EXPORTACAO_INFO.destinos[0].slice(1, 4)).toEqual([
      { bold: "líquidos " },
      { bold: "Free on Board", italic: true },
      { bold: " (FOB)" },
    ]);
    expect(paragraphs(EXPORTACAO_INFO.destinos)).toEqual([
      "Os dez países de destino das exportações com os maiores valores líquidos Free on Board (FOB), expressos em dólares americanos (US$), considerando o mês, o ano e o recorte geográfico selecionados. Os países são ordenados de forma decrescente pelo valor FOB, permitindo identificar os principais mercados de destino das mercadorias exportadas.",
      `O valor FOB corresponde ao valor das mercadorias no ponto de embarque no país de origem, sem incluir os custos de frete e seguro internacionais. ${DOMICILIO}`,
    ]);
  });
});
