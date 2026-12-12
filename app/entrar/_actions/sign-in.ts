"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clearLoginFailures, getLoginRateKeys, isLoginBlocked, recordLoginFailure } from "@/lib/rate-limit";
import { getSafeRedirectPath } from "@/lib/safe-redirect";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { usernameToEmail } from "@/lib/username";
import type { FieldErrors } from "@/types/member-schema";
import { signInSchema, type SignInInput } from "../_schemas/sign-in-schema";

const TOO_MANY_ATTEMPTS = "Muitas tentativas. Espere um minuto e tente de novo.";

export type SignInResult = {
  success: false;
  message: string;
  errors?: FieldErrors<SignInInput>;
};

/**
 * Login com usuário (ou e-mail, nas contas antigas) e senha; em caso de
 * sucesso redireciona para `next`. Usuário vira o e-mail técnico do Auth.
 */
export async function signIn(input: SignInInput, next?: string): Promise<SignInResult> {
  const validation = signInSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      message: "Preencha usuário e senha para entrar.",
      errors: z.flattenError(validation.error).fieldErrors,
    };
  }

  if (!hasSupabaseEnv()) {
    console.error("Supabase ainda não configurado (.env.local).");
    return { success: false, message: "O login está fora do ar do nosso lado. Tente de novo em instantes." };
  }

  const { login, password } = validation.data;
  const email = login.includes("@") ? login : usernameToEmail(login);

  // Limite de senhas erradas por usuário e por IP (revisão de segurança de 2026-12-12): mesma mensagem do limite do Supabase.
  const rateKeys = await getLoginRateKeys(email);
  if (await isLoginBlocked(rateKeys)) {
    return { success: false, message: TOO_MANY_ATTEMPTS };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.status !== 429) await recordLoginFailure(rateKeys);
    // Jogador desativado pelo organizador: a conta fica bloqueada no Auth.
    if (error.code === "user_banned") {
      return { success: false, message: "Sua conta foi desativada. Fale com o Administrador da pelada." };
    }
    return {
      success: false,
      message:
        error.status === 429
          ? TOO_MANY_ATTEMPTS
          : "Usuário ou senha incorretos.",
    };
  }

  await clearLoginFailures(rateKeys);
  redirect(getSafeRedirectPath(next));
}
