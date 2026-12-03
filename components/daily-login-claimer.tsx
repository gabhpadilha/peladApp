"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { claimDailyLogin } from "@/app/_actions/daily-login";
import { DailyLoginDialog } from "@/components/daily-login-dialog";
import type { LoginCalendar } from "@/lib/daily-login";
import type { MyPack } from "@/lib/packs";

const todayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" });
const STORAGE_KEY = "cancha:daily-login";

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
    // Sem armazenamento (aba anônima): só chama de novo na próxima tela; o banco não paga duas vezes.
  }
}

type Claimed = { calendar: LoginCalendar; newPacks: MyPack[] };

/**
 * Recolhe o bônus diário no primeiro acesso do dia, em qualquer tela logada (fica no cabeçalho). O banco decide e não paga duas
 * vezes; o `localStorage` só evita chamar a cada navegação. Dia novo: abre o aviso com o calendário e atualiza o saldo.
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
        if (isStale || !result.success) return;
        writeClaimedDay(today);
        if (!result.isNew || !result.calendar) return;
        setClaimed({ calendar: result.calendar, newPacks: result.newPacks });
        setIsOpen(true);
        router.refresh();
      })
      .catch((error: unknown) => console.error("DailyLoginClaimer: falhou", error));
    return () => {
      isStale = true;
    };
  }, [router]);

  if (!claimed) return null;
  return <DailyLoginDialog calendar={claimed.calendar} newPacks={claimed.newPacks} mode="claimed" open={isOpen} onOpenChange={setIsOpen} />;
}
