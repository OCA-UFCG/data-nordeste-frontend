import type { Metadata } from "next";
import { AlfabetizacaoDemoPage } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoDemoPage";
import { buildMetadata } from "@/config/seo";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Alfabetização da População Quilombola (demonstração)",
    description:
      "Protótipo responsivo do painel de alfabetização da população quilombola com gráficos nativos.",
    path: "/demo/alfabetizacao-quilombola",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AlfabetizacaoQuilombolaDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <AlfabetizacaoDemoPage
      grupo="quilombola"
      searchParams={await searchParams}
    />
  );
}
