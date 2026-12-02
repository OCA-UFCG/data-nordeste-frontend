import type { UcOpcao, UcUnidade } from "@/features/panels/ucs/ucUnidadePanel";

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
const ESFERAS = ["Natural Municipal", "Nacional", "Estadual", "Municipal"];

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

// Corta por palavras, não por caracteres: o nome pode vir com acentos
// decompostos, e o tamanho sem acento não bateria com o original.
const depoisDe = (nome: string, prefixo: string): string =>
  nome
    .split(" ")
    .slice(prefixo.split(" ").length)
    .join(" ")
    .replace(ESFERA_INICIAL, "")
    .replace(CONECTOR, "");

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
  const curto = prefixo ? depoisDe(nome, prefixo) : "";

  return INICIO_DE_NOME.test(curto) ? curto : nome;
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

  return sigla ? `${sigla} ${ucNomeCurto(nome, categoria)}` : nome;
};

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
