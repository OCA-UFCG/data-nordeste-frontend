import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  InovaDetalheDialog,
  larguraBarra,
} from "@/components/InovaCulturaDashboard/InovaDetalheDialog";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import type { InovaDetalheItem } from "@/features/panels/inovaCultura/inovaCulturaSelectors";

const ITENS: InovaDetalheItem[] = [
  {
    nome: "Tecnologias e mídias interativas",
    inscritos: 53,
    habilitados: 18,
    selecionados: 5,
  },
  {
    nome: "Audiovisual e sua indústria",
    inscritos: 33,
    habilitados: 13,
    selecionados: 2,
  },
];

const renderDialog = (onOpenChange = vi.fn()) =>
  render(
    <InovaDetalheDialog
      open
      onOpenChange={onOpenChange}
      titulo="Seleção por categoria"
      subtitulo="Área da Sudene"
      itens={ITENS}
    />,
  );

describe("larguraBarra", () => {
  it("dá piso de 4 px a um valor pequeno e zero a um valor nulo", () => {
    expect(larguraBarra(1, 100)).toBe("max(4px, 1%)");
    expect(larguraBarra(0, 100)).toBe("0");
  });
});

describe("InovaDetalheDialog", () => {
  beforeEach(stubPanelBrowserApis);

  it("mostra cada item com suas três contagens", () => {
    renderDialog();

    expect(
      screen.getByRole("heading", { name: "Tecnologias e mídias interativas" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Audiovisual e sua indústria")).toBeInTheDocument();
    expect(screen.getAllByText("inscritos")).toHaveLength(2);
    expect(screen.getAllByText("habilitados")).toHaveLength(2);
    expect(screen.getByText("53")).toBeInTheDocument();
  });

  it("chama onOpenChange(false) pelo botão fechar", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderDialog(onOpenChange);

    await user.click(screen.getByRole("button", { name: "Fechar" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("chama onOpenChange(false) com Esc", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderDialog(onOpenChange);

    await user.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
