import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import {
  ProtoStatCards,
  type ProtoStatVariant,
} from "@/components/ProtoPanel/ProtoStatCards";

const CELLS = [{ icon: "area", label: "Área", value: null }] as const;

const renderLoading = (variant: ProtoStatVariant, withPill?: boolean) =>
  render(
    <ProtoStatCards
      label="Números"
      cells={[...CELLS]}
      state="loading"
      onRetry={() => {}}
      variant={variant}
      withPill={withPill}
    />,
  );

// As barras do esqueleto: cabeçalho e valor (e legenda e variação, com pill).
const skeletonBars = (container: HTMLElement) =>
  container.querySelectorAll('[aria-busy="true"] .animate-shimmer');

describe("ProtoStatCards loading skeleton", () => {
  beforeEach(stubPanelBrowserApis);

  it("keeps the pair skeleton to chip, label and value when cells have no pill", () => {
    const { container } = renderLoading("pair");

    expect(skeletonBars(container)).toHaveLength(3);
    expect(container.querySelector(".h-5")).toBeNull();
  });

  it("adds caption and pill bars to the pair skeleton only with withPill", () => {
    const { container } = renderLoading("pair", true);

    expect(skeletonBars(container)).toHaveLength(5);
    expect(container.querySelector(".h-5")).not.toBeNull();
  });

  it("does not change the row skeleton", () => {
    const { container } = renderLoading("row");

    expect(skeletonBars(container)).toHaveLength(3);
  });
});

const MENU = {
  share: { path: "/demo/perfil-demografico", chips: [] },
  catalogHref: null,
  imageSource: "IBGE",
};

const renderBigNumber = (state: "ok" | "error", info?: string) =>
  render(
    <ProtoCardMenuContext.Provider value={MENU}>
      <ProtoStatCards
        label="Números"
        cells={[
          { icon: "users", label: "População residente", value: "1", info },
        ]}
        state={state}
        onRetry={() => {}}
        variant="hero"
      />
    </ProtoCardMenuContext.Provider>,
  );

describe("ProtoStatCards menu", () => {
  beforeEach(stubPanelBrowserApis);

  it("gives every big number the ⋮ menu, titled by its label", () => {
    const { getByRole } = renderBigNumber("ok");

    expect(
      getByRole("button", { name: "Mais opções: População residente" }),
    ).toBeTruthy();
  });

  it("offers the image download on a loaded big number", () => {
    const { getByRole } = renderBigNumber("ok");

    fireEvent.click(
      getByRole("button", { name: "Mais opções: População residente" }),
    );

    expect(getByRole("button", { name: "Baixar imagem" })).toBeTruthy();
  });

  it("has no image to download when the big number failed to load", () => {
    const { getByRole, queryByRole } = renderBigNumber("error");

    fireEvent.click(
      getByRole("button", { name: "Mais opções: População residente" }),
    );

    expect(queryByRole("button", { name: "Baixar imagem" })).toBeNull();
  });
});

describe("ProtoStatCards info", () => {
  beforeEach(stubPanelBrowserApis);

  it("shows the ⓘ with the indicator text when the cell has one", () => {
    const { getByRole } = renderBigNumber("ok", "Quantas pessoas moram ali.");

    fireEvent.click(getByRole("button", { name: "Sobre este gráfico" }));

    expect(getByRole("dialog")).toHaveTextContent("Quantas pessoas moram ali.");
  });

  it("limits long desktop hints to the space on the open side of the trigger", () => {
    const { getByRole } = renderBigNumber("ok", "Texto longo. ".repeat(100));

    fireEvent.click(getByRole("button", { name: "Sobre este gráfico" }));

    // Sem layout no jsdom, verificamos o vínculo com a altura calculada pelo Radix.
    expect(getByRole("dialog")).toHaveClass(
      "max-h-[min(60vh,var(--radix-popover-content-available-height))]",
      "overflow-y-auto",
    );
  });

  it("keeps the ⓘ when the big number failed to load", () => {
    const { getByRole } = renderBigNumber("error", "Texto.");

    expect(getByRole("button", { name: "Sobre este gráfico" })).toBeTruthy();
  });

  it("has no ⓘ when the cell has no text", () => {
    const { queryByRole } = renderBigNumber("ok");

    expect(queryByRole("button", { name: "Sobre este gráfico" })).toBeNull();
  });
});

