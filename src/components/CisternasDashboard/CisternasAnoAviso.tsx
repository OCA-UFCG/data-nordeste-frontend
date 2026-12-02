import { ProtoInlineNotice } from "@/components/ProtoPanel/ProtoCard";
import { cisternasMesParcial } from "@/features/panels/cisternas/cisternasReferencia";

/**
 * Aviso de ano incompleto, como o de 2023 na Imunização: o ano em curso traz o
 * acumulado até o último mês carregado, não até dezembro. Ano completo, nada
 * aparece. `ano`: o dos dados na tela (`data.filters.ano`).
 *
 * @example <CisternasAnoAviso ano={2026} mesReferencia={4} />
 */
export const CisternasAnoAviso = ({
  ano,
  mesReferencia,
}: {
  ano: number;
  mesReferencia: number | null;
}) => {
  const mes = cisternasMesParcial(mesReferencia);

  if (!mes) return null;

  return (
    <ProtoInlineNotice>
      <b>ATENÇÃO:</b> os dados de {ano} vão até {mes}. Os números são o total
      acumulado até esse mês, não até o fim do ano.
    </ProtoInlineNotice>
  );
};
