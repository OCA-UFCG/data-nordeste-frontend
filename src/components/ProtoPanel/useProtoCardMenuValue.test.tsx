import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import type { TerritorialSelection } from "@/features/panels/territorialOptions";

const DATA: TerritorialSelection = {
  filters: { ano: 2022, area: "nordeste", uf: ["PE"] },
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  municipios: [],
};

const PANEL = {
  range: { first: 2000, last: 2022 },
  icon: "ecoLeaf" as const,
  tone: "aridez" as const,
  imageSource: "Fonte: teste",
  macroTheme: "Meio Ambiente",
};

describe("useProtoCardMenuValue", () => {
  it("monta o link e os chips com os filtros territoriais", () => {
    const { result } = renderHook(() =>
      useProtoCardMenuValue(DATA, "/demo/x", null, PANEL),
    );

    expect(result.current.share.path).toBe("/demo/x?uf=PE");
    expect(result.current.share.chips[0]).toBe("Ano: 2022");
  });

  it("aceita a busca do painel e põe os chips extras depois dos de lugar", () => {
    const { result } = renderHook(() =>
      useProtoCardMenuValue(DATA, "/demo/x", null, {
        ...PANEL,
        search: "?esfera=Federal",
        extraChips: ["Esfera: Federal"],
      }),
    );

    expect(result.current.share.path).toBe("/demo/x?esfera=Federal");
    expect(result.current.share.chips.at(-1)).toBe("Esfera: Federal");
    expect(result.current.share.chips[0]).toBe("Ano: 2022");
  });
});
