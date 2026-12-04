import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { BrandLogo, BrandMark } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

/**
 * Kit dos slides do Instagram, no padrão do guia de marca
 * (`.claude/skills/setor-marketing/guia-de-marca.md`, seção 6): tudo centralizado,
 * logo no centro em cima, brilho verde suave no fundo, as duas fontes do app.
 * Medidas em px no tamanho do post (1080 de largura); o script `scripts/marca/render.mjs`
 * exporta no dobro (2160).
 */

export type SlideFormat = "post" | "story";

const FORMAT_SIZE: Record<SlideFormat, string> = {
  post: "h-[1350px] w-[1080px]",
  story: "h-[1920px] w-[1080px]",
};

/** Área livre do conteúdo: abaixo do logo e acima da margem de baixo. No story, fora do que o Instagram cobre. */
const FORMAT_CONTENT: Record<SlideFormat, string> = {
  post: "inset-x-[60px] top-[150px] bottom-[70px]",
  story: "inset-x-[60px] top-[330px] bottom-[300px]",
};

const FORMAT_LOGO_TOP: Record<SlideFormat, string> = {
  post: "top-[46px]",
  story: "top-[230px]",
};

/**
 * Cor de destaque do slide. O guia de marca: nos posts de um evento, a cor do evento entra no
 * lugar do lima (rótulo, palavra do título, botão e brilho do fundo), só naquela série; o logo
 * continua lima. Evento novo = linha nova aqui.
 */
export type SlideTone = "marca" | "destino" | "natal";

export const TONE_VARS: Record<SlideTone, string> = {
  marca: "[--slide-accent:#b4f24e] [--slide-glow:rgba(132,196,30,0.20)]",
  // Verde-esmeralda das runas da Destino (mais frio que o lima, para não se confundir com a marca).
  destino: "[--slide-accent:#4ee0a6] [--slide-glow:rgba(30,170,120,0.24)]",
  // Vermelho das cartas de Natal (as de prêmio de dezembro), com o brilho quente atrás.
  natal: "[--slide-accent:#ff6b5e] [--slide-glow:rgba(190,40,40,0.26)]",
};

type SlideProps = {
  format?: SlideFormat;
  tone?: SlideTone;
  /** Esconde o logo de cima (capa e fechamento já têm a marca grande). */
  hideLogo?: boolean;
  /** Distribuição vertical do conteúdo. */
  align?: "center" | "start";
  children: ReactNode;
};

/** Um slide inteiro. O script de exportação fotografa cada `[data-slide]`. */
export function Slide({ format = "post", tone = "marca", hideLogo = false, align = "center", children }: SlideProps) {
  return (
    <section data-slide className={cn("relative isolate shrink-0 overflow-hidden bg-[#0b130f] font-sans text-[#f2f6f3]", TONE_VARS[tone], FORMAT_SIZE[format])}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_44%_at_50%_54%,var(--slide-glow),rgba(11,19,15,0)_100%)]" />
      {hideLogo ? null : (
        <div className={cn("absolute inset-x-0 flex justify-center", FORMAT_LOGO_TOP[format])}>
          <BrandLogo markClassName="h-[66px]" textClassName="text-[48px] tracking-[0.01em]" className="gap-[22px]" />
        </div>
      )}
      <div
        className={cn(
          "absolute flex flex-col items-center text-center",
          // "safe": se o conteúdo passar da área, ele cresce para baixo em vez de subir por cima do logo.
          align === "center" ? "justify-center-safe" : "justify-start",
          FORMAT_CONTENT[format],
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Rótulo numerado na cor de destaque: "1 · Sua carta". */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[27px] font-semibold tracking-[0.3em] text-(--slide-accent) uppercase">{children}</p>;
}

/**
 * Título em caixa alta. Use `<Hi>` para a palavra em lima (uma por título).
 * Entrelinha 1,05: o til da Barlow Condensed é alto e, com menos, encosta na linha de cima ("OS" sobre "DÃO").
 */
export function Title({ children, size = "md", className }: { children: ReactNode; size?: "md" | "lg"; className?: string }) {
  return (
    <h2
      className={cn(
        "font-display font-extrabold tracking-[0.005em] text-balance uppercase",
        // Tamanho e entrelinha juntos: o `cn` descarta um `leading-*` que venha antes de um `text-*`.
        size === "lg" ? "text-[118px]/[1.05]" : "text-[100px]/[1.05]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

/** A palavra do título na cor de destaque (lima, ou a cor do evento). */
export function Hi({ children }: { children: ReactNode }) {
  return <span className="text-(--slide-accent)">{children}</span>;
}

/** Texto de apoio em cinza, até 3 linhas. */
export function Body({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("max-w-[900px] text-[31px]/[1.45] text-[#9ca89e] text-pretty", className)}>{children}</p>;
}

/** Botão em pílula contornada (não é clicável: é imagem). */
export function Pill({ children, arrow = false }: { children: ReactNode; arrow?: boolean }) {
  return (
    <span className="inline-flex h-[98px] items-center gap-[22px] rounded-full border-[3px] border-(--slide-accent)/55 px-[56px] text-[38px] font-semibold text-(--slide-accent)">
      {children}
      {arrow ? <ArrowRight className="size-[40px]" strokeWidth={2.4} /> : null}
    </span>
  );
}

/** A marca grande da capa e do fechamento. */
export function BigMark({ className }: { className?: string }) {
  return <BrandMark className={cn("h-[230px] w-auto", className)} />;
}

/** Espaçador vertical (os slides não usam margem solta: tudo passa por aqui ou por `gap`). */
export function Gap({ size }: { size: 16 | 24 | 36 | 48 | 64 | 80 }) {
  const heights = { 16: "h-[16px]", 24: "h-[24px]", 36: "h-[36px]", 48: "h-[48px]", 64: "h-[64px]", 80: "h-[80px]" } as const;
  return <div aria-hidden className={cn("w-full shrink-0", heights[size])} />;
}
