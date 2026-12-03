import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { InovaCulturaDashboard } from "@/components/InovaCulturaDashboard/InovaCulturaDashboard";
import { InovaCulturaPageFrame } from "@/components/InovaCulturaDashboard/InovaCulturaPageFrame";
import { INOVA_CULTURA_MACROTHEME } from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import { DEFAULT_INOVA_FILTERS } from "@/features/panels/inovaCultura/inovaCulturaFilters";
import { emptyInovaCulturaPanel } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto: sem banco nem Contentful aqui,
// então valem os textos e os filtros padrão.
export default function InovaCulturaDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel Inova Cultura…
      </p>
      <InovaCulturaPageFrame content={null}>
        <InovaCulturaDashboard
          data={emptyInovaCulturaPanel()}
          filters={DEFAULT_INOVA_FILTERS}
          geometry={null}
          loading
          catalogHref={getCatalogHref(INOVA_CULTURA_MACROTHEME)}
        />
      </InovaCulturaPageFrame>
    </HubTemplate>
  );
}
