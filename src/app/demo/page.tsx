import type { Metadata } from "next";
import {
  ExplorePage,
  type ExploreSearchParams,
} from "@/components/ExplorePage/ExplorePage";
import { buildMetadata } from "@/config/seo";

// Catálogo do que está em teste. Herda de layout.tsx o 404 sem DEMOS_HABILITADAS.
export const metadata: Metadata = {
  ...buildMetadata({
    title: "Experimental",
    description: "Novidades do Data Nordeste que ainda estão em teste.",
    path: "/demo",
  }),
  robots: { index: false, follow: false },
};

export default function ExperimentalPage({
  searchParams,
}: {
  searchParams: ExploreSearchParams;
}) {
  return <ExplorePage searchParams={searchParams} experimental />;
}
