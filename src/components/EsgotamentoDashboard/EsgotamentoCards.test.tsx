import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { esgotamentoBigNumbers } from "@/components/EsgotamentoDashboard/EsgotamentoBigNumbers";
import {
  EsgotamentoRankingCard,
  esgotamentoRankingRows,
} from "@/components/EsgotamentoDashboard/EsgotamentoRankingCard";
import { EsgotamentoSerieCard } from "@/components/EsgotamentoDashboard/EsgotamentoSerieCard";
import {
  EsgotamentoTiposCard,
  esgotamentoNoteFor,
  esgotamentoSlices,
} from "@/components/EsgotamentoDashboard/EsgotamentoTiposCard";
import type { EsgotamentoPanelData } from "@/features/panels/esgotamento/esgotamentoPanel";

// Nordeste 2022 no gamma (01/12/2026), reduzido.
const ESGOTAMENTO_PANEL: EsgotamentoPanelData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [{ cdMun: "2304400", nome: "Fortaleza (CE)" }],
  resumo: {
    total: 18794816,
    rede: 7553855,
    septica: 3632237,
    rudimentar: 6267753,
    vala: 437956,
    rio: 320821,
    outra: 296805,
    semBanheiro: 285389,
  },
  serie: [
    { ano: 2000, redePct: 25.633 },
    { ano: 2010, redePct: 33.97 },
    { ano: 2022, redePct: 40.19 },
  ],
  mapa: [
    { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", redePct: 67.83 },
  ],
  estados: [{ uf: "CE", redePct: 38.25 }],
  ranking: [
    { nome: "Buriti (MA)", semBanheiroPct: 39.73 },
    { nome: "Várzea Branca (PI)", semBanheiroPct: 36.69 },
  ],
};

const STATUS = { place: "Nordeste", state: "ok" as const, onRetry: vi.fn() };

beforeEach(() => {
  stubPanelBrowserApis();
  stubChartWidth(640);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("esgotamentoBigNumbers", () => {
  it("shows the two Figma big numbers", () => {
    const [rede, semBanheiro] = esgotamentoBigNumbers(ESGOTAMENTO_PANEL);

    expect(rede.label).toBe(
      "Domicílios conectados à rede geral de esgoto ou à rede pluvial",
    );
    expect(rede.value).toBe("40,2%");
    expect(rede.caption).toBe("Nordeste · 2022");
    expect(semBanheiro.label).toBe("Domicílios sem banheiro e/ou sanitário");
    expect(semBanheiro.value).toBe("1,5%");
  });

  it("leaves the values empty without households", () => {
    const cells = esgotamentoBigNumbers({ ...ESGOTAMENTO_PANEL, resumo: null });

    expect(cells.map((cell) => cell.value)).toEqual([null, null]);
  });
});

describe("esgotamentoSlices", () => {
  it("orders the donut like the Figma legend", () => {
    const slices = esgotamentoSlices(ESGOTAMENTO_PANEL);

    expect(slices.map((slice) => slice.label)).toEqual([
      "Rede geral ou pluvial",
      "Fossa séptica ou fossa filtro",
      "Fossa rudimentar ou buraco",
      "Vala",
      "Rio, lago, córrego ou mar",
      "Outra forma",
      "Não tinham banheiro e/ou sanitário",
    ]);
    expect(slices.map((slice) => slice.color)).toEqual([
      "#769FFF",
      "#A7C5FF",
      "#FABD77",
      "#F5791A",
      "#BE4610",
      "#7E797B",
      "#9E161F",
    ]);
  });

  it("drops the categories without households (2000)", () => {
    const resumo = { ...ESGOTAMENTO_PANEL.resumo!, vala: 0, rio: 0 };
    const slices = esgotamentoSlices({ ...ESGOTAMENTO_PANEL, resumo });

    expect(slices.map((slice) => slice.label)).not.toContain("Vala");
    expect(slices).toHaveLength(5);
  });
});

describe("esgotamentoNoteFor", () => {
  it("only adds the 2000 note in 2000", () => {
    expect(esgotamentoNoteFor(2000)).toBe(
      "Em 2000, fossa rudimentar, vala e rio, lago ou mar estão somados em Outra forma.",
    );
    expect(esgotamentoNoteFor(2010)).toBeUndefined();
    expect(esgotamentoNoteFor(2022)).toBeUndefined();
  });
});

describe("esgotamento cards", () => {
  it("labels the ranking with whole percentages", () => {
    render(<EsgotamentoRankingCard data={ESGOTAMENTO_PANEL} {...STATUS} />);

    expect(screen.getByText("Buriti (MA)")).toBeInTheDocument();
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(esgotamentoRankingRows(ESGOTAMENTO_PANEL)[0].color).toBe("#9E161F");
  });

  it("labels each year column with one decimal", () => {
    render(<EsgotamentoSerieCard data={ESGOTAMENTO_PANEL} {...STATUS} />);

    expect(
      screen.getByText("Nordeste · 2000, 2010 e 2022"),
    ).toBeInTheDocument();
    ["25,6%", "34,0%", "40,2%"].forEach((label) =>
      expect(screen.getByText(label)).toBeInTheDocument(),
    );
  });

  it("puts the household total in the donut", () => {
    render(<EsgotamentoTiposCard data={ESGOTAMENTO_PANEL} {...STATUS} />);

    expect(screen.getByText("18,8 Mi")).toBeInTheDocument();
    expect(screen.getByText("domicílios")).toBeInTheDocument();
    expect(screen.getByText("Nordeste · 2022")).toBeInTheDocument();
  });
});
