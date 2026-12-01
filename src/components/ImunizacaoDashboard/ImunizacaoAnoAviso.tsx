import { ProtoInlineNotice } from "@/components/ProtoPanel/ProtoCard";
import { vacinasAusentesNoAno } from "@/features/panels/imunizacao/imunizacaoRows";

const VACINAS = new Intl.ListFormat("pt-BR", { type: "conjunction" });

/**
 * Aviso de ano incompleto: diz quais vacinas faltam e por que o total de
 * doses não se compara com os outros anos. Ano completo, nada aparece.
 * `ano`: o dos dados na tela (`data.filters.ano`), não o pedido ainda em curso.
 *
 * @example <ImunizacaoAnoAviso ano={2023} />
 */
export const ImunizacaoAnoAviso = ({ ano }: { ano: number }) => {
  const ausentes = vacinasAusentesNoAno(ano);

  if (ausentes.length === 0) return null;

  return (
    <ProtoInlineNotice>
      <b>ATENÇÃO:</b> os dados de {ano} não trazem {VACINAS.format(ausentes)}.
      Por isso o total de doses e o público-alvo ficam menores que nos outros
      anos, e a coluna &quot;Multifaixa etária&quot; fica vazia. Para comparar{" "}
      {ano} com outro ano, use a cobertura de cada vacina.
    </ProtoInlineNotice>
  );
};
