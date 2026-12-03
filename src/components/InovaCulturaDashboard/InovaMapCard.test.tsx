import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import {
  InovaMapCard,
  type InovaMapCardProps,
} from "@/components/InovaCulturaDashboard/InovaMapCard";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import { INOVA_INSCRITOS_CLASSES } from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import type { UfMapGeometry } from "@/features/panels/inovaCultura/ufMapGeometry";

const GEOMETRY: UfMapGeometry = {
  width: 600,
  height: 720,
  backdrop: "",
  ufs: [{ uf: "BA", nome: "Bahia", d: "M1 1L5 1Z", labelX: 100, labelY: 200 }],
};

const baseProps: InovaMapCardProps = {
  titulo: "Inscritos por estado",
  subtitulo: "Nordeste · 2026",
  info: "Quantos projetos foram inscritos em cada estado.",
  geometry: GEOMETRY,
  modo: "classes",
  valores: new Map([
    ["BA", 56],
    ["PI", 0],
  ]),
  classes: INOVA_INSCRITOS_CLASSES,
  destaque: null,
  rotuloValor: "Projetos inscritos",
  legendaBolhas: "Quanto maior o círculo, mais projetos inscritos",
  state: "ok",
  onRetry: () => {},
};

describe("InovaMapCard", () => {
  beforeEach(stubPanelBrowserApis);

  it("mostra o título e as faixas da legenda", () => {
    render(<InovaMapCard {...baseProps} />);

    expect(screen.getByText("Inscritos por estado")).toBeInTheDocument();
    expect(screen.getByText("Mais de 50")).toBeInTheDocument();
    expect(screen.getByText("Nenhum")).toBeInTheDocument();
  });

  it("mostra a legenda de bolhas no modo bolhas", () => {
    render(<InovaMapCard {...baseProps} modo="bolhas" />);

    expect(
      screen.getByText("Quanto maior o círculo, mais projetos inscritos"),
    ).toBeInTheDocument();
  });

  it("mostra aviso quando não há geometria", () => {
    render(<InovaMapCard {...baseProps} geometry={null} />);

    expect(
      screen.getByText("Mapa indisponível no momento."),
    ).toBeInTheDocument();
  });

  it("abre o mapa em tela cheia pelo botão", async () => {
    const user = userEvent.setup();
    render(<InovaMapCard {...baseProps} />);

    await user.click(
      screen.getByRole("button", { name: "Abrir mapa em tela cheia" }),
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("desabilita a tela cheia enquanto carrega", () => {
    render(<InovaMapCard {...baseProps} state="loading" />);

    expect(
      screen.getByRole("button", { name: "Abrir mapa em tela cheia" }),
    ).toBeDisabled();
  });
});
