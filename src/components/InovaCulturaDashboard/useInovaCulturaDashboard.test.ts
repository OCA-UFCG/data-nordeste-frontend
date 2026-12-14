import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useInovaCulturaDashboard } from "@/components/InovaCulturaDashboard/useInovaCulturaDashboard";
import {
  DEFAULT_INOVA_FILTERS,
  type InovaFilters,
} from "@/features/panels/inovaCultura/inovaCulturaFilters";
import type { InovaCulturaPanelData } from "@/features/panels/inovaCultura/inovaCulturaPanel";

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/inova-cultura",
}));

// Duas UFs e duas categorias; 2 projetos selecionados (BA e PE, Audiovisual).
const FIXTURE: InovaCulturaPanelData = {
  linhas: [
    {
      uf: "BA",
      estado: "Bahia",
      categoria: "Audiovisual",
      inscritos: 2,
      habilitados: 1,
      selecionados: 1,
    },
    {
      uf: "BA",
      estado: "Bahia",
      categoria: "Teatro",
      inscritos: 1,
      habilitados: 1,
      selecionados: 0,
    },
    {
      uf: "PE",
      estado: "Pernambuco",
      categoria: "Audiovisual",
      inscritos: 1,
      habilitados: 1,
      selecionados: 1,
    },
    {
      uf: "PE",
      estado: "Pernambuco",
      categoria: "Teatro",
      inscritos: 1,
      habilitados: 0,
      selecionados: 0,
    },
  ],
  projetos: [
    {
      titulo: "Filme A",
      categoria: "Audiovisual",
      uf: "BA",
      municipio: "Salvador",
      subvencao: 100,
      contrapartida: 10,
      valorTotal: 110,
    },
    {
      titulo: "Filme B",
      categoria: "Audiovisual",
      uf: "PE",
      municipio: "Recife",
      subvencao: 200,
      contrapartida: 20,
      valorTotal: 220,
    },
  ],
};

const PANEL = {
  catalogHref: "/catalog?category=cultura",
  macroTheme: "Cultura",
  updatedAt: "12/2026",
};

const renderDashboard = () =>
  renderHook(() =>
    useInovaCulturaDashboard(FIXTURE, DEFAULT_INOVA_FILTERS, PANEL),
  );

