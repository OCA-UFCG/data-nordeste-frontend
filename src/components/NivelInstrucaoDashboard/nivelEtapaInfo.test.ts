import { describe, expect, it } from "vitest";
import {
  NIVEL_ETAPA_INFO,
  type NivelEtapaInfo,
} from "@/components/NivelInstrucaoDashboard/nivelEtapaInfo";
import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

const NIVEIS = ["sem", "fund", "medio", "sup"] as const;

const INFO_KEYS: readonly (keyof NivelEtapaInfo)[] = [
  "bigNumber",
  "bigNumberPct",
  "serie",
  "map",
  "corIdade",
];

// O texto corrido do ⓘ, sem a marcação de negrito.
const plain = (text: ProtoInfoText): string =>
  typeof text === "string"
    ? text
    : text
        .map((runs) =>
          runs
            .map((run) => (typeof run === "string" ? run : run.bold))
            .join(""),
        )
        .join("\n");

// A categoria que só o ⓘ da própria etapa pode citar.
const SIGNATURE: Record<NivelKey, string> = {
  sem: "sem instrução ou com ensino fundamental incompleto",
  fund: "fundamental completo e médio incompleto",
  medio: "médio completo e superior incompleto",
  sup: "ensino superior completo",
};

// Fim comum aos ⓘ dos quatro mapas (itens 19 e 21 do feedback).
const MAPA_FECHO =
  "O valor é calculado sobre o total de adultos do município. Na legenda, o número entre parênteses indica quantos municípios estão em cada faixa percentual.";

// Feedback do nível de instrução (12/2026), itens 8–30 das abas de etapa.
describe("NIVEL_ETAPA_INFO", () => {
  // A Obs. trata do fundamental de nove anos: o documento a põe só nas abas
  // em que ele pesa (Sem Instrução e Fundamental), e nunca nos mapas.
  it.each([
    ["sem", true],
    ["fund", true],
    ["medio", false],
    ["sup", false],
  ] as const)(
    "%s: Obs. nos números, na série e em cor ou raça = %s",
    (nivel, comObs) => {
      const info = NIVEL_ETAPA_INFO[nivel];

      (["bigNumber", "bigNumberPct", "serie", "corIdade"] as const).forEach(
        (key) =>
          expect(plain(info[key]).includes("oito para nove anos")).toBe(comObs),
      );
      expect(plain(info.map)).not.toContain("oito para nove anos");
    },
  );

  // O item 28 chegou com o texto do Médio no ⓘ do Superior.
  it.each(NIVEIS)("%s: nenhum ⓘ cita a categoria de outra etapa", (nivel) => {
    NIVEIS.filter((outra) => outra !== nivel).forEach((outra) =>
      INFO_KEYS.forEach((key) =>
        expect(plain(NIVEL_ETAPA_INFO[nivel][key])).not.toContain(
          SIGNATURE[outra],
        ),
      ),
    );
  });

  // Itens 19 e 21 para Fundamental e Médio; Sem Instrução e Superior seguem
  // o mesmo molde a pedido da Lucianna (comentário de 14/12/2026).
  it.each([
    [
      "sem",
      "O mapa mostra o percentual de adultos sem instrução ou com ensino fundamental incompleto.",
    ],
    [
      "fund",
      "O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino fundamental.",
    ],
    [
      "medio",
      "O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino médio.",
    ],
    [
      "sup",
      "O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino superior.",
    ],
  ] as const)("%s: mapa com o texto do feedback", (nivel, abertura) => {
    expect(plain(NIVEL_ETAPA_INFO[nivel].map)).toBe(
      `${abertura} ${MAPA_FECHO}`,
    );
  });

  it("sup: série com o texto adaptado ao superior", () => {
    expect(plain(NIVEL_ETAPA_INFO.sup.serie)).toBe(
      "Dinâmica temporal do número de pessoas de 25 anos ou mais de idade com ensino superior completo, com base nos dados dos Censos Demográficos de 2000, 2010 e 2022, considerando o recorte geográfico selecionado. Essa categoria contempla as pessoas que concluíram um curso de graduação. A comparação entre os três censos permite acompanhar as mudanças no contingente populacional com esse nível de instrução ao longo do período analisado.",
    );
  });
});
