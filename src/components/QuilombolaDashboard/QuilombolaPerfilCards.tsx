"use client";

import type { QuilombolaCardProps } from "@/components/QuilombolaDashboard/quilombolaCardProps";
import { QUILOMBOLA_CARD_INFO } from "@/components/QuilombolaDashboard/quilombolaTexts";
import { ProtoPyramidCard } from "@/components/ProtoPanel/ProtoPyramidCard";
import { ProtoSexoCard } from "@/components/ProtoPanel/ProtoSexoCard";
import { withYear } from "@/features/panels/territorialFilters";

const NO_SEXO = { mulheres: 0, homens: 0 };

/**
 * Colunas por sexo das pessoas quilombolas do recorte, as mesmas do Perfil.
 *
 * @example <QuilombolaSexoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const QuilombolaSexoCard = ({
  data,
  place,
  ...status
}: QuilombolaCardProps) => (
  <ProtoSexoCard
    sexo={data.resumo ?? NO_SEXO}
    subtitle={withYear(place, data.filters.ano)}
    info={QUILOMBOLA_CARD_INFO.sexo}
    {...status}
  />
);

/**
 * Pirâmide etária das pessoas quilombolas do recorte, a mesma do Perfil.
 *
 * @example <QuilombolaPiramideCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const QuilombolaPiramideCard = ({
  data,
  place,
  ...status
}: QuilombolaCardProps) => (
  <ProtoPyramidCard
    piramide={data.piramide}
    subtitle={withYear(place, data.filters.ano)}
    info={QUILOMBOLA_CARD_INFO.piramide}
    {...status}
  />
);
