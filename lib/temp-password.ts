import "server-only";
import { randomInt } from "node:crypto";

/** Sem letras/dígitos que se confundem (0/o, 1/l/i) ao ditar ou copiar do WhatsApp. */
const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";

function pick(alphabet: string, length: number): string {
  return Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join("");
}

/**
 * Senha gerada fácil de repassar, ex.: "pelada-4827-kxm-tpz". Vale até o jogador
 * trocar (opcional, em Eu → "Sua senha").
 */
export function generateTempPassword(): string {
  // 2 grupos de letras (revisão de segurança de 2026-12-12): ~600 bilhões de combinações, contra ~50 milhões antes.
  return `pelada-${pick(DIGITS, 4)}-${pick(LETTERS, 3)}-${pick(LETTERS, 3)}`;
}
