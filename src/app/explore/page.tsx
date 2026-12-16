import type { Metadata } from "next";
import {
  ExplorePage,
  type ExploreSearchParams,
} from "@/components/ExplorePage/ExplorePage";
import { buildMetadata } from "@/config/seo";

export const metadata: Metadata = buildMetadata({
  title: "Explorar",
  description:
    "Explore painéis interativos, datastories e experiências de dados sobre desenvolvimento regional no Nordeste.",
  path: "/explore",
});

export default function Page({
  searchParams,
}: {
  searchParams: ExploreSearchParams;
}) {
  return <ExplorePage searchParams={searchParams} />;
}
