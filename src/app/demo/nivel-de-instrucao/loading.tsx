import { NivelInstrucaoDashboard } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoDashboard";
import { NivelInstrucaoPageFrame } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoPageFrame";
import { NIVEL_INSTRUCAO_LEAD } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_INSTRUCAO_MACROTHEME } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { NivelInstrucaoVisaoTabs } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoVisaoTabs";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { NIVEL_INSTRUCAO_YEAR_RANGE } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { emptyNivelInstrucaoTab } from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página com os cards da Geral em esqueleto, como nos outros
// painéis demo: o `loading.tsx` não recebe a URL, então valem a aba padrão,
// os textos e os filtros padrão.
export default function NivelInstrucaoDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Nível de Instrução…
      </p>
      <NivelInstrucaoPageFrame
        macroTheme={NIVEL_INSTRUCAO_MACROTHEME}
        lead={NIVEL_INSTRUCAO_LEAD}
      >
        <NivelInstrucaoVisaoTabs active="geral" />
        <NivelInstrucaoDashboard
          tab={emptyNivelInstrucaoTab(
            "geral",
            defaultTerritorialFilters(NIVEL_INSTRUCAO_YEAR_RANGE),
          )}
          loading
          catalogHref={getCatalogHref(NIVEL_INSTRUCAO_MACROTHEME)}
        />
      </NivelInstrucaoPageFrame>
    </HubTemplate>
  );
}
