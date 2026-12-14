import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProtoTooltip } from "@/components/ProtoPanel/ProtoTooltip";

describe("ProtoTooltip", () => {
  // Feedback dos painéis (12/2026): "$176,62 Mi" quebrava em "$176,62" e
  // "Mi". O valor não quebra; a caixa cresce na horizontal até 320 px.
  it("keeps the value on one line and lets the box grow sideways", () => {
    render(
      <ProtoTooltip
        at={{ x: 10, y: 10 }}
        title="Pernambuco"
        rows={[
          {
            color: "#f00",
            label: "Valor líquido FOB (US$)",
            value: "$159,50 Mi",
          },
        ]}
      />,
    );

    expect(screen.getByText("$159,50 Mi")).toHaveClass("whitespace-nowrap");
    expect(screen.getByRole("tooltip")).toHaveClass("max-w-[320px]");
  });
});
