import type { CSSProperties, ReactNode } from "react";
import { BrandMark } from "@/components/brand-logo";
import type { PackTier } from "@/lib/packs";
import { cn } from "@/lib/utils";

/**
 * Capa do pacote: UMA arte só, usada na animação de abertura, em "Meus pacotes" e no aviso da rodada.
 * O desenho é sempre o mesmo (marca, nome da faixa, rodada e evento); o que muda por evento é o PADRÃO do fundo (`PACK_PATTERNS`)
 * e a cor vem da faixa do pacote. Tudo escala pela largura da capa (unidades `cqw`), então serve de 30 a 260 px.
 */
type TierLook = { rgb: string; from: string; to: string; name: string };

const TIER_LOOKS: Record<PackTier, TierLook> = {
  A: { rgb: "252,211,77", from: "#3a2f10", to: "#15100a", name: "Craque" },
  B: { rgb: "182,242,60", from: "#1f3312", to: "#0c150e", name: "Destaque" },
  C: { rgb: "125,211,252", from: "#16283a", to: "#0a1219", name: "Pelada" },
  D: { rgb: "212,212,216", from: "#2a2d2f", to: "#101213", name: "Reserva" },
};

/** Nome de cada faixa (Craque, Destaque, Pelada, Reserva). */
export const PACK_TIER_NAMES: Record<PackTier, string> = { A: TIER_LOOKS.A.name, B: TIER_LOOKS.B.name, C: TIER_LOOKS.C.name, D: TIER_LOOKS.D.name };

/** Padrão de fundo por evento (mês do conjunto, `AAAA-MM`). Evento novo = uma linha aqui e um caso em `PatternLayer` (dezembro de 2026: runas do Destino). */
type PackPatternKind = "storm" | "runes" | "plain";
const PACK_PATTERNS: Record<string, { kind: PackPatternKind; label: string }> = {
  "2026-11": { kind: "storm", label: "Toró · Nov 2026" },
  "2026-12": { kind: "runes", label: "Destino · Dez 2026" },
};

export function getPackPattern(month: string | null | undefined): { kind: PackPatternKind; label: string | null } {
  return (month ? PACK_PATTERNS[month] : undefined) ?? { kind: "plain", label: null };
}

/** Altura da tampa (a parte que voa na abertura), em % da capa. */
export const PACK_CAP_PERCENT = 14.4;

/** Serrilhado de cima em % (antes em `cqw`: unidade de contêiner dentro do `clip-path`, evitada por segurança no Android). */
const CRIMP =
  "polygon(0% 1.7%,5% 0,10% 1.7%,15% 0,20% 1.7%,25% 0,30% 1.7%,35% 0,40% 1.7%,45% 0,50% 1.7%,55% 0,60% 1.7%,65% 0,70% 1.7%,75% 0,80% 1.7%,85% 0,90% 1.7%,95% 0,100% 1.7%,100% 100%,0% 100%)";

/** Raio em traço (sem preenchimento), no tom da faixa. */
function Bolt({ rgb, style }: { rgb: string; style: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="0 0 40 100" className="absolute" style={style} fill="none" stroke={`rgb(${rgb})`} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M26 0 L9 46 H21 L12 100 L33 40 H20 L26 0 Z" />
    </svg>
  );
}

/** Runas de um alfabeto inventado (as mesmas das skins do Destino): tronco e traços, em caixa 10 x 16. */
const RUNE_PATHS = [
  "M3 0V16M3 3L8 6.5M3 8L8 11.5",
  "M5 0V16M5 4L0 7M5 4L10 7",
  "M3 0V16M7 0V16M3 5L7 9",
  "M3 0V16M3 2L7 4.5L3 7",
  "M5 0V16M1 6L9 10M9 6L1 10",
  "M3 0V16M3 9L8 5.5M3 13L8 9.5",
];

/** Runa em traço (sem preenchimento), no tom da faixa. */
function Rune({ rgb, index, style }: { rgb: string; index: number; style: CSSProperties }) {
  return (
    <svg aria-hidden viewBox="-2 -2 14 20" className="absolute" style={style} fill="none" stroke={`rgb(${rgb})`} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={RUNE_PATHS[index % RUNE_PATHS.length]} />
    </svg>
  );
}

