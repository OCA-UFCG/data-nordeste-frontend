"use client";

import { type Ref, useId } from "react";
import { MultiSelectCombobox } from "@/components/Panel/filters/MultiSelectCombobox";
import { ProtoFilterBar } from "@/components/ProtoPanel/ProtoFilterBar";
import { protoFieldLook } from "@/components/ProtoPanel/ProtoSelectField";
import {
  CONSERVACAO_ICON,
  CONSERVACAO_TITLE,
} from "@/components/ConservacaoDashboard/conservacaoTheme";
import { UC_FILTER_LABEL } from "@/components/ConservacaoDashboard/conservacaoUnidadeTexts";
import {
  ucOpcoesRotuladas,
  ucRotuloCurto,
} from "@/features/panels/conservacao/conservacaoUnidadeNome";
import {
  type UcFilters,
  type ConservacaoUnidadePanelData,
  ucPadrao,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

export type ConservacaoUnidadeFilterBarProps = {
  data: ConservacaoUnidadePanelData;
  selection: UcFilters;
  disabled: boolean;
  onChange: (next: UcFilters) => void;
  onClear: () => void;
  top: number;
  stuck: boolean;
  barRef: Ref<HTMLDivElement>;
};

// O campo do Figma (`19425:201602`) tem 440 px no desktop; na folha do
// celular, a largura toda.
const fieldLook = (wide: boolean) => {
  const look = protoFieldLook(wide);

  return wide
    ? look
    : { ...look, fieldClassName: "flex w-[440px] min-w-0 flex-col gap-1" };
};

const UcField = ({
  data,
  selection,
  onChange,
  wide,
}: Pick<ConservacaoUnidadeFilterBarProps, "data" | "selection" | "onChange"> & {
  wide: boolean;
}) => {
  const id = useId();

  return (
    <MultiSelectCombobox
      id={`${id}-uc`}
      label={UC_FILTER_LABEL}
      plural="unidades de conservação"
      single
      required
      values={[selection.uc]}
      options={ucOpcoesRotuladas(data.opcoes)}
      onChange={([uc]) => onChange({ uc })}
      {...fieldLook(wide)}
    />
  );
};

/**
 * Barra de filtros da aba por unidade: o nome do painel e o combobox da UC
 * (com busca nas 833) no desktop; no celular, a UC em negrito e a folha.
 *
 * @example <ConservacaoUnidadeFilterBar data={data} selection={panel.selection} disabled={false} onChange={panel.request} onClear={panel.reset} top={80} stuck={false} barRef={ref} />
 */
export const ConservacaoUnidadeFilterBar = (
  props: ConservacaoUnidadeFilterBarProps,
) => {
  const { data, selection, onChange } = props;
  const curto = data.unidade ? ucRotuloCurto(data.unidade) : UC_FILTER_LABEL;

  return (
    <ProtoFilterBar
      summaryTitle={curto}
      brand={{ icon: CONSERVACAO_ICON, title: CONSERVACAO_TITLE }}
      brandInBar
      phoneSummary={
        data.unidade ? { title: curto, caption: UC_FILTER_LABEL } : undefined
      }
      disabled={props.disabled}
      renderFields={(wide) => (
        <>
          {/* O "Espaçador" do Figma empurra o campo para a direita. */}
          {wide ? null : <div className="flex-1" />}
          <UcField
            data={data}
            selection={selection}
            onChange={onChange}
            wide={wide}
          />
        </>
      )}
      isDefault={selection.uc === ucPadrao(data.opcoes)}
      onClear={props.onClear}
      top={props.top}
      stuck={props.stuck}
      barRef={props.barRef}
    />
  );
};
