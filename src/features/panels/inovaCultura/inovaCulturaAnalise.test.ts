import { describe, expect, it } from "vitest";
import { buildInovaCulturaAnalise } from "@/features/panels/inovaCultura/inovaCulturaAnalise";
import type { InovaTotais } from "@/features/panels/inovaCultura/inovaCulturaSelectors";

// Contagens do funil (260 → 74 → 11) e valores sem escala, como na view.
const TOTAIS: InovaTotais = {
  inscritos: 260,
  habilitados: 74,
  selecionados: 11,
  subvencao: 1_530_000,
  contrapartida: 153_000,
  valorTotal: 2_683_000,
  selecaoEntreHabilitados: (11 / 74) * 100,
};

describe("buildInovaCulturaAnalise", () => {
  it("segue o modelo com os reais por extenso", () => {
    const analise = buildInovaCulturaAnalise(TOTAIS, ["Estado: Todos"]);

    expect(analise?.blocks.map((block) => block.text)).toEqual([
      "No recorte selecionado, o número de propostas inscritas no edital Inova Cultura foi de 260. Na etapa de habilitação, o total foi de 74 e, na de seleção, de 11.",
      "O valor das subvenções aos projetos selecionados totalizou R$ 1,53 milhão, e o das contrapartidas, R$ 153,00 mil. O valor total dos projetos foi de R$ 2,68 milhões.",
    ]);
    expect(analise?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Estado: Todos.",
    );
  });

  it("não fala em R$ 0 quando o recorte não teve selecionado", () => {
    const analise = buildInovaCulturaAnalise(
      {
        ...TOTAIS,
        selecionados: 0,
        subvencao: 0,
        contrapartida: 0,
        valorTotal: 0,
      },
      ["Estado: Piauí"],
    );

    expect(analise?.blocks[1].text).toBe(
      "Nenhum projeto foi selecionado no recorte, por isso não há valores de subvenção nem de contrapartida.",
    );
  });

  it("some sem inscrição no recorte", () => {
    expect(
      buildInovaCulturaAnalise({ ...TOTAIS, inscritos: 0 }, ["Estado: Todos"]),
    ).toBeNull();
  });
});
