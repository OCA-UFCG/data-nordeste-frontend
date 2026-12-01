"use client";

import type { PerfilCardProps } from "@/components/DemografiaDashboard/perfilCardProps";
import { ProtoPyramidCard } from "@/components/ProtoPanel/ProtoPyramidCard";
import { withYear } from "@/features/panels/territorialFilters";

const INFO =
  "População residente por faixa etária de 10 anos, separada por sexo. Passe o mouse ou toque em uma faixa para ver os valores.";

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
    info={INFO}
    {...status}
  />
);
