import type { ReactNode } from "react";

// Trecho de um parágrafo do ⓘ: texto corrido ou um termo em negrito, como a
// equipe de conteúdo marca no documento de feedback ("Observar o enter e
// negrito"). Itálico para termo estrangeiro, sozinho ou dentro do negrito
// ("**valor líquido *Free on Board* (FOB)**", feedback da exportação, 12/2026).
// `bold?: never` no itálico sozinho: quem lê `run.bold` segue compilando.
export type ProtoRichRun =
  | string
  | { bold: string; italic?: boolean }
  | { italic: string; bold?: never };

export type ProtoRichParagraph = readonly ProtoRichRun[];

// Texto de um ⓘ: uma frase simples ou parágrafos com negrito.
export type ProtoInfoText = string | readonly ProtoRichParagraph[];

const Run = ({ run }: { run: ProtoRichRun }) => {
  if (typeof run === "string") return run;
  if (run.bold === undefined) return <i>{run.italic}</i>;

  return <b>{run.italic ? <i>{run.bold}</i> : run.bold}</b>;
};

/**
 * Os trechos de um parágrafo, sem o `<p>`: para quem já tem o seu parágrafo
 * com classe própria, como o "Saiba mais". INTENTIONAL: o índice é a chave;
 * os textos são fixos e não reordenam.
 *
 * @example <p className="text-sm"><ProtoRichRuns runs={[{ bold: "Obs.:" }, " …"]} /></p>
 */
export const ProtoRichRuns = ({ runs }: { runs: ProtoRichParagraph }) =>
  runs.map((run, index) => <Run key={index} run={run} />);

/**
 * Corpo do ⓘ com parágrafos e termos em negrito: um `<p>` por parágrafo, sem
 * wrapper, para o balão e a folha do `ProtoCardInfo` separarem os parágrafos
 * (`p + p`). INTENTIONAL: o índice é a chave; os textos são fixos e não
 * reordenam.
 *
 * @example <ProtoRichParagraphs paragraphs={[["A ", { bold: "taxa" }, " é…"]]} />
 */
export const ProtoRichParagraphs = ({
  paragraphs,
}: {
  paragraphs: readonly ProtoRichParagraph[];
}) =>
  paragraphs.map((runs, paragraph) => (
    <p key={paragraph}>
      <ProtoRichRuns runs={runs} />
    </p>
  ));

/**
 * O que vai no `text` do `ProtoCardInfo` (ou no `info` de um big number): a
 * frase como veio, ou os parágrafos renderizados.
 *
 * @example <ProtoCardInfo title="Mapa" text={protoInfoContent(texts.info.mapa)} />
 */
export const protoInfoContent = (text: ProtoInfoText): ReactNode =>
  typeof text === "string" ? text : <ProtoRichParagraphs paragraphs={text} />;
