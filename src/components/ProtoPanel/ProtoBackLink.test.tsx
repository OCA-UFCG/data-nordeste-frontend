import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProtoBackLink } from "./ProtoBackLink";

const back = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ back }) }));

const clickBack = async (canGoBack: boolean) => {
  vi.stubGlobal("navigation", { canGoBack });
  render(<ProtoBackLink />);
  const link = screen.getByRole("link", { name: "Voltar" });

  link.addEventListener("click", (event) => event.preventDefault());
  await userEvent.click(link);
};

describe("ProtoBackLink", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    back.mockClear();
  });

  // Regressão (16/12/2026): a navegação interna não atualiza document.referrer,
  // e o "Voltar" levava a /explore em vez da página do tema.
  it("volta à página anterior do portal mesmo sem referrer", async () => {
    expect(document.referrer).toBe("");
    await clickBack(true);
    expect(back).toHaveBeenCalledOnce();
  });

  it("segue para /explore quando o painel foi aberto direto", async () => {
    await clickBack(false);
    expect(back).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      "/explore",
    );
  });
});