/** Onde ficam as runas da capa do Destino (em % da capa), fora do miolo com o texto. */
const RUNE_SPOTS: readonly { left: string; top: string; width: string; opacity: number; rotate: number }[] = [
  { left: "6%", top: "22%", width: "9%", opacity: 0.5, rotate: -8 },
  { left: "84%", top: "28%", width: "8%", opacity: 0.42, rotate: 10 },
  { left: "8%", top: "58%", width: "7%", opacity: 0.36, rotate: 6 },
  { left: "86%", top: "64%", width: "9%", opacity: 0.5, rotate: -6 },
  { left: "14%", top: "84%", width: "7%", opacity: 0.32, rotate: 12 },
  { left: "78%", top: "86%", width: "7%", opacity: 0.34, rotate: -10 },
];

/**
 * Listras finas do fundo, desenhadas como linhas num SVG (caixa 21 x 32, a proporção da capa). Até 2026-12-03 eram
 * `repeating-linear-gradient` com faixas de menos de 1 px: em algumas GPUs de Android o Chrome não conseguia desenhar e a Loja
 * aparecia rasgada. `angle` segue o ângulo do degradê do CSS; `period` e `width` em % da largura da capa.
 */
function Stripes({ rgb, alpha, angles, period, width }: { rgb: string; alpha: number; angles: readonly number[]; period: number; width: number }) {
  const boxWidth = 21;
  const boxHeight = 32;
  const step = (period / 100) * boxWidth;
  const strokeWidth = (width / 100) * boxWidth;
  const path = angles
    .map((angle) => {
      const radians = (angle * Math.PI) / 180;
      const gx = Math.sin(radians);
      const gy = -Math.cos(radians);
      const length = Math.abs(boxWidth * gx) + Math.abs(boxHeight * gy);
      const segments: string[] = [];
      for (let offset = -length / 2 + step - strokeWidth / 2; offset < length / 2; offset += step) {
        const cx = boxWidth / 2 + gx * offset;
        const cy = boxHeight / 2 + gy * offset;
        const reach = length;
        segments.push(`M${(cx + gy * reach).toFixed(2)} ${(cy - gx * reach).toFixed(2)}L${(cx - gy * reach).toFixed(2)} ${(cy + gx * reach).toFixed(2)}`);
      }
      return segments.join("");
    })
    .join("");
  return (
    <svg aria-hidden viewBox={`0 0 ${boxWidth} ${boxHeight}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
      <path d={path} fill="none" stroke={`rgba(${rgb},${alpha})`} strokeWidth={strokeWidth} />
    </svg>
  );
}

function PatternLayer({ kind, rgb }: { kind: PackPatternKind; rgb: string }) {
  if (kind === "runes") {
    return (
      <>
        {/* Destino: pedra com veios finos, brilho de esmeralda no alto e runas soltas nas laterais. */}
        <Stripes rgb={rgb} alpha={0.07} angles={[60, -60]} period={6.4} width={0.4} />
        <div aria-hidden className="absolute inset-x-0 top-[14%] h-[38%]" style={{ background: `radial-gradient(70% 90% at 50% 0%, rgba(${rgb},.24), transparent 72%)` }} />
        {RUNE_SPOTS.map((spot, index) => (
          <Rune key={index} rgb={rgb} index={index} style={{ left: spot.left, top: spot.top, width: spot.width, opacity: spot.opacity, transform: `rotate(${spot.rotate}deg)` }} />
        ))}
      </>
    );
  }
  if (kind !== "storm") return null;
  return (
    <>
      {/* Chuva: riscos inclinados em todo o fundo, nuvem pesada no alto e raios dos dois lados. */}
      <Stripes rgb={rgb} alpha={0.17} angles={[105]} period={3.6} width={0.4} />
      <div aria-hidden className="absolute inset-x-0 top-[14%] h-[34%]" style={{ background: `radial-gradient(70% 90% at 50% 0%, rgba(${rgb},.22), transparent 72%)` }} />
      <Bolt rgb={rgb} style={{ left: "6%", top: "30%", width: "13%", opacity: 0.5 }} />
      <Bolt rgb={rgb} style={{ right: "7%", top: "52%", width: "10%", opacity: 0.4, transform: "scaleX(-1)" }} />
    </>
  );
}

type PackCoverProps = {
  tier: PackTier;
  /** Mês do conjunto (`AAAA-MM`): escolhe o padrão do evento. */
  month?: string | null;
  /** Número da rodada (some nas miniaturas). */
  round?: number | null;
  className?: string;
  /** Sem o recorte serrilhado de cima: a arte plana, usada como textura do pacote 3D (`scripts/blender/pacote.py`). */
  flat?: boolean;
};

/** A capa inteira (proporção 21:32). O tamanho vem de `className` (largura ou altura). */
export function PackCover({ tier, month, round, className, flat = false }: PackCoverProps) {
  const look = TIER_LOOKS[tier];
  const pattern = getPackPattern(month);
  return (
    <PackCoverBase
      rgb={look.rgb}
      from={look.from}
      to={look.to}
      name={look.name}
      caption={round ? `Pacote · Rodada ${round}` : "Pacote de skin"}
      label={pattern.label}
      pattern={<PatternLayer kind={pattern.kind} rgb={look.rgb} />}
      className={className}
      flat={flat}
    />
  );
}

type PackCoverBaseProps = {
  /** Cor da faixa em "r,g,b". */
  rgb: string;
  from: string;
  to: string;
  name: string;
  caption: string;
  label?: string | null;
  /** Desenho do fundo (por trás do texto). */
  pattern?: ReactNode;
  /** Por cima de tudo (brilho, selo). */
  overlay?: ReactNode;
  className?: string;
  flat?: boolean;
};

/**
 * O molde de toda capa de pacote (serrilhado, tampa, moldura, marca, CANCHA CLUB, nome, legenda e selo do evento). As capas das
 * faixas (`PackCover`) e as especiais (`SpecialPackCover`: Pacote do Mês e Pacote Lendário) saem daqui, para manter o padrão.
 */
export function PackCoverBase({ rgb, from, to, name, caption, label, pattern, overlay, className, flat = false }: PackCoverBaseProps) {
  const inset = `${PACK_CAP_PERCENT + 3.5}% 5.5% 4.5% 5.5%`;
  return (
    <div aria-hidden className={cn("@container relative aspect-[21/32] shrink-0", className)}>
      <div className="absolute inset-0" style={{ clipPath: flat ? undefined : CRIMP, background: `linear-gradient(165deg, ${from} 0%, ${to} 62%, ${from} 100%)` }}>
        {pattern}
        {/* Tampa: faixa mais escura com a emenda embaixo. */}
        <div className="absolute inset-x-0 top-0" style={{ height: `${PACK_CAP_PERCENT}%`, background: "linear-gradient(180deg, rgba(255,255,255,.1), rgba(0,0,0,.28))" }} />
        <div className="absolute inset-x-0" style={{ top: `${PACK_CAP_PERCENT}%`, height: "0.7cqw", background: `rgba(${rgb},.55)` }} />
        {/* Moldura fina da parte de baixo. */}
        <div className="absolute rounded-[3cqw]" style={{ inset, border: `0.7cqw solid rgba(${rgb},.5)` }} />
        <div className="absolute flex flex-col items-center justify-center text-center font-display" style={{ inset, gap: "3cqw" }}>
          <div style={{ width: "28cqw", color: `rgb(${rgb})` }}><BrandMark className="h-auto w-full text-inherit" /></div>
          <div className="flex flex-col items-center @max-[90px]:hidden" style={{ gap: "3cqw" }}>
            <span className="leading-none font-extrabold text-white" style={{ fontSize: "7.6cqw", letterSpacing: "0.3em" }}>CANCHA CLUB</span>
            <span className="leading-none font-extrabold whitespace-nowrap uppercase" style={{ fontSize: name.length > 8 ? "14cqw" : "17cqw", color: `rgb(${rgb})` }}>{name}</span>
            <span className="font-sans leading-none font-medium tracking-wide text-white/75 uppercase" style={{ fontSize: "5.2cqw" }}>{caption}</span>
            {label && (
              <span className="rounded-full font-sans leading-none font-semibold tracking-wider uppercase" style={{ fontSize: "4.6cqw", padding: "1.6cqw 3.6cqw", color: `rgb(${rgb})`, background: `rgba(${rgb},.12)`, border: `0.5cqw solid rgba(${rgb},.45)` }}>
                {label}
              </span>
            )}
          </div>
        </div>
        {overlay}
      </div>
    </div>
  );
}
