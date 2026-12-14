import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NIVEL_GERAL_INFO } from "@/components/NivelInstrucaoDashboard/nivelGeralInfo";
import { NIVEL_FUNDAMENTAL_OBS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";

type GeralInfoKey = keyof typeof NIVEL_GERAL_INFO;

const renderInfo = (key: GeralInfoKey) =>
  render(<div data-testid="info">{NIVEL_GERAL_INFO[key]}</div>);

const childTags = () =>
  Array.from(screen.getByTestId("info").children).map((child) =>
    child.tagName.toLowerCase(),
  );

const OBS_FECHO = NIVEL_FUNDAMENTAL_OBS[1].join("");

// Feedback do nível de instrução (12/2026), itens 5, 6 e 7.
describe("NIVEL_GERAL_INFO", () => {
  it("niveis: as quatro categorias com o termo em negrito", () => {
    renderInfo("niveis");
    const items = screen.getAllByRole("listitem");

    expect(items).toHaveLength(4);
    expect(items[0].querySelector("b")?.textContent).toBe(
      "Sem instrução e ensino fundamental incompleto:",
    );
    expect(items[3].textContent).toMatch(
      /pessoas que concluíram um curso de graduação\.$/,
    );
  });

  it.each(["sexo", "municipios"] as const)(
    "%s: as categorias sem negrito",
    (key) => {
      renderInfo(key);
      const items = screen.getAllByRole("listitem");

      expect(items).toHaveLength(4);
      items.forEach((item) => expect(item.querySelector("b")).toBeNull());
      expect(items[2].textContent).toBe(
        "Ensino médio completo e superior incompleto; e",
      );
      expect(items[3].textContent).toBe("Ensino superior completo.");
    },
  );

  it.each(["niveis", "sexo", "municipios"] as const)(
    "%s: termina com a Obs. do fundamental de nove anos",
    (key) => {
      renderInfo(key);
      const info = screen.getByTestId("info");
      const paragraphs = info.querySelectorAll(":scope > p");

      expect(
        within(info).getByText("oito para nove anos de duração em 2006")
          .tagName,
      ).toBe("B");
      expect(paragraphs[paragraphs.length - 1].textContent).toBe(OBS_FECHO);
    },
  );

  it("municipios: parágrafo, frase das cores, lista e fecho, nessa ordem", () => {
    renderInfo("municipios");
    const paragraphs = screen
      .getByTestId("info")
      .querySelectorAll(":scope > p");

    expect(childTags()).toEqual(["p", "p", "ul", "p", "p", "p"]);
    expect(paragraphs[1].textContent).toBe(
      "As diferentes cores representam as quatro categorias de nível de instrução:",
    );
    expect(paragraphs[2].textContent).toMatch(
      /^Essa representação permite comparar/,
    );
  });

  // O ⓘ só espaça p + p: sem a margem, o parágrafo depois da lista cola nela.
  it("afasta da lista o parágrafo seguinte", () => {
    renderInfo("sexo");

    expect(screen.getByRole("list").className).toContain("my-1.5");
  });
});
