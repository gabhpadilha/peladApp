import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronDownIcon, ChevronRightIcon, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Lista agrupada (pedido do dono do app em 2026-12-01: "mais enxuto, sem perder nenhuma função"): várias portas e ajustes
 * numa caixa só, uma linha de 52 px cada, ícone, título curto e, à direita, um detalhe pequeno (contagem, prazo) e a seta.
 * Substitui a pilha de cartões com título e frase de apoio, que poluía a Home e o Eu. O texto longo fica do outro lado
 * (na página, no painel ou dentro da linha que abre).
 */
export function MenuList({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("flex flex-col gap-2", className)}>
      {title && <h2 className="px-1 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{title}</h2>}
      <ul className="divide-y overflow-hidden rounded-xl border bg-card">{children}</ul>
    </section>
  );
}

type RowContentProps = { icon: LucideIcon; label: string; aside?: ReactNode; iconClassName?: string };

function RowContent({ icon: Icon, label, aside, iconClassName }: RowContentProps) {
  return (
    <>
      <Icon aria-hidden className={cn("size-5 shrink-0 text-primary", iconClassName)} />
      <span className="min-w-0 flex-1 truncate text-base">{label}</span>
      {aside && <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground tabular-nums">{aside}</span>}
    </>
  );
}

const ROW = "flex min-h-13 items-center gap-3 px-4 transition-colors hover:bg-muted active:bg-muted";

/** Linha que leva a outra página. */
export function MenuLink({ href, ...content }: RowContentProps & { href: string }) {
  return (
    <li>
      <Link href={href} className={ROW}>
        <RowContent {...content} />
        <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </Link>
    </li>
  );
}

/** Linha que abre o conteúdo ali mesmo, ao tocar (formulários da conta, notificações, avisos). */
export function MenuDisclosure({ children, id, ...content }: RowContentProps & { children: ReactNode; id?: string }) {
  return (
    <li id={id} className="scroll-mt-20">
      <details className="group">
        <summary className={cn(ROW, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>
          <RowContent {...content} />
          <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t p-4">{children}</div>
      </details>
    </li>
  );
}

/** Contagem que pede atenção, ao lado do título (ex.: pedidos de exclusão de conta). */
export function MenuBadge({ children, label }: { children: ReactNode; label: string }) {
  return (
    <span
      aria-label={label}
      className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-bold text-white"
    >
      {children}
    </span>
  );
}