describe("useInovaCulturaDashboard", () => {
  let replaceState: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    replaceState = vi.spyOn(window.history, "replaceState");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("filtra os totais por UF e escreve a URL sem navegar", () => {
    const { result } = renderDashboard();

    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );

    expect(result.current.totais.inscritos).toBe(3);
    expect(result.current.totais.valorTotal).toBe(110);
    expect(replaceState).toHaveBeenLastCalledWith(
      null,
      "",
      "/demo/inova-cultura?uf=BA",
    );
  });

  it("troca de aba limpando UF e categoria e muda o mapa para bolhas", () => {
    const { result } = renderDashboard();
    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );

    act(() => result.current.selectVisao("categoria"));

    expect(result.current.filters).toEqual({
      visao: "categoria",
      uf: null,
      categoria: null,
    });
    expect(result.current.mapaRecorte.recorte).toEqual({ uf: [], mun: [] });
  });

  it("limpar mantém a aba aberta", () => {
    const { result } = renderDashboard();
    act(() => result.current.selectVisao("categoria"));
    act(() =>
      result.current.changeFilters({
        visao: "categoria",
        uf: null,
        categoria: "Teatro",
      }),
    );

    act(() => result.current.clear());

    expect(result.current.filters.visao).toBe("categoria");
    expect(result.current.filters.categoria).toBeNull();
  });

  it("na aba de estados o mapa usa todas as UFs e aproxima a escolhida", () => {
    const { result } = renderDashboard();

    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );

    expect(result.current.mapaRecorte.recorte).toEqual({
      uf: ["BA"],
      mun: [],
    });
    expect(result.current.mapa.inscritos.get("PE")).toBe(2);
  });

  // Revisão (D9): na aba de estados, o clique no mapa escolhe a UF no filtro
  // e o clique fora a limpa.
  it("o recorte do mapa na aba de estados troca a UF do filtro", () => {
    const { result } = renderDashboard();

    act(() =>
      result.current.mapaRecorte.onRecorteChange({ uf: ["PE"], mun: [] }),
    );
    expect(result.current.filters.uf).toBe("PE");

    act(() => result.current.mapaRecorte.onRecorteChange({ uf: [], mun: [] }));
    expect(result.current.filters.uf).toBeNull();
  });

  // Na aba de categoria não há UF no filtro: o zoom é só dos mapas.
  it("na aba de categoria o zoom do mapa não mexe nos filtros", () => {
    const { result } = renderDashboard();
    act(() => result.current.selectVisao("categoria"));

    act(() =>
      result.current.mapaRecorte.onRecorteChange({ uf: ["PE"], mun: [] }),
    );

    expect(result.current.mapaRecorte.recorte.uf).toEqual(["PE"]);
    expect(result.current.filters.uf).toBeNull();
  });

  it("descreve legenda e lugar pela aba", () => {
    const { result } = renderDashboard();
    expect(result.current.legenda).toBe("Todos os estados");
    expect(result.current.place).toBe("Área da Sudene");

    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );
    expect(result.current.legenda).toBe("Bahia");
    expect(result.current.place).toBe("Bahia");
  });

  it("detalhe lista categorias na aba de estados e estados na de categoria", () => {
    const { result } = renderDashboard();
    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );
    expect(result.current.detalhe.map((item) => item.nome)).toEqual([
      "Audiovisual",
      "Teatro",
    ]);

    act(() =>
      result.current.changeFilters({
        visao: "categoria",
        uf: null,
        categoria: "Teatro",
      }),
    );
    expect(result.current.detalhe.map((item) => item.nome)).toEqual([
      "Bahia",
      "Pernambuco",
    ]);
  });

  it("monta o link de compartilhar e o chip do filtro", () => {
    const { result } = renderDashboard();

    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );

    expect(result.current.cardMenu.share).toEqual({
      path: "/demo/inova-cultura?uf=BA",
      chips: ["Estado: Bahia"],
    });
    expect(result.current.cardMenu.poster?.panelName).toBe("Painel de Cultura");
  });

  it("chip da aba de categoria usa a categoria escolhida", () => {
    const { result } = renderDashboard();

    act(() =>
      result.current.changeFilters({
        visao: "categoria",
        uf: null,
        categoria: "Teatro",
      }),
    );

    expect(result.current.cardMenu.share.chips).toEqual(["Categoria: Teatro"]);
  });

  it("acompanha os filtros do servidor quando a URL muda sem trocar de página", () => {
    const { result, rerender } = renderHook(
      ({ filters }) => useInovaCulturaDashboard(FIXTURE, filters, PANEL),
      {
        initialProps: {
          filters: {
            visao: "estados",
            uf: "XX",
            categoria: null,
          } as InovaFilters,
        },
      },
    );

    rerender({
      filters: { visao: "estados", uf: null, categoria: null },
    });

    expect(result.current.filters).toEqual({
      visao: "estados",
      uf: null,
      categoria: null,
    });
  });

  it("mantém a escolha local quando o servidor manda o mesmo recorte em outro objeto", () => {
    const { result, rerender } = renderHook(
      ({ filters }) => useInovaCulturaDashboard(FIXTURE, filters, PANEL),
      {
        initialProps: {
          filters: {
            visao: "estados",
            uf: null,
            categoria: null,
          } as InovaFilters,
        },
      },
    );
    act(() =>
      result.current.changeFilters({
        visao: "estados",
        uf: "BA",
        categoria: null,
      }),
    );

    rerender({
      filters: { visao: "estados", uf: null, categoria: null },
    });

    expect(result.current.filters.uf).toBe("BA");
  });
});
