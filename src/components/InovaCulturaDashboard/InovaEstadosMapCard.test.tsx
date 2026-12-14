import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  InovaEstadosMapCard,
  type InovaEstadosMapCardProps,
} from "@/components/InovaCulturaDashboard/InovaEstadosMapCard";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  INOVA_INSCRITOS_CLASSES,
  inovaQgisClasses,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";

// O mapa é MapLibre (canvas); o dublê só guarda as props de cada montagem.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" aria-label={props.label} />;
  },
}));

// O jsdom não tem matchMedia; o menu pergunta se a tela é de celular.
const DESKTOP_MEDIA = (query: string) => ({
  matches: false,
  media: query,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
});

const lastProps = (): PanelMapProps => panelMapRenders.at(-1)!;

const renderCard = (
  onRecorteChange = vi.fn(),
  extra: Partial<InovaEstadosMapCardProps> = {},
) =>
  render(
    <InovaEstadosMapCard
      titulo="Inscritos por Estado"
      subtitulo="Área da Sudene"
      info="A cor indica a faixa de projetos inscritos em cada estado."
      valores={
        new Map([
          ["BA", 56],
          ["PI", 5],
        ])
      }
      classes={inovaQgisClasses(INOVA_INSCRITOS_CLASSES, [56, 5])}
      valueLabel="Projetos inscritos"
      nomeNoCartaz="número de projetos inscritos por estado"
      {...extra}
      recorte={{ uf: [], mun: [] }}
      onRecorteChange={onRecorteChange}
      state="ok"
      onRetry={vi.fn()}
    />,
  );

describe("InovaEstadosMapCard", () => {
  beforeEach(() => {
    panelMapRenders.length = 0;
    vi.stubGlobal("matchMedia", DESKTOP_MEDIA);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("pinta os estados da área da Sudene com a sigla por cima", () => {
    renderCard();

    expect(lastProps()).toMatchObject({
      indicator: "valores",
      featureLevel: "estado",
      stateLabels: true,
      lightStateLabelsOnDark: true,
      area: "sudene",
      deepest: "estado",
    });
    expect(lastProps().variant).toBeUndefined();
  });

  it("manda os inscritos por UF e as faixas até '> 50'", () => {
    renderCard();

    expect(lastProps().values?.get("BA")).toBe(56);
    expect(lastProps().classes?.map((classe) => classe.label)).toEqual([
      "1 a 5",
      "6 a 10",
      "11 a 25",
      "26 a 50",
      "> 50",
    ]);
  });

  it("repassa a troca de recorte do mapa ao painel", () => {
    const onRecorteChange = vi.fn();

    renderCard(onRecorteChange);
    lastProps().onRecorteChange({ uf: ["BA"], mun: [] });

    expect(onRecorteChange).toHaveBeenCalledWith({ uf: ["BA"], mun: [] });
  });

  it("passa os círculos e a legenda do mapa de selecionados", () => {
    const bubbles = {
      items: new Map([["MG", { value: 2, label: "2" }]]),
      color: "#993F35",
    };

    renderCard(vi.fn(), { bubbles, legend: <p>Legenda</p> });

    expect(lastProps().bubbles).toBe(bubbles);
    expect(lastProps().stateLabels).toBe(false);
    expect(lastProps().legend).toEqual(<p>Legenda</p>);
  });

  it("repassa o tooltip do painel ao mapa", () => {
    const renderTooltip = () => null;

    renderCard(vi.fn(), { renderTooltip });

    expect(lastProps().renderTooltip).toBe(renderTooltip);
  });

  it("mostra o título e o subtítulo do card", () => {
    renderCard();

    expect(screen.getByText("Inscritos por Estado")).toBeInTheDocument();
    expect(screen.getByText("Área da Sudene")).toBeInTheDocument();
  });
});
