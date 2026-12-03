import type { Metadata } from "next";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { InovaCulturaDashboard } from "@/components/InovaCulturaDashboard/InovaCulturaDashboard";
import { InovaCulturaPageFrame } from "@/components/InovaCulturaDashboard/InovaCulturaPageFrame";
import { INOVA_CULTURA_PANEL_ID } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import { INOVA_CULTURA_MACROTHEME } from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import { buildMetadata } from "@/config/seo";
import {
  parseInovaFilters,
  sanitizeInovaFilters,
} from "@/features/panels/inovaCultura/inovaCulturaFilters";
import {
  emptyInovaCulturaPanel,
  type InovaCulturaPanelData,
  loadInovaCulturaPanel,
} from "@/features/panels/inovaCultura/inovaCulturaPanel";
import { loadInovaUfMap } from "@/features/panels/inovaCultura/inovaUfMapSource";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel Inova Cultura (demonstração)",
    description:
      "Principais resultados do edital Inova Cultura: projetos inscritos, habilitados e selecionados por estado e categoria, com os valores das subvenções e contrapartidas.",
    path: "/demo/inova-cultura",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// WHY: o schema `cult_inova` existe só no banco de gamma; em outro ambiente a
// consulta falha e o painel mostra o erro. Para quem visita, a causa técnica
// (túnel, DATA_DB_URL) fica só no console.error.
const loadPanel = async (): Promise<InovaCulturaPanelData | null> => {
  try {
    return await loadInovaCulturaPanel(queryDataDb);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "inova_cultura_demo_query_failed",
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout das demais demos: capa, painel, "Saiba mais" e relacionados.
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// padrão e somem só os relacionados.
export default async function InovaCulturaDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [panel, geometry, content] = await Promise.all([
    loadPanel(),
    loadInovaUfMap(),
    loadDemoPanelContent(INOVA_CULTURA_PANEL_ID),
  ]);
  const data = panel ?? emptyInovaCulturaPanel();
  const filters = sanitizeInovaFilters(
    parseInovaFilters(await searchParams),
    data,
  );
  const macroTheme = content?.panel.macroTheme ?? INOVA_CULTURA_MACROTHEME;

  return (
    <HubTemplate>
      <InovaCulturaPageFrame content={content}>
        <InovaCulturaDashboard
          data={data}
          filters={filters}
          geometry={geometry}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </InovaCulturaPageFrame>
    </HubTemplate>
  );
}
