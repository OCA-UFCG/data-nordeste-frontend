import { AlfabetizacaoLoading } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoLoading";
import { ALFABETIZACAO_TEXTS } from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";

export default function AlfabetizacaoIndigenaDemoLoading() {
  return (
    <AlfabetizacaoLoading
      title={ALFABETIZACAO_TEXTS.indigena.title}
      withSerie
    />
  );
}
