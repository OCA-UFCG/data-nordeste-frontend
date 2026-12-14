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

const MAPA_ATUAL = "Participação, em cada município, no total de adultos.";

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

  it("fund e medio: mapa do feedback; sem e sup mantêm o atual", () => {
    expect(plain(NIVEL_ETAPA_INFO.fund.map)).toMatch(
      /^O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino fundamental\./,
    );
    expect(plain(NIVEL_ETAPA_INFO.medio.map)).toMatch(
      /^O mapa mostra o percentual de adultos cujo nível de escolaridade mais alto concluído é o ensino médio\./,
    );
    expect(NIVEL_ETAPA_INFO.sem.map).toBe(MAPA_ATUAL);
    expect(NIVEL_ETAPA_INFO.sup.map).toBe(MAPA_ATUAL);
  });

  it("sup: série com o texto adaptado ao superior", () => {
    expect(plain(NIVEL_ETAPA_INFO.sup.serie)).toBe(
      "Dinâmica temporal do número de pessoas de 25 anos ou mais de idade com ensino superior completo, com base nos dados dos Censos Demográficos de 2000, 2010 e 2022, considerando o recorte geográfico selecionado. Essa categoria contempla as pessoas que concluíram um curso de graduação. A comparação entre os três censos permite acompanhar as mudanças no contingente populacional com esse nível de instrução ao longo do período analisado.",
    );
  });
});
