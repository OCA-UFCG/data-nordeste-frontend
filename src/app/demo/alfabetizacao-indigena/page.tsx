import type { Metadata } from "next";
import { AlfabetizacaoDemoPage } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoDemoPage";
import { buildMetadata } from "@/config/seo";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Alfabetização da População Indígena (demonstração)",
    description:
      "Protótipo responsivo do painel de alfabetização da população indígena com gráficos nativos.",
    path: "/demo/alfabetizacao-indigena",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AlfabetizacaoIndigenaDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <AlfabetizacaoDemoPage grupo="indigena" searchParams={await searchParams} />
  );
}
