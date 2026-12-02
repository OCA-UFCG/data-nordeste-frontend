import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";

describe("ProtoPanelFooter", () => {
  it("shows the data source above the catalog button", () => {
    render(
      <ProtoPanelFooter source="Fonte dos dados: IBGE." catalogHref={null} />,
    );

    expect(screen.getByText("Fonte dos dados: IBGE.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Acessar o catálogo de dados" }),
    ).toHaveAttribute("href", "/catalog");
  });

  it("leaves the source line out when the panel has none", () => {
    const { container } = render(
      <ProtoPanelFooter catalogHref="/catalog?category=educacao" />,
    );

    expect(container.querySelector("p")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Acessar o catálogo de dados" }),
    ).toHaveAttribute("href", "/catalog?category=educacao");
  });
});
