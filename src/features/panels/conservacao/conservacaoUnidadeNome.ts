import type {
  UcOpcao,
  UcUnidade,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

// Grafias de `nm_uc` que não começam exatamente pela `cat_manejo` (gamma,
// 02/12/2026). Acentos e maiúsculas já são ignorados na comparação.
const VARIANTES: Record<string, readonly string[]> = {
  "Área de Relevante Interesse Ecológico": ["Arie"],
  "Reserva Particular do Patrimônio Natural": [
    "Reserva Particular de Patrimônio Natural",
  ],
  "Reserva de Desenvolvimento Sustentável": [
    "Reserva Estadual de Desenvolvimento Sustentável",
  ],
};

// Parque e Floresta trazem a esfera no nome ("Parque Estadual Alto do Cariri").
const COM_ESFERA = new Set(["Parque", "Floresta"]);

// "Municipal Natural" é a ordem que o banco usa ("Parque Municipal Natural da
// Boa Esperança"); "Natural Municipal", a do SNUC.
const ESFERAS = [
  "Natural Municipal",
  "Municipal Natural",
  "Nacional",
  "Estadual",
  "Municipal",
];

// INTENTIONAL: Parque e Floresta ficam sem sigla. "PE" (Parque Estadual) se
// confundiria com Pernambuco; o rótulo curto usa o nome inteiro.
const SIGLAS: Record<string, string> = {
  "Área de Proteção Ambiental": "APA",
  "Área de Relevante Interesse Ecológico": "ARIE",
  "Reserva Particular do Patrimônio Natural": "RPPN",
  "Refúgio de Vida Silvestre": "REVIS",
  "Monumento Natural": "MONA",
  "Estação Ecológica": "ESEC",
  "Reserva Extrativista": "RESEX",
  "Reserva Biológica": "REBIO",
  "Reserva de Desenvolvimento Sustentável": "RDS",
};

const CONECTOR = /^(?:de|da|do|das|dos)\s+/i;

// A esfera também aparece depois da categoria ("Reserva de Desenvolvimento
// Sustentável Estadual Ponta do Tubarão", "Monumento Natural Estadual…").
const ESFERA_INICIAL = /^(?:Federal|Estadual|Municipal|Nacional)\s+/i;

// O nome curto começa com maiúscula ou número ("Una", "Kc"). Começar em
// minúscula é sinal de corte errado ("Parque Nacional e Histórico do Monte
// Pascoal" daria "e Histórico…"), e aí fica o nome inteiro.
const INICIO_DE_NOME = /^[\p{Lu}\p{N}]/u;

// Adjetivos que são parte do tipo da UC ("Parque Nacional Marinho", "Parque
// Estadual Botânico"): "Marinho dos Abrolhos" e "Botânico do Ceará" não são
// nomes, e "Ceará" sozinho enganaria. Aí também fica o nome inteiro.
const ADJETIVO_DO_TIPO =
  /^(?:Marinho|Botânico|Zoobotânico|Natural|Ecológico)\s/u;

const nomeValido = (curto: string): boolean =>
  INICIO_DE_NOME.test(curto) && !ADJETIVO_DO_TIPO.test(curto);

const semAcento = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

// O mais longo primeiro: "Parque Estadual" antes de "Parque".
const prefixos = (categoria: string): string[] => {
  const esferas = COM_ESFERA.has(categoria)
    ? ESFERAS.map((esfera) => `${categoria} ${esfera}`)
    : [];

  return [...esferas, categoria, ...(VARIANTES[categoria] ?? [])].sort(
    (left, right) => right.length - left.length,
  );
};

// A sigla repetida no nome, colada ou não ("Rppn Quizanga", "Rppn-Pedra
// D'Ántas"). As siglas só têm letras, então cabem direto na expressão.
const siglaInicial = (categoria: string): RegExp | null => {
  const sigla = ucSigla(categoria);

  return sigla ? new RegExp(`^${sigla}[\\s-]+`, "i") : null;
};

// Corta por palavras, não por caracteres: o nome pode vir com acentos
// decompostos, e o tamanho sem acento não bateria com o original.
const depoisDe = (nome: string, prefixo: string, categoria: string): string => {
  const resto = nome
    .split(" ")
    .slice(prefixo.split(" ").length)
    .join(" ")
    .replace(ESFERA_INICIAL, "");
  const sigla = siglaInicial(categoria);

  return (sigla ? resto.replace(sigla, "") : resto).replace(CONECTOR, "");
};

/**
 * O nome da UC sem a categoria do começo, para legendas e o celular. Sem
 * prefixo reconhecível, devolve o nome inteiro.
 *
 * @example ucNomeCurto("Área de Proteção Ambiental Aldeia-Beberibe", "Área de Proteção Ambiental") // "Aldeia-Beberibe"
 */
export const ucNomeCurto = (nome: string, categoria: string): string => {
  const alvo = semAcento(nome);
  const prefixo = prefixos(categoria).find((candidato) =>
    alvo.startsWith(`${semAcento(candidato)} `),
  );
  const curto = prefixo ? depoisDe(nome, prefixo, categoria) : "";

  return nomeValido(curto) ? curto : nome;
};

/**
 * Sigla usual da categoria do SNUC; null para Parque e Floresta.
 *
 * @example ucSigla("Área de Proteção Ambiental") // "APA"
 */
export const ucSigla = (categoria: string): string | null =>
  SIGLAS[categoria] ?? null;

/**
 * Rótulo curto da UC no resumo do celular: sigla e nome curto, ou o nome
 * inteiro quando a categoria não tem sigla.
 *
 * @example ucRotuloCurto({ nome: "Área de Proteção Ambiental Aldeia-Beberibe", categoria: "Área de Proteção Ambiental" }) // "APA Aldeia-Beberibe"
 */
export const ucRotuloCurto = ({
  nome,
  categoria,
}: Pick<UcUnidade, "nome" | "categoria">): string => {
  const sigla = ucSigla(categoria);
  const curto = ucNomeCurto(nome, categoria);

  // Sem forma curta, o nome inteiro já diz a categoria: "REVIS Refúgio…"
  // repetiria.
  return sigla && curto !== nome ? `${sigla} ${curto}` : nome;
};

/**
 * Legenda dos cards e dos big numbers: nome curto e fonte. Sem UC (carregando
 * ou com erro), nenhuma, para não sobrar " · CNUC ago/2026" solto.
 *
 * @example ucLegenda(aldeia, "CNUC ago/2026") // "Aldeia-Beberibe · CNUC ago/2026"
 */
export const ucLegenda = (
  { nome, categoria }: Pick<UcUnidade, "nome" | "categoria">,
  fonte: string,
): string | undefined =>
  nome ? `${ucNomeCurto(nome, categoria)} · ${fonte}` : undefined;

/**
 * Opções do combobox. Nomes repetidos (RPPN "Fazenda Boa Vista" tem três
 * códigos no mesmo município) ganham o código do CNUC para se distinguirem.
 *
 * @example ucOpcoesRotuladas([{ cdCnuc: "1389", nome: "…" }, { cdCnuc: "1391", nome: "…" }])[0].label // "… (CNUC 1389)"
 */
export const ucOpcoesRotuladas = (
  opcoes: readonly UcOpcao[],
): { value: string; label: string }[] => {
  const vezes = new Map<string, number>();

  opcoes.forEach(({ nome }) => vezes.set(nome, (vezes.get(nome) ?? 0) + 1));

  return opcoes.map(({ cdCnuc, nome }) => ({
    value: cdCnuc,
    label: (vezes.get(nome) ?? 0) > 1 ? `${nome} (CNUC ${cdCnuc})` : nome,
  }));
};
