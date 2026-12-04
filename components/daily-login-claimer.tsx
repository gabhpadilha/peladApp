"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { claimDailyLogin } from "@/app/_actions/daily-login";
import { DailyLoginDialog } from "@/components/daily-login-dialog";
import type { LoginCalendar } from "@/lib/daily-login";
import type { MyPack } from "@/lib/packs";

const todayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
/** Último dia em que ESTE aparelho mostrou o aviso (o banco guarda o recolhimento; aqui é só para não repetir o popup no dia). */
const STORAGE_KEY = "cancha:daily-login-seen";

function readClaimedDay(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeClaimedDay(day: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, day);
  } catch {
    // Sem armazenamento (aba anônima): o aviso pode voltar numa próxima tela; o banco não paga duas vezes.
  }
}

type Claimed = { calendar: LoginCalendar; todayPacks: MyPack[] };

/**
 * Primeiro acesso do dia neste aparelho, em qualquer tela logada (fica no cabeçalho): recolhe o bônus (o banco não paga duas vezes)
 * e SEMPRE abre o aviso com o que o jogador ganhou hoje, mesmo que o dia já tivesse sido registrado em outro aparelho (pedido do
 * dono do app em 2026-12-03: "abri o app pela primeira vez no dia, já abre com o modalzinho indicando o que eu ganhei").
 */
export function DailyLoginClaimer() {
  const router = useRouter();
  const [claimed, setClaimed] = useState<Claimed | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const today = todayFormatter.format(new Date());
    if (readClaimedDay() === today) return;
    let isStale = false;
    void claimDailyLogin()
      .then((result) => {
        // Sem calendário (antes do lançamento ou banco fora): não marca, tenta de novo na próxima tela.
        if (isStale || !result.success || !result.calendar?.isTodayDone) return;
        writeClaimedDay(today);
        setClaimed({ calendar: result.calendar, todayPacks: result.todayPacks });
        setIsOpen(true);
        router.refresh();
      })
      .catch((error: unknown) => console.error("DailyLoginClaimer: falhou", error));
    return () => {
      isStale = true;
    };
  }, [router]);

  if (!claimed) return null;
  return <DailyLoginDialog calendar={claimed.calendar} todayPacks={claimed.todayPacks} mode="claimed" open={isOpen} onOpenChange={setIsOpen} />;
}
