import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProtoTooltip } from "@/components/ProtoPanel/ProtoTooltip";

const renderSaldo = () =>
  render(
    <ProtoTooltip
      at={{ x: 10, y: 10 }}
      title="2021"
      rows={[
        {
          color: "#f2761c",
          label: "Saldo da balança comercial",
          value: "−$4,35 Bi",
        },
      ]}
    />,
  );

describe("ProtoTooltip", () => {
  // Regressão (revisão de conteúdo, 11/12/2026): na balança, "Bi" caía para a
  // linha de baixo de "−$4,35".
  it("keeps the value and its unit on one line", () => {
    renderSaldo();

    expect(screen.getByText("−$4,35 Bi")).toHaveClass("whitespace-nowrap");
  });

  it("lets the box grow up to 280 px for long labels", () => {
    renderSaldo();

    expect(screen.getByRole("tooltip")).toHaveClass("max-w-[280px]");
  });
});
