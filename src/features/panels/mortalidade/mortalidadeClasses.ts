import type { QgisClass } from "@/features/panelMap/geodataTypes";

// IMPORTANT: Baixa abaixo de 20, Média de 20 a menos de 50 e Alta de 50 em
// diante, as faixas do ⓘ do mapa (revisão de conteúdo, Lucianna, 11/12/2026).
// Substitui a decisão de 03/12/2026 de seguir o QGIS do Drive
// (10MortalidadeInf.qgz: Médio até 49 inclusive, Alto acima de 49): a
// legenda passou a mostrar as faixas, como no IDH, e precisa dizer o mesmo
// que o ⓘ e as cores. Com isso, de 1 a 5 municípios por ano entre 49 e 50
// (ex.: Joca Marques-PI, 49,18, 2021) voltam de Alta para Média.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo
// (`(lower, upper]`). Para 20 e 50 abrirem a classe de cima, o teto fica
// `ABAIXO_DE` deles. A taxa é óbitos × 1000 / nascidos sem arredondar: fora
// do valor exato, ela fica a mais de 0,001 de qualquer inteiro (1000 / um
// milhão de nascidos), bem acima da folga.
// A última fica aberta: um município pequeno chega a 111 por mil (Parari-PB,
// 2 óbitos em 18 nascidos, 2025). As cores são as do Figma.
const FOLGA = 1e-6;
const ABAIXO_DE = (limite: number) => limite - FOLGA;

export const MORTALIDADE_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: ABAIXO_DE(20), label: "Baixa (< 20)", color: "#FFC8CC" },
  {
    lower: ABAIXO_DE(20),
    upper: ABAIXO_DE(50),
    label: "Média (≥ 20 - < 50)",
    color: "#FD6C76",
  },
  {
    lower: ABAIXO_DE(50),
    upper: Number.MAX_SAFE_INTEGER,
    label: "Alta (≥ 50)",
    color: "#BF1621",
  },
];
