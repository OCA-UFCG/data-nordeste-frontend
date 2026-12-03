import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  CagedEmPreparacaoView,
  CagedGeralView,
} from "@/components/CagedDashboard/CagedViews";
import {
  CAGED_CARD_TITLES,
  CAGED_EM_PREPARACAO,
} from "@/components/CagedDashboard/cagedTexts";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { allCagedCards } from "@/features/panels/caged/cagedCardState";
import { CAGED_FALLBACK_PERIODOS } from "@/features/panels/caged/cagedFilters";
import {
  type CagedPanelData,
  emptyCagedPanel,
} from "@/features/panels/caged/cagedPanel";

// Nordeste em 2026, conferido no gamma em 03/12/2026.
const SALDOS = [11013, 14702, 27676, 19489, 25989, 34610, 19080, 59356];

const ESTADOS = [
  ["PE", "Pernambuco", 13428],
  ["BA", "Bahia", 11647],
  ["CE", "Ceará", 9295],
  ["PB", "Paraíba", 8852],
  ["RN", "Rio Grande do Norte", 4890],
  ["AL", "Alagoas", 3791],
  ["MA", "Maranhão", 3188],
  ["SE", "Sergipe", 2382],
  ["PI", "Piauí", 1883],
] as const;

const PANEL: CagedPanelData = {
  ...emptyCagedPanel(
    { ano: 2026, area: "nordeste", mes: 8, visao: "geral" },
    CAGED_FALLBACK_PERIODOS,
  ),
  geral: {
    serie: SALDOS.map((saldo, index) => ({
      mes: index + 1,
      admissoes: index === 7 ? 352116 : 300000,
      desligamentos: index === 7 ? 292760 : 300000 - saldo,
      saldo,
    })),
    dezembroAnterior: -63345,
    estados: ESTADOS.map(([sigla, nome, saldo]) => ({ sigla, nome, saldo })),
    saldoArea: 59356,
  },
};

// Dezembro de 2025: as nove UFs negativas.
const DEZEMBRO_2025: CagedPanelData = {
  ...PANEL,
  filters: { ...PANEL.filters, ano: 2025, mes: 12 },
  geral: {
    ...PANEL.geral,
    estados: ESTADOS.map(([sigla, nome], index) => ({
      sigla,
      nome,
      saldo: -1000 * (index + 1),
    })),
    saldoArea: -63345,
  },
};

const renderGeral = (data: CagedPanelData) =>
  render(
    <CagedGeralView
      data={data}
      states={allCagedCards("ok")}
      onRetry={() => undefined}
    />,
  );

const cardOf = (title: string) =>
  screen.getByRole("heading", { name: title }).closest("article");

beforeEach(() => {
  stubPanelBrowserApis();
  stubChartWidth(640);
});

describe("CagedGeralView", () => {
  it("mostra os cinco números do mês", () => {
    renderGeral(PANEL);

    for (const value of ["352.116", "292.760", "28,01%", "211,09%"])
      expect(screen.getAllByText(value).length).toBeGreaterThan(0);
    expect(screen.getAllByText("59.356").length).toBeGreaterThan(0);
  });

  it("mostra os estados nos rankings, com o percentual do saldo da área", () => {
    renderGeral(PANEL);

    expect(screen.getAllByText("Pernambuco").length).toBeGreaterThan(0);
    expect(screen.getByText("22,62%")).toBeInTheDocument();
  });

  it("troca as barras do percentual pelo aviso com o saldo da área negativo", () => {
    renderGeral(DEZEMBRO_2025);
    const card = cardOf(CAGED_CARD_TITLES.estadosPercentual);

    expect(card).toHaveTextContent(
      "O saldo do Nordeste em dezembro de 2025 foi negativo; a participação percentual não se aplica.",
    );
    expect(card?.querySelectorAll("rect")).toHaveLength(0);
  });

  it("desenha as barras negativas no ranking absoluto", () => {
    renderGeral(DEZEMBRO_2025);
    const card = cardOf(CAGED_CARD_TITLES.estadosAbsoluto);

    expect(card?.querySelectorAll('rect[fill="#A3400F"]')).toHaveLength(9);
  });
});

const renderDezembro = () =>
  renderGeral({
    ...DEZEMBRO_2025,
    geral: {
      ...DEZEMBRO_2025.geral,
      serie: [
        { mes: 11, admissoes: 290740, desligamentos: 255485, saldo: 35255 },
        { mes: 12, admissoes: 221577, desligamentos: 284922, saldo: -63345 },
      ],
    },
  });

describe("CagedSaldoMensalCard", () => {
  // Revisão final: a escala valia também no desktop, onde a Conferência da
  // spec pede o saldo inteiro sobre a coluna.
  it("escreve o saldo inteiro com espaço para ele", () => {
    renderDezembro();
    const card = cardOf(CAGED_CARD_TITLES.saldoMensal);

    expect(card).toHaveTextContent("-63.345");
    expect(card).not.toHaveTextContent("Valores sobre as colunas");
  });

  it("no celular, escreve o saldo em milhares, com a nota abaixo", () => {
    stubChartWidth(393);
    renderDezembro();
    const card = cardOf(CAGED_CARD_TITLES.saldoMensal);

    expect(card).toHaveTextContent("-63,3");
    expect(card).toHaveTextContent("Valores sobre as colunas em milhares.");
  });
});

describe("CagedFluxoCard", () => {
  // Revisão final: o tooltip da linha de desligamentos dizia "Admissões".
  it("não chama de admissões o valor da linha de desligamentos", () => {
    renderGeral(PANEL);

    fireEvent.focus(screen.getByRole("img", { name: /^Desligamentos · Ago/ }));

    expect(screen.getByRole("tooltip")).toHaveTextContent("292.760");
    expect(screen.getByRole("tooltip")).not.toHaveTextContent("Admissões");
  });
});

describe("CagedEmPreparacaoView", () => {
  it("avisa que a aba está em preparação", () => {
    render(<CagedEmPreparacaoView />);

    expect(screen.getByText(CAGED_EM_PREPARACAO)).toBeInTheDocument();
  });
});
