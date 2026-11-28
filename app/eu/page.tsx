import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BarChart3Icon, ChevronRightIcon, GlobeIcon, Layers3Icon, LogOutIcon, ShieldIcon, UsersIcon } from "lucide-react";
import { signOut } from "@/app/_actions/sign-out";
import { AppHeader } from "@/components/app-header";
import { CoinPill } from "@/components/coin-pill";
import { GroupGate } from "@/components/group-gate";
import { CardViewer } from "@/components/card-viewer";
import { PlayerCard } from "@/components/player-card";
import { getActiveMembership, getUserId } from "@/lib/session";
import { AccountDeletionCard } from "./_components/account-deletion-card";
import { getDeletionRequestCount } from "@/app/admin/_data-access/get-deletion-requests";
import { createClient } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/platform-admin";
import { Button } from "@/components/ui/button";
import { POSITION_LABELS } from "@/types/player";
import { AccountDisclosure } from "./_components/account-disclosure";
import { PushCard } from "./_components/push-card";
import { WhatsAppCard } from "./_components/whatsapp-card";
import { MyCards } from "./_components/my-cards";
import { OwnPhotoCard } from "./_components/own-photo-card";
import { OwnProfileCard } from "./_components/own-profile-card";
import { PasswordCard } from "./_components/password-card";
import { getMe } from "./_data-access/get-me";

export const metadata: Metadata = {
  title: "Eu · Cancha Club",
};

/** A própria conta: carta, Minhas cartas, Gerenciar elenco (Administrador), foto, nome e apelido, senha e sair. */
export default function MePage() {
  return (
    // Tudo aqui depende da sessão: faz streaming atrás do Suspense.
    <Suspense fallback={<MeSkeleton />}>
      <GroupGate nextPath="/eu">
        <MeContent />
      </GroupGate>
    </Suspense>
  );
}

async function MeContent() {
  const data = await getMe();
  if (!data) notFound();
  const { me } = data;
  // Só o Administrador: o Elenco saiu da barra de baixo do celular e mora aqui.
  const userId = await getUserId();
  const isOwner = userId ? ((await getActiveMembership(userId))?.isOwner ?? false) : false;
  const isAdmin = userId ? await isPlatformAdmin(userId) : false;
  const deletionRequestedAt = (await (await createClient()).rpc("get_my_deletion_request")).data ?? null;
  const pendingDeletions = isAdmin ? await getDeletionRequestCount() : 0;
  // Vínculo com o bot do WhatsApp: só o final do número sai daqui.
  const { data: whatsapp } = await (await createClient()).from("whatsapp_links").select("phone").maybeSingle();

  return (
    <>
      <AppHeader currentPlayer={me} />
      {/* key: trocou de conta na mesma aba, os formulários recomeçam do zero. */}
      <main key={me.id} className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{data.groupName}</p>
          <h1 className="font-display text-4xl leading-none font-extrabold uppercase">Eu</h1>
        </div>

        <div className="flex items-center gap-4">
          <CardViewer player={me} className="w-[46%] max-w-52 shrink-0 sm:w-60 sm:max-w-none">
            <PlayerCard player={me} size="fill" />
          </CardViewer>
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            <p className="truncate font-display text-3xl leading-none font-bold">{me.nickname}</p>
            <p className="text-sm text-muted-foreground">
              {POSITION_LABELS[me.position]} · Nível {data.progression.level}
            </p>
            <CoinPill value={data.balance} />
          </div>
        </div>

        <section aria-labelledby="career-title" className="flex flex-col gap-2">
          <h2 id="career-title" className="font-display text-lg font-bold tracking-wide uppercase">
            Minha carreira
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                href: `/jogadores/${me.id}`,
                icon: BarChart3Icon,
                title: "Estatísticas",
                text: [me.ovr !== null ? `OVR ${me.ovr}` : null, data.career.rankPosition ? `${data.career.rankPosition}º no ranking` : null]
                  .filter(Boolean)
                  .join(" · ") || "Notas, gols e histórico",
              },
              {
                href: `/jogadores/${me.id}/colecao`,
                icon: Layers3Icon,
                title: "Coleção",
                text:
                  data.career.awardCount === 0
                    ? "Suas cartas especiais"
                    : `${data.career.awardCount} ${data.career.awardCount === 1 ? "carta especial" : "cartas especiais"}`,
              },
            ].map(({ href, icon: Icon, title, text }) => (
              <Link
                key={href}
                href={href}
                className="flex min-h-24 flex-col justify-between gap-2 rounded-xl border bg-card p-4 transition-colors hover:bg-muted"
              >
                <span className="flex items-center justify-between">
                  <Icon aria-hidden className="size-5 text-primary" />
                  <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
                </span>
                <span className="flex flex-col">
                  <span className="text-base font-medium">{title}</span>
                  <span className="text-xs text-muted-foreground">{text}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <MyCards me={me} cards={data.cards} market={data.market} />

        {isOwner && (
          <Link
            href="/elenco"
            className="flex min-h-16 items-center gap-3 rounded-xl border bg-card px-4 transition-colors hover:bg-muted"
          >
            <UsersIcon aria-hidden className="size-5 shrink-0 text-primary" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-medium">Gerenciar elenco</span>
              <span className="text-sm text-muted-foreground">Cadastrar jogadores, redefinir senhas e dar acesso de organizador.</span>
            </span>
            <ChevronRightIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          </Link>
        )}

        {isAdmin && (
          <Link
            href="/admin"
            className="flex min-h-16 items-center gap-3 rounded-xl border bg-card px-4 transition-colors hover:bg-muted"
          >
            <ShieldIcon aria-hidden className="size-5 shrink-0 text-primary" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-medium">Painel da plataforma</span>
              <span className="text-sm text-muted-foreground">
                {pendingDeletions > 0 ? `${pendingDeletions} ${pendingDeletions === 1 ? "pedido" : "pedidos"} de exclusão de conta · ` : ""}Peladas, planos, suspensão e novas peladas.
              </span>
            </span>
            <ChevronRightIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          </Link>
        )}

        <PushCard />

        <WhatsAppCard linkedEnding={whatsapp ? whatsapp.phone.slice(-4) : null} />

        <section className="flex items-start gap-3 rounded-xl border bg-card p-4">
          <GlobeIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-base font-medium">Você faz parte da Comunidade</p>
            <p className="text-sm text-muted-foreground">
              Sua carta, seu apelido, seus pontos, gols e suas conquistas aparecem para outras peladas. Suas notas, seu nome
              completo e seu usuário nunca aparecem.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:items-start">
          <OwnPhotoCard member={data.photoMember} />
          <div className="flex flex-col gap-3">
            <AccountDisclosure title="Seu nome e apelido">
              <OwnProfileCard />
            </AccountDisclosure>
            <AccountDisclosure title="Sua senha">
              <PasswordCard login={data.login} />
            </AccountDisclosure>
            <AccountDisclosure title="Apagar minha conta">
              <AccountDeletionCard requestedAt={deletionRequestedAt} />
            </AccountDisclosure>
            <form action={signOut}>
              <Button
                type="submit"
                variant="outline"
                size="lg"
                className="h-11 w-full gap-2 text-base text-destructive hover:text-destructive"
              >
                <LogOutIcon aria-hidden className="size-5" />
                Sair da conta
              </Button>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}

function MeSkeleton() {
  return (
    <>
      <AppHeader />
      <main aria-busy className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
        <div className="h-16 animate-pulse rounded-xl bg-card" />
        <div className="h-40 animate-pulse rounded-xl bg-card" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-xl bg-card" />
          ))}
        </div>
      </main>
    </>
  );
}
