import type { PlayerPosition } from "@/types/player";
import { FIELD_OUTFIELD_POSITIONS, FUTSAL_OUTFIELD_POSITIONS } from "@/types/player";

/**
 * Formatos de pelada (2026-12-03; Fut 7 em 2026-12-11, pedido do dono do app; design em docs/superpowers/specs/2026-12-03-formatos-de-pelada-design.md).
 * O formato é da pelada (`groups.format`) e define o sorteio (titulares por time), as posições do Elenco e o esquema da mesa
 * tática. Notas, OVR, prêmios e cartas não mudam: toda posição que não é goleiro é linha.
 */
export const MATCH_FORMATS = ["futsal", "fut7", "society", "campo"] as const;
export type MatchFormat = (typeof MATCH_FORMATS)[number];

/** Uma linha do esquema na mesa: as posições lado a lado, da esquerda para a direita. */
export type FormationRow = readonly PlayerPosition[];

/** Um esquema que o organizador pode escolher na mesa tática (o primeiro da lista é o padrão do formato). */
export type FormationScheme = { scheme: string; rows: readonly FormationRow[] };

export type MatchFormatInfo = {
  label: string;
  /** Titulares por time (1 goleiro + o resto na linha). */
  playersPerTeam: number;
  /** "1-2-1", "3-3-1", "4-4-2". */
  scheme: string;
  /** Esquema na mesa tática, do ataque (em cima) para o gol (embaixo). */
  rows: readonly FormationRow[];
  /**
   * Outros esquemas que o organizador escolhe na mesa tática, por time (Fut 7, 2026-12-11). Vazio: o formato tem um esquema só.
   * O primeiro é sempre o padrão (`scheme` e `rows` acima).
   */
  schemes: readonly FormationScheme[];
  /** Posições que o Elenco oferece (o goleiro é igual em todos). */
  positions: readonly PlayerPosition[];
  /** Mínimo sugerido de presentes para a rodada gerar pacote: 2 times completos. */
  suggestedPackMinPlayers: number;
  /** Onde se joga ("quadra" no futsal, "campo" nos outros), para os textos. */
  venue: string;
};

export const MATCH_FORMAT_INFO: Record<MatchFormat, MatchFormatInfo> = {
  futsal: {
    label: "Futsal",
    playersPerTeam: 5,
    scheme: "1-2-1",
    rows: [["PIV"], ["ALA", "ALA"], ["FIX"], ["GOL"]],
    schemes: [],
    positions: [...FUTSAL_OUTFIELD_POSITIONS, "GOL"],
    suggestedPackMinPlayers: 10,
    venue: "quadra",
  },
  // Fut 7 (2026-12-11, pedido do dono do app para a FUT TERÇA EXPRESSO): 6 na linha e 1 no gol, com o esquema escolhido na mesa.
  fut7: {
    label: "Fut 7",
    playersPerTeam: 7,
    scheme: "2-3-1",
    rows: [["ATA"], ["MEI", "VOL", "MEI"], ["ZAG", "ZAG"], ["GOL"]],
    schemes: [
      { scheme: "2-3-1", rows: [["ATA"], ["MEI", "VOL", "MEI"], ["ZAG", "ZAG"], ["GOL"]] },
      { scheme: "3-2-1", rows: [["ATA"], ["MEI", "MEI"], ["LAT", "ZAG", "LAT"], ["GOL"]] },
      { scheme: "2-2-2", rows: [["ATA", "ATA"], ["MEI", "MEI"], ["ZAG", "ZAG"], ["GOL"]] },
      { scheme: "3-1-2", rows: [["ATA", "ATA"], ["VOL"], ["LAT", "ZAG", "LAT"], ["GOL"]] },
    ],
    positions: [...FIELD_OUTFIELD_POSITIONS, "GOL"],
    suggestedPackMinPlayers: 14,
    venue: "campo",
  },
  society: {
    label: "Society",
    playersPerTeam: 8,
    scheme: "3-3-1",
    rows: [["ATA"], ["MEI", "VOL", "MEI"], ["LAT", "ZAG", "LAT"], ["GOL"]],
    schemes: [],
    positions: [...FIELD_OUTFIELD_POSITIONS, "GOL"],
    suggestedPackMinPlayers: 16,
    venue: "campo",
  },
  campo: {
    label: "Campo",
    playersPerTeam: 11,
    scheme: "4-4-2",
    rows: [["ATA", "ATA"], ["MEI", "VOL", "VOL", "MEI"], ["LAT", "ZAG", "ZAG", "LAT"], ["GOL"]],
    schemes: [],
    positions: [...FIELD_OUTFIELD_POSITIONS, "GOL"],
    suggestedPackMinPlayers: 22,
    venue: "campo",
  },
};

export function isMatchFormat(value: unknown): value is MatchFormat {
  return typeof value === "string" && (MATCH_FORMATS as readonly string[]).includes(value);
}

/** Formato vindo do banco; qualquer valor estranho vira futsal (o padrão). */
export function toMatchFormat(value: unknown): MatchFormat {
  return isMatchFormat(value) ? value : "futsal";
}

/** Linhas do esquema de um time na mesa: o escolhido pelo organizador, se o formato o oferece; senão, o padrão do formato. */
export function formationRows(format: MatchFormat, scheme: string | null | undefined): readonly FormationRow[] {
  const info = MATCH_FORMAT_INFO[format];
  return info.schemes.find((option) => option.scheme === scheme)?.rows ?? info.rows;
}

/** O esquema vale para o formato? (o que a mesa tática deixa escolher). */
export function isFormationScheme(format: MatchFormat, scheme: string): boolean {
  return MATCH_FORMAT_INFO[format].schemes.some((option) => option.scheme === scheme);
}
