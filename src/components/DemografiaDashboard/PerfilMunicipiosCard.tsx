"use client";

import { useMemo } from "react";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoInfoParagraphs } from "@/components/ProtoPanel/ProtoInfoParagraphs";
import { ProtoMunicipiosRankList } from "@/components/ProtoPanel/ProtoMunicipiosRankList";
import type { PerfilCardProps } from "@/components/DemografiaDashboard/perfilCardProps";
import { PERFIL_MUNICIPIOS_INFO } from "@/components/DemografiaDashboard/perfilTexts";
import { populacaoPorMunicipio } from "@/features/panels/demografia/demografiaPanel";
import { formatPessoas } from "@/features/panels/format";
import { withYear } from "@/features/panels/territorialFilters";
import {
  describeTerritorialPlace,
  dropSelectedMunicipios,
} from "@/features/panels/territorialPlace";

// Antes "População por município" (feedback dos painéis, 10/12/2026).
const TITLE = "Ranking municipal";

/**
 * Card "Ranking municipal": todos os municípios da Área e do Estado, do mais
 * populoso ao menos, com barras proporcionais e rolagem dentro do card.
 * Ignora o Município do filtro (feedback de 10/12/2026), por isso o
 * subtítulo não o nomeia, como no `RuaRankingCard`.
 *
 * @example <PerfilMunicipiosCard data={panel} state="ok" onRetry={retry} />
 */
export const PerfilMunicipiosCard = (props: Omit<PerfilCardProps, "place">) => {
  const { data } = props;
  const subtitle = withYear(
    describeTerritorialPlace(dropSelectedMunicipios(data)),
    data.filters.ano,
  );

  // PERF: o mapa tem ~1 800 municípios; sem o memo, cada render do dashboard
  // (o sticky ao rolar, a navegação) refazia a ordenação.
  const items = useMemo(() => populacaoPorMunicipio(data.mapa), [data.mapa]);

  return (
    <ProtoCard
      title={TITLE}
      subtitle={subtitle}
      kind="rank"
      state={props.state}
      onRetry={props.onRetry}
      bodyClassName="flex min-h-0 flex-col"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={<ProtoInfoParagraphs paragraphs={PERFIL_MUNICIPIOS_INFO} />}
          />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <ProtoMunicipiosRankList items={items} formatValue={formatPessoas} />
    </ProtoCard>
  );
};
