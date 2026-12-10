"use client";

import type { PerfilCardProps } from "@/components/DemografiaDashboard/perfilCardProps";
import { PERFIL_PIRAMIDE_INFO } from "@/components/DemografiaDashboard/perfilTexts";
import { ProtoPyramidCard } from "@/components/ProtoPanel/ProtoPyramidCard";
import { withYear } from "@/features/panels/territorialFilters";

/**
 * Pirâmide etária do perfil demográfico: a população residente do recorte.
 *
 * @example <PerfilPiramideCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const PerfilPiramideCard = ({
  data,
  place,
  ...status
}: PerfilCardProps) => (
  <ProtoPyramidCard
    piramide={data.piramide}
    subtitle={withYear(place, data.filters.ano)}
    info={PERFIL_PIRAMIDE_INFO}
    {...status}
  />
);
