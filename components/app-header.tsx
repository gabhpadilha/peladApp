import { Suspense } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { DailyLoginClaimer } from "@/components/daily-login-claimer";
import { ChristmasLights, ChristmasLogoSnow, ChristmasSnowfall } from "@/components/christmas-decor";
import { MainNav, MainNavPlaceholder, type MainNavProps } from "@/components/main-nav";
import { LevelBadge } from "@/components/player-card";
import { getUnopenedPackCount } from "@/lib/pack-count";
import { getActiveMembership, getUserId } from "@/lib/session";
import { hasArcadeRunsToday } from "@/lib/arcade-status";
import { ArcadeHeaderButton } from "@/components/arcade-header-button";
import type { Player } from "@/types/player";

type AppHeaderProps = {
  /** Jogador logado (selo de nível no "Eu" do computador e no canto do cabeçalho do celular). Omitido onde ainda não há carta para mostrar. */
  currentPlayer?: Player;
};

/** Lê na sessão se é o Administrador (botão Elenco). Deduplicado por requisição em `lib/session.ts`. */
async function NavWithAccess(props: Omit<MainNavProps, "isOwner">) {
  const userId = await getUserId();
  const membership = userId ? await getActiveMembership(userId) : null;
  const unopenedPacks = membership ? await getUnopenedPackCount() : 0;
  return (
    <>
      <MainNav {...props} isOwner={membership?.isOwner ?? false} unopenedPacks={unopenedPacks} />
      {/* Bônus diário: recolhe no primeiro acesso do dia (só uma das duas barras, para não chamar duas vezes). */}
      {membership && props.variant === "bottom" && <DailyLoginClaimer />}
    </>
  );
}

/** Botão do Cancha Arcade: só para quem está numa pelada; a bolinha aparece enquanto há runs que valem hoje. */
async function ArcadeEntry() {
  const userId = await getUserId();
  const membership = userId ? await getActiveMembership(userId) : null;
  if (!membership) return null;
  return <ArcadeHeaderButton hasRuns={await hasArcadeRunsToday(membership.groupId)} />;
}

/**
 * Cabeçalho com o logo e a navegação principal: no computador, os botões ficam
 * aqui em cima; no celular, numa barra fixa no pé da tela (uma navegação por aparelho).
 */
export function AppHeader({ currentPlayer }: AppHeaderProps) {
  return (
    <>
      {/* Fundo sólido, sem `backdrop-blur`: com as luzes de Natal piscando dentro, o desfoque de fundo quebrava a tela no Android (2026-12-03). */}
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-2 px-4">
          <Link href="/" className="relative">
            <BrandLogo />
            {/* Natal: neve no canto de cima da marca (a marca tem ~22 px de largura). */}
            <ChristmasLogoSnow className="-top-[3px] left-[14px]" />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
          <Suspense fallback={<MainNavPlaceholder variant="top" currentPlayer={currentPlayer} />}>
            <NavWithAccess variant="top" currentPlayer={currentPlayer} />
          </Suspense>
          <Suspense fallback={null}>
            <ArcadeEntry />
          </Suspense>
          {/* Celular: só o selo de nível no canto, levando à própria conta (o "Eu" fica na barra de baixo). */}
          {currentPlayer && (
            <Link
              href="/eu"
              aria-label={`Eu · Nível ${currentPlayer.level ?? 0}`}
              className="-mr-1 flex size-11 items-center justify-center sm:hidden"
            >
              <LevelBadge player={currentPlayer} className="h-9 w-[25px]" />
            </Link>
          )}
          </div>
        </div>
        <ChristmasLights placement="header" className="top-full" />
      </header>
      <ChristmasSnowfall />
      {/* Fora do header: a barra de baixo é `fixed` e não depende do cabeçalho. */}
      <Suspense fallback={<MainNavPlaceholder variant="bottom" />}>
        <NavWithAccess variant="bottom" />
      </Suspense>
    </>
  );
}