describe("ProtoStatCards unit and trio", () => {
  beforeEach(stubPanelBrowserApis);

  const renderTrio = (value: string | null) =>
    render(
      <ProtoStatCards
        label="Indicadores do IDHM"
        cells={[{ icon: "idh", label: "IDHM", value, unit: "/1,00" }]}
        state="ok"
        onRetry={() => {}}
        variant="trio"
      />,
    );

  it("writes the unit after the value", () => {
    const { getByText } = renderTrio("0,772");

    expect(getByText("/1,00").tagName).toBe("SMALL");
    expect(getByText("/1,00").parentElement).toHaveTextContent("0,772/1,00");
  });

  it("drops the unit when there is no value", () => {
    const { queryByText, getByText } = renderTrio(null);

    expect(queryByText("/1,00")).toBeNull();
    expect(getByText("sem dado neste ano")).toBeTruthy();
  });

  it("lays the trio out in three columns from the tablet up", () => {
    const { getByRole } = renderTrio("0,772");

    expect(
      getByRole("region", { name: "Indicadores do IDHM" }).querySelector(
        ".min-\\[701px\\]\\:grid-cols-3",
      ),
    ).not.toBeNull();
  });
});

const BIG_CELLS = [
  {
    icon: "users",
    label: "População residente",
    value: "1.278",
    caption: "Ano 2024",
  },
] as const;

const renderCellStyle = (cellStyle?: "prototipo" | "bigNumber") =>
  render(
    <ProtoCardMenuContext.Provider value={MENU}>
      <ProtoStatCards
        label="Números"
        cells={[...BIG_CELLS]}
        state="ok"
        onRetry={() => {}}
        variant="quad"
        cellStyle={cellStyle}
      />
    </ProtoCardMenuContext.Provider>,
  );

describe("ProtoStatCards cell style", () => {
  beforeEach(stubPanelBrowserApis);

  it("keeps the prototype value pushed to the card bottom by default", () => {
    const { getByText } = renderCellStyle();

    expect(getByText("1.278").className).toContain("mt-auto");
    expect(getByText("Ano 2024").className).toContain("text-[11.5px]");
  });

  it("renders the Big Number chip, title and semibold caption", () => {
    const { getByText, container } = renderCellStyle("bigNumber");

    expect(container.querySelector(".size-10")).not.toBeNull();
    expect(getByText("População residente").className).toContain("text-[14px]");
    expect(getByText("Ano 2024").className).toContain("font-semibold");
  });

  it("aligns the Big Number value to the top, without mt-auto", () => {
    const { getByText } = renderCellStyle("bigNumber");

    expect(getByText("1.278").className).not.toContain("mt-auto");
  });
});

const LONG_TEXT = "Reserva Particular do Patrimônio Natural";

const renderTextValue = (wrapValue?: boolean) =>
  render(
    <ProtoCardMenuContext.Provider value={MENU}>
      <ProtoStatCards
        label="Números"
        cells={[
          { icon: "ecoLeaf", label: "Categoria", value: LONG_TEXT, wrapValue },
        ]}
        state="ok"
        onRetry={() => {}}
        variant="trio"
        cellStyle="bigNumber"
      />
    </ProtoCardMenuContext.Provider>,
  );

describe("ProtoStatCards text values", () => {
  beforeEach(stubPanelBrowserApis);

  it("wraps text values when wrapValue is set", () => {
    const { getAllByText } = renderTextValue(true);

    expect(getAllByText(LONG_TEXT)[0]).not.toHaveClass("whitespace-nowrap");
  });

  it("keeps values on one line by default", () => {
    const { getAllByText } = renderTextValue();

    expect(getAllByText(LONG_TEXT)[0]).toHaveClass("whitespace-nowrap");
  });
});
