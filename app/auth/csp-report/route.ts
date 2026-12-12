import type { NextRequest } from "next/server";

/** Tamanho máximo lido de um aviso (um relatório normal tem menos de 1 KB). */
const MAX_REPORT_BYTES = 4096;

/**
 * Recebe os avisos do CSP em modo de teste (`Content-Security-Policy-Report-Only`, revisão de segurança de
 * 2026-12-12): o navegador conta o que a regra bloquearia, sem bloquear nada. Só grava no log da Vercel
 * ("csp-report") para decidir, depois de uns dias, se dá para ligar a regra de verdade. Fica em `/auth`
 * porque o navegador manda o aviso também da tela de login, sem sessão.
 */
export async function POST(request: NextRequest) {
  const body = (await request.text()).slice(0, MAX_REPORT_BYTES);
  console.warn("csp-report", body);
  return new Response(null, { status: 204 });
}
