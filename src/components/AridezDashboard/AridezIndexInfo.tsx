import { ARIDEZ_INDEX_DEFINITION as definition } from "@/components/AridezDashboard/aridezTexts";
import { ProtoRichParagraphs } from "@/components/ProtoPanel/ProtoRichParagraphs";

/** Definição compartilhada pelo mapa e pelos gráficos. @example <AridezIndexInfo /> */
export const AridezIndexInfo = () => (
  <>
    <ProtoRichParagraphs paragraphs={definition.intro} />
    <ul className="my-2 list-disc pl-5">
      {definition.classes.map((text) => {
        const [label, range] = text.split(":");

        return (
          <li key={label}>
            <b>{label}</b>:{range}
          </li>
        );
      })}
    </ul>
    <ProtoRichParagraphs paragraphs={definition.outro} />
  </>
);
