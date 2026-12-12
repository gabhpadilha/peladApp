import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient, hasAdminEnv } from "@/lib/supabase/admin";

/**
 * Limites de uso guardados no banco (`rate_limit_events`, revisão de segurança de 2026-12-12).
 * Regra de ouro: **nunca atrapalhar quem usa o app normalmente**. Se a chave secreta faltar, a tabela ainda não
 * existir ou o banco falhar, o limite deixa passar (o detalhe vai para o log). Usuário e IP viram um hash antes de
 * ir para o banco.
 */

const LOGIN_WINDOW_SECONDS = 15 * 60;
/** Senhas erradas seguidas para o mesmo usuário em 15 min (quem erra de verdade acerta bem antes). */
const LOGIN_MAX_FAILURES_PER_USER = 10;
/** Senhas erradas do mesmo IP em 15 min: folgado, porque a pelada inteira no Wi-Fi do vestiário divide o IP. */
const LOGIN_MAX_FAILURES_PER_IP = 60;

function hashKey(value: string): string {
  // A chave secreta só embaralha o valor (HMAC): sem ela, o hash não volta para o IP ou o usuário.
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "rate-limit").update(value).digest("hex");
}

/** IP de quem fez o pedido (a Vercel preenche `x-forwarded-for`/`x-real-ip`); `null` se não der para saber. */
async function getClientIp(): Promise<string | null> {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headerList.get("x-real-ip") || null;
}

type LoginKeys = { user: string; ip: string | null };

/** Chaves do login (usuário normalizado e IP), já em hash. */
export async function getLoginRateKeys(login: string): Promise<LoginKeys> {
  const ip = await getClientIp();
  return { user: hashKey(`user:${login.trim().toLowerCase()}`), ip: ip ? hashKey(`ip:${ip}`) : null };
}

/** O login está bloqueado por excesso de senhas erradas (por usuário ou por IP)? Na dúvida, `false`. */
export async function isLoginBlocked(keys: LoginKeys): Promise<boolean> {
  if (!hasAdminEnv()) return false;
  try {
    const admin = createAdminClient();
    const [byUser, byIp] = await Promise.all([
      admin.rpc("rate_limit_count", { p_bucket: "login_user", p_key: keys.user, p_window_seconds: LOGIN_WINDOW_SECONDS }),
      keys.ip
        ? admin.rpc("rate_limit_count", { p_bucket: "login_ip", p_key: keys.ip, p_window_seconds: LOGIN_WINDOW_SECONDS })
        : Promise.resolve({ data: 0, error: null }),
    ]);
    if (byUser.error || byIp.error) {
      console.error("isLoginBlocked", byUser.error ?? byIp.error);
      return false;
    }
    return (byUser.data ?? 0) >= LOGIN_MAX_FAILURES_PER_USER || (byIp.data ?? 0) >= LOGIN_MAX_FAILURES_PER_IP;
  } catch (error) {
    console.error("isLoginBlocked", error);
    return false;
  }
}

/** Anota uma senha errada (no usuário e no IP). Nunca lança. */
export async function recordLoginFailure(keys: LoginKeys): Promise<void> {
  if (!hasAdminEnv()) return;
  try {
    const admin = createAdminClient();
    const calls = [admin.rpc("rate_limit_record", { p_bucket: "login_user", p_key: keys.user })];
    if (keys.ip) calls.push(admin.rpc("rate_limit_record", { p_bucket: "login_ip", p_key: keys.ip }));
    const outcomes = await Promise.all(calls);
    const failed = outcomes.find((outcome) => outcome.error);
    if (failed) console.error("recordLoginFailure", failed.error);
  } catch (error) {
    console.error("recordLoginFailure", error);
  }
}

/** Login certo: zera as senhas erradas daquele usuário (as do IP seguem contando). Nunca lança. */
export async function clearLoginFailures(keys: LoginKeys): Promise<void> {
  if (!hasAdminEnv()) return;
  try {
    const { error } = await createAdminClient().rpc("rate_limit_clear", { p_bucket: "login_user", p_key: keys.user });
    if (error) console.error("clearLoginFailures", error);
  } catch (error) {
    console.error("clearLoginFailures", error);
  }
}

/**
 * Usa uma vaga do limite `limit` por `windowSeconds` para (bucket, chave). Devolve `false` só quando o limite
 * estourou de verdade; qualquer falha deixa passar.
 */
export async function takeRateLimit(bucket: string, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  if (!hasAdminEnv()) return true;
  try {
    const { data, error } = await createAdminClient().rpc("rate_limit_take", {
      p_bucket: bucket,
      p_key: hashKey(`${bucket}:${key}`),
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) {
      console.error("takeRateLimit", bucket, error);
      return true;
    }
    return data !== false;
  } catch (error) {
    console.error("takeRateLimit", bucket, error);
    return true;
  }
}
