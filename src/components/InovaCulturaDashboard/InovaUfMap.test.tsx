import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  bolhaRaio,
  InovaUfMap,
  type InovaUfMapProps,
} from "@/components/InovaCulturaDashboard/InovaUfMap";
import { INOVA_INSCRITOS_CLASSES } from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import type { UfMapGeometry } from "@/features/panels/inovaCultura/ufMapGeometry";

const GEOMETRY: UfMapGeometry = {
  width: 600,
  height: 720,
  backdrop: "M0 0L10 0Z",
  ufs: [
    { uf: "BA", nome: "Bahia", d: "M1 1L5 1Z", labelX: 100, labelY: 200 },
    {
      uf: "RN",
      nome: "Rio Grande do Norte",
      d: "M2 2L6 2Z",
      labelX: 300,
      labelY: 100,
    },
    { uf: "PI", nome: "Piauí", d: "M3 3L7 3Z", labelX: 200, labelY: 300 },
  ],
};

const baseProps: InovaUfMapProps = {
  geometry: GEOMETRY,
  modo: "classes",
  valores: new Map([
    ["BA", 56],
    ["RN", 3],
  ]),
  classes: INOVA_INSCRITOS_CLASSES,
  destaque: null,
  rotuloValor: "Projetos inscritos",
  label: "Mapa: inscritos por estado",
};

describe("bolhaRaio", () => {
  it("dá o raio máximo ao maior valor e o mínimo ao zero", () => {
    expect(bolhaRaio(50, 50)).toBe(29);
    expect(bolhaRaio(0, 50)).toBe(7);
  });

  it("não divide por zero quando não há máximo", () => {
    expect(bolhaRaio(0, 0)).toBe(7);
  });
});

describe("InovaUfMap modo classes", () => {
  it("rotula cada UF só com a sigla, e usa fonte menor para RN", () => {
    render(<InovaUfMap {...baseProps} />);

    expect(screen.getByText("BA")).toBeInTheDocument();
    expect(screen.queryByText("BA 56")).not.toBeInTheDocument();
    expect(screen.getByText("RN").getAttribute("font-size")).toBe("12");
    expect(screen.getByText("BA").getAttribute("font-size")).toBe("15");
  });

  it("escreve o rótulo branco sobre faixa escura e preto sobre a clara", () => {
    render(<InovaUfMap {...baseProps} />);

    expect(screen.getByText("BA").getAttribute("fill")).toBe("#FFFFFF");
    expect(screen.getByText("RN").getAttribute("fill")).toBe("#1B1A1C");
  });

  it("abre a caixa com o estado e o valor ao passar o ponteiro na UF", () => {
    const { container } = render(<InovaUfMap {...baseProps} />);
    const bahia = container.querySelector('path[data-uf="BA"]');

    fireEvent.pointerMove(bahia as Element, { clientX: 40, clientY: 60 });
    const tooltip = screen.getByRole("tooltip");

    expect(tooltip).toHaveTextContent("Bahia");
    expect(tooltip).toHaveTextContent("Projetos inscritos");
    expect(tooltip).toHaveTextContent("56");

    fireEvent.pointerLeave(bahia as Element);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});

describe("InovaUfMap com projetos selecionados", () => {
  const projetos = new Map([
    [
      "BA",
      [
        {
          titulo: "Caleidoscópio Digital",
          categoria: "Livro, leitura, literatura",
          uf: "BA",
          municipio: "Salvador",
          subvencao: 190000,
          contrapartida: 10000,
          valorTotal: 200000,
        },
      ],
    ],
  ]);

  const hoverNa = (uf: string) => {
    const { container } = render(
      <InovaUfMap {...baseProps} projetos={projetos} />,
    );

    fireEvent.pointerMove(
      container.querySelector(`path[data-uf="${uf}"]`) as Element,
      { clientX: 40, clientY: 60 },
    );

    return screen.getByRole("tooltip");
  };

  it("mostra o detalhe do projeto ao passar o ponteiro na UF", () => {
    const tooltip = hoverNa("BA");

    expect(tooltip).toHaveTextContent("1 projeto selecionado");
    expect(tooltip).toHaveTextContent("Caleidoscópio Digital");
    expect(tooltip).toHaveTextContent("Salvador, Bahia");
    expect(tooltip).toHaveTextContent("R$ 200.000,00");
    expect(tooltip).toHaveTextContent("R$ 190.000,00");
    expect(tooltip).toHaveTextContent("R$ 10.000,00");
  });

  it("volta à caixa do número na UF sem projeto", () => {
    const tooltip = hoverNa("RN");

    expect(tooltip).toHaveTextContent("Projetos inscritos");
    expect(tooltip).not.toHaveTextContent("Título do projeto");
  });
});

describe("InovaUfMap modo bolhas", () => {
  it("desenha círculo só para UF com valor positivo", () => {
    const { container } = render(<InovaUfMap {...baseProps} modo="bolhas" />);

    expect(container.querySelectorAll("circle")).toHaveLength(2);
    expect(screen.queryByText("0")).toBeNull();
  });

  it("mostra o número dentro do círculo", () => {
    render(<InovaUfMap {...baseProps} modo="bolhas" />);

    expect(screen.getByText("56")).toBeInTheDocument();
  });
});

describe("InovaUfMap destaque", () => {
  it("esmaece as UFs que não são a destacada", () => {
    const { container } = render(<InovaUfMap {...baseProps} destaque="BA" />);
    const groups = Array.from(
      container.querySelectorAll("path[stroke-width='2.5']"),
    );

    expect(groups).toHaveLength(1);
    expect(groups[0].getAttribute("opacity")).toBe("1");
    expect(screen.getByText("RN").closest("g")?.getAttribute("opacity")).toBe(
      "0.35",
    );
  });

  it("expõe o nome do mapa como imagem acessível", () => {
    render(<InovaUfMap {...baseProps} />);

    expect(
      screen.getByRole("img", { name: "Mapa: inscritos por estado" }),
    ).toBeInTheDocument();
  });
});
