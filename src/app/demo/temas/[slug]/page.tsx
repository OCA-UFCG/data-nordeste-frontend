import type { Metadata } from "next";
import { MacroThemePage } from "@/components/MacroThemePage/MacroThemePage";
import { buildMetadata } from "@/config/seo";

// A página do macrotema com os painéis novos no lugar dos do Power BI. Herda de
// src/app/demo/layout.tsx o 404 sem DEMOS_HABILITADAS.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  return {
    ...buildMetadata({ title: "Experimental", path: `/demo/temas/${slug}` }),
    robots: { index: false, follow: false },
  };
}

export default async function ExperimentalThemePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <MacroThemePage slug={(await params).slug} experimental />;
}
