"use client";

import type { PerfilCardProps } from "@/components/DemografiaDashboard/perfilCardProps";
import { PERFIL_SEXO_INFO } from "@/components/DemografiaDashboard/perfilTexts";
import { ProtoInfoParagraphs } from "@/components/ProtoPanel/ProtoInfoParagraphs";
import { ProtoSexoCard } from "@/components/ProtoPanel/ProtoSexoCard";
import { withYear } from "@/features/panels/territorialFilters";

/**
 * Colunas por sexo do perfil demográfico: a população residente do recorte.
 *
 * @example <PerfilSexoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const PerfilSexoCard = ({ data, place, ...status }: PerfilCardProps) => (
  <ProtoSexoCard
    sexo={data.sexo}
    subtitle={withYear(place, data.filters.ano)}
    info={<ProtoInfoParagraphs paragraphs={PERFIL_SEXO_INFO} />}
    {...status}
  />
);
