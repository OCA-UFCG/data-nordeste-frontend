import { Children, isValidElement, type ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { PibPageFrame } from "@/components/PibDashboard/PibPageFrame";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

type FrameElement = ReactElement<{ children: ReactElement[] }>;

// A capa usa o roteador do App Router; basta ler a árvore que a moldura monta.
const findSaibaMais = (frame: FrameElement) =>
  Children.toArray(frame.props.children).find(
    (child) => isValidElement(child) && child.type === ProtoSaibaMais,
  ) as ReactElement<{ alwaysOpen?: boolean }> | undefined;

describe("PibPageFrame", () => {
  it("abre o Saiba mais inteiro, sem Ler mais, como nos demais painéis", () => {
    const frame = PibPageFrame({
      macroTheme: "Economia e Renda",
      lead: "Lead do PIB",
      children: null,
    }) as FrameElement;

    expect(findSaibaMais(frame)?.props.alwaysOpen).toBe(true);
  });
});
