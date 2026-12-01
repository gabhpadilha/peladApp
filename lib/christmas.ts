/**
 * Enfeites de Natal da interface (pisca-pisca, neve caindo e neve no canto da logo), pedido do dono do app em 2026-12-01.
 * Valem em dezembro inteiro, junto com o evento Destino, e somem sozinhos em 1º de janeiro.
 */
const CHRISTMAS_START = "12-01";
const CHRISTMAS_END = "12-31";

/** `today` em `AAAA-MM-DD` (horário de Brasília). */
export function isChristmasSeason(today: string): boolean {
  const monthDay = today.slice(5, 10);
  return monthDay >= CHRISTMAS_START && monthDay <= CHRISTMAS_END;
}
