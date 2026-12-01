import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BellIcon, GlobeIcon, KeyRoundIcon, LogOutIcon, ShieldIcon, Trash2Icon, UserRoundPenIcon, UsersIcon } from "lucide-react";
import { MenuBadge, MenuDisclosure, MenuLink, MenuList } from "@/components/menu-list";
import { signOut } from "@/app/_actions/sign-out";
import { AppHeader } from "@/components/app-header";
import { GroupGate } from "@/components/group-gate";
import { getActiveMembership, getUserId } from "@/lib/session";
import { AccountDeletionCard } from "./_components/account-deletion-card";
import { getDeletionRequestCount } from "@/app/admin/_data-access/get-deletion-requests";
import { createClient } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/platform-admin";
import { Button } from "@/components/ui/button";
import { PushCard } from "./_components/push-card";
import { MeHero } from "./_components/me-hero";
import { MyCards } from "./_components/my-cards";
import { OwnPhotoCard } from "./_components/own-photo-card";
import { OwnProfileCard } from "./_components/own-profile-card";
import { PasswordCard } from "./_components/password-card";
import { getMe } from "./_data-access/get-me";

/** Notificações só existem com a chave pública configurada (a mesma checagem do `PushCard`). */
const HAS_PUSH = Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);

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

  return (
    <>
      <AppHeader currentPlayer={me} />
      {/* key: trocou de conta na mesma aba, os formulários recomeçam do zero. */}
      <main key={me.id} className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
        <MeHero me={me} level={data.progression.level} groupName={data.groupName} balance={data.balance} />

        {/* "Minha carreira" (Estatísticas e Coleção) saiu em 2026-12-01: as duas portas já estão na Home, embaixo da sua carta
            (pedido do dono do app: "não vejo a necessidade de estar aqui se já estão na home"). */}

        <MyCards me={me} cards={data.cards} market={data.market} />

        {/* Gestão e conta em listas agrupadas (pedido do dono do app em 2026-12-01: "mais enxuto, sem perder nenhuma função"):
            antes, cada porta era um cartão com título e frase, um embaixo do outro. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          <OwnPhotoCard member={data.photoMember} />
          <div className="flex flex-col gap-6">
            {(isOwner || isAdmin) && (
              <MenuList title="Gestão">
                {isOwner && <MenuLink href="/elenco" icon={UsersIcon} label="Gerenciar elenco" />}
                {isAdmin && (
                  <MenuLink
                    href="/admin"
                    icon={ShieldIcon}
                    label="Painel da plataforma"
                    aside={
                      pendingDeletions > 0 && (
                        <MenuBadge label={`${pendingDeletions} ${pendingDeletions === 1 ? "pedido" : "pedidos"} de exclusão de conta`}>
                          {pendingDeletions}
                        </MenuBadge>
                      )
                    }
                  />
                )}
              </MenuList>
            )}

            <MenuList title="Conta">
              {HAS_PUSH && (
                <MenuDisclosure icon={BellIcon} label="Notificações">
                  <PushCard bare />
                </MenuDisclosure>
              )}
              <MenuDisclosure icon={GlobeIcon} label="Você na Comunidade">
                <p className="text-sm text-muted-foreground">
                  Sua carta, seu apelido, seus pontos, gols e suas conquistas aparecem para outras peladas. Suas notas, seu nome
                  completo e seu usuário nunca aparecem.
                </p>
              </MenuDisclosure>
              <MenuDisclosure icon={UserRoundPenIcon} label="Seu nome e apelido">
                <OwnProfileCard />
              </MenuDisclosure>
              <MenuDisclosure icon={KeyRoundIcon} label="Sua senha">
                <PasswordCard login={data.login} />
              </MenuDisclosure>
              <MenuDisclosure icon={Trash2Icon} iconClassName="text-muted-foreground" label="Apagar minha conta">
                <AccountDeletionCard requestedAt={deletionRequestedAt} />
              </MenuDisclosure>
            </MenuList>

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
