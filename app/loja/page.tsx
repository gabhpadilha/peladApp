import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { GroupGate } from "@/components/group-gate";
import { CoinPill } from "@/components/coin-pill";
import { getMyLoginCalendar } from "@/lib/daily-login-data";
import { garraProgress, garraTotal } from "@/lib/garra";
import { COIN_RULES } from "@/lib/progression";
import { requireActiveMembership } from "@/lib/session";
import { CoinRules } from "./_components/coin-rules";
import { DailyLoginShortcut } from "./_components/daily-login-shortcut";
import { GarraCard } from "./_components/garra-card";
import { MyPacks } from "./_components/my-packs";
import { ShopContent } from "./_components/shop-content";
import { ShopPacksSection } from "./_components/shop-packs";
import { ShopTabs } from "./_components/shop-tabs";
import { getMyArcadeDays } from "./_data-access/get-my-arcade-days";
import { getMyPacks } from "./_data-access/get-my-packs";
import { getShop } from "./_data-access/get-shop";

export const metadata: Metadata = {
  title: "Loja · Cancha Club",
};

/** Loja: pacotes de skins pagos com CanchaCoins (só pacotes desde 2026-12-01). */
export default function ShopPage() {
  return (
    // A loja depende da sessão: faz streaming atrás do Suspense.
    <Suspense fallback={<ShopSkeleton />}>
      <GroupGate nextPath="/loja">
        <ShopPageContent />
      </GroupGate>
    </Suspense>
  );
}

async function ShopPageContent() {
  const membership = await requireActiveMembership("/loja");
  const [shop, packs, loginCalendar, arcadeDays] = await Promise.all([
    getShop(),
    getMyPacks(),
    getMyLoginCalendar(membership.groupId),
    getMyArcadeDays(),
  ]);
  if (!shop) notFound();
  // Garra e bônus diário só existem a partir do lançamento (antes, o calendário vem `null`).
  const garra = loginCalendar ? garraProgress(garraTotal(packs, arcadeDays)) : null;

  return (
    <>
      <AppHeader currentPlayer={shop.me} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{shop.groupName}</p>
            <h1 className="font-display text-4xl leading-none font-extrabold uppercase">Loja</h1>
            <p className="text-sm text-muted-foreground">
              Compre pacotes de skins com CanchaCoins. As cartas que você já tem ficam em{" "}
              <Link href="/eu#minhas-cartas" className="text-primary underline-offset-2 hover:underline">
                Eu → Minhas skins
              </Link>
              .
            </p>
          </div>
          <CoinPill value={shop.balance} className="mt-6 shrink-0" />
        </div>

        <ShopTabs current="loja" />

        {garra && loginCalendar && <GarraCard progress={garra} month={loginCalendar.month} />}
        {loginCalendar && <DailyLoginShortcut calendar={loginCalendar} />}

        <MyPacks packs={packs} />

        {/* Só pacotes desde 2026-12-01 (pedido do dono do app: "pode eliminar as personalizações premium, não faz mais sentido"):
            as vitrines de cartas à venda saíram; quem já comprou continua usando em Eu → Minhas skins. */}
        <ShopContent sale={shop.sale}>
          {shop.packs && <ShopPacksSection packs={shop.packs} balance={shop.balance} />}
        </ShopContent>

        <CoinRules rules={COIN_RULES} />
      </main>
    </>
  );
}

function ShopSkeleton() {
  return (
    <>
      <AppHeader />
      <main aria-busy className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
        <div className="h-20 animate-pulse rounded-xl bg-card" />
        <div className="h-96 animate-pulse rounded-xl bg-card" />
      </main>
    </>
  );
}
