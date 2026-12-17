/**
 * Tutorial videos shown on /tutoriais.
 *
 * INTENTIONAL: the list is fixed in code for now (decision of 17/12/2026);
 * the videos live in a Google Drive folder. When editors need to add or swap
 * videos without a deploy, move this list to a Contentful content type.
 */
export interface TutorialVideoAction {
  label: string;
  href: string;
}

export interface TutorialVideo {
  slug: string;
  title: string;
  category: string;

  /** Thumbnail text: a plain lead line plus a highlighted keyword. */
  thumbnailLead: string;
  thumbnailHighlight: string;

  /** Duration as shown to people, e.g. "1:55"; null hides it until known. */
  duration: string | null;
  description: string;

  /** Google Drive file id; null while the video is not uploaded yet. */
  driveFileId: string | null;
  action: TutorialVideoAction;
}

// Drive files live in one subfolder per video ("Vídeo 01"…"Video 05") of the
// shared tutorials folder; we use the subtitled version of each file.
export const TUTORIAL_VIDEOS: TutorialVideo[] = [
  {
    slug: "institucional",
    title: "Conheça o Data Nordeste",
    category: "Institucional",
    thumbnailLead: "Conheça o",
    thumbnailHighlight: "Data Nordeste",
    duration: null,
    description:
      "Uma apresentação do Data Nordeste: o que é o portal, quem o mantém e como ele ajuda a conhecer a região com dados.",
    driveFileId: "1l8J5LKH2u_Wq7xNjSGhZgv8aF_FxS11e",
    action: { label: "Ir para Sobre", href: "/about" },
  },
  {
    slug: "dados-por-municipio",
    title: "Como acessar os dados por município",
    category: "Explorar dados",
    thumbnailLead: "Como acessar os dados por",
    thumbnailHighlight: "Município",
    duration: null,
    description:
      "Veja como escolher um tema, aplicar o filtro de município e consultar os painéis do Data Nordeste para qualquer cidade da região.",
    driveFileId: "1tYLJpkjAQWobs-pr3w1X8U-y0HOw3ZLT",
    action: { label: "Ir para Explorar dados", href: "/explore" },
  },
  {
    slug: "gerar-relatorio",
    title: "Como gerar um relatório",
    category: "Relatório",
    thumbnailLead: "Como gerar um",
    thumbnailHighlight: "Relatório",
    duration: null,
    description:
      "Aprenda a gerar o relatório automático de um município ou estado e a baixar o documento em PDF.",
    driveFileId: "1xSxTtsEzqvpctEbqK7gNYQ_I-AypnSeT",
    action: { label: "Ir para Relatório", href: "/relatorio" },
  },
  {
    slug: "catalogo-de-dados",
    title: "Como usar o catálogo de dados",
    category: "Catálogo de dados",
    thumbnailLead: "Como usar o",
    thumbnailHighlight: "Catálogo",
    duration: null,
    description:
      "Veja como pesquisar e filtrar o catálogo para encontrar conjuntos de dados e fazer o download.",
    driveFileId: "1F4MlQsrccjBHh5TUthlGS88dNM56_KN5",
    action: { label: "Ir para o Catálogo de Dados", href: "/catalog" },
  },
  {
    slug: "narrativas-e-boletins",
    title: "Narrativas e boletins",
    category: "Publicações",
    thumbnailLead: "Narrativas e",
    thumbnailHighlight: "Boletins",
    duration: null,
    description:
      "Conheça as narrativas de dados e os boletins do Data Nordeste e veja como encontrar cada publicação.",
    driveFileId: "1xOv2-p6mlv_uszlbUBAZPm_uLREeHO05",
    action: { label: "Ir para Publicações", href: "/posts" },
  },
];

// IMPORTANT: Drive file ids are URL-safe base64 (letters, digits, "-", "_").
// Checking the shape keeps the iframe from ever pointing at an arbitrary URL,
// the same reasoning as the ArcGIS hex32 guard on /data-stories/[id].
const DRIVE_FILE_ID_PATTERN = /^[A-Za-z0-9_-]{20,}$/;

/**
 * Builds the Google Drive player URL for a file id, or null for an invalid id.
 *
 * @example buildDriveEmbedUrl("1AbC...xyz") // "https://drive.google.com/file/d/1AbC...xyz/preview"
 */
export const buildDriveEmbedUrl = (fileId: string | null): string | null => {
  if (!fileId || !DRIVE_FILE_ID_PATTERN.test(fileId)) return null;

  return `https://drive.google.com/file/d/${fileId}/preview`;
};

/**
 * Picks the video named by the `?video=` param, falling back to the first one
 * so an old or mistyped link still shows a working page.
 *
 * @example findTutorialVideoIndex(TUTORIAL_VIDEOS, "gerar-relatorio") // 2
 */
export const findTutorialVideoIndex = (
  videos: TutorialVideo[],
  slug: string | undefined,
): number => {
  const index = videos.findIndex((video) => video.slug === slug);

  return index === -1 ? 0 : index;
};

/**
 * Returns the video after `index`, or null when `index` is the last one.
 *
 * @example getNextTutorialVideo(TUTORIAL_VIDEOS, 0)?.slug // "dados-por-municipio"
 */
export const getNextTutorialVideo = (
  videos: TutorialVideo[],
  index: number,
): TutorialVideo | null => videos[index + 1] ?? null;

/**
 * Link to a video on the tutorials page.
 *
 * @example buildTutorialVideoHref("gerar-relatorio") // "/tutoriais?video=gerar-relatorio"
 */
export const buildTutorialVideoHref = (slug: string): string =>
  `/tutoriais?video=${encodeURIComponent(slug)}`;
