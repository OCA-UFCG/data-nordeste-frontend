/**
 * Corpo do ⓘ com mais de um parágrafo: um `<p>` por texto, sem wrapper, para o
 * balão e a folha do `ProtoCardInfo` separarem os parágrafos (`p + p`).
 *
 * @example <ProtoCardInfo title="Ranking municipal" text={<ProtoInfoParagraphs paragraphs={PERFIL_MUNICIPIOS_INFO} />} />
 */
export const ProtoInfoParagraphs = ({
  paragraphs,
}: {
  paragraphs: readonly string[];
}) => paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>);
