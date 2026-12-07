import { ExternalLink } from "lucide-react";
import {
  FNE_ABOUT_PANEL as ABOUT_PANEL,
  FNE_WHAT_IS as WHAT_IS_FNE,
} from "@/components/FneDashboard/fnePanelTexts";
import { PanelInfo } from "@/components/Panel/layout/PanelInfo";

// Textos do painel do FNE no ArcGIS (Experience e tela "Sobre" do dashboard).
export const FNE_SOURCE =
  "Fonte dos dados: base de contratações do FNE, do Banco do Nordeste (BNB), anos de referência 2021 a 2025. Esse formato agregado das contratações é enviado mensalmente pelo BNB e acumula os dados desde janeiro até dezembro de cada ano. Consultado ao vivo no banco do Data Nordeste.";

const BNB_FNE_URL = "https://www.bnb.gov.br/fne";

const InfoSection = ({
  title,
  paragraphs,
}: {
  title: string;
  paragraphs: string[];
}) => (
  <>
    <p className="text-base font-semibold text-[#018f39]">{title}</p>
    {paragraphs.map((paragraph) => (
      <p key={paragraph}>{paragraph}</p>
    ))}
  </>
);

// Os textos "Sobre" e "O que é o FNE?" do ArcGIS ficam no ⓘ do cabeçalho,
// como o "Saiba mais" dos outros painéis; acima do painel vão os do Contentful.
export const FneSaibaMais = () => (
  <PanelInfo label="Saiba mais">
    <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto">
      <InfoSection title="Sobre o painel" paragraphs={ABOUT_PANEL} />
      <InfoSection title="O que é o FNE?" paragraphs={WHAT_IS_FNE} />
      <a
        href={BNB_FNE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-md bg-green-800 px-5 text-base font-medium text-white transition hover:bg-green-900"
      >
        Saiba mais no Banco do Nordeste
        <ExternalLink aria-hidden className="size-4" />
        <span className="sr-only">(abre em nova aba)</span>
      </a>
    </div>
  </PanelInfo>
);
