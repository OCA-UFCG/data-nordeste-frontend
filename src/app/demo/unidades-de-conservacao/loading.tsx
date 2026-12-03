import { ConservacaoPageFrame } from "@/components/ConservacaoDashboard/ConservacaoPageFrame";
import { CONSERVACAO_LEAD } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_MACROTHEME } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  ConservacaoVisaoPanel,
  ConservacaoVisaoTabs,
} from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import HubTemplate from "@/templates/HubTemplate";

// A própria página com a aba vazia, como nos outros painéis demo: sem banco
// nem Contentful aqui, então valem os textos padrão e a Visão geral.
export default function ConservacaoDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Unidades de Conservação…
      </p>
      <ConservacaoPageFrame
        macroTheme={CONSERVACAO_MACROTHEME}
        lead={CONSERVACAO_LEAD}
      >
        <ConservacaoVisaoTabs active="geral" />
        <ConservacaoVisaoPanel>{null}</ConservacaoVisaoPanel>
      </ConservacaoPageFrame>
    </HubTemplate>
  );
}
