import { PackCover } from "@/components/pack-cover";
import type { PackTier } from "@/lib/packs";
import { cn } from "@/lib/utils";

/**
 * Capa do pacote com toque de Natal (aprovada pelo dono do app em 2026-12-03): a capa do evento do mês com pisca-pisca na tampa,
 * neve acumulada na emenda e uma fita vermelha com laço no canto. Não vai direto para a tela: é exportada como imagem
 * (`scripts/cartas/capas-pacote.mjs`, rota `/auth/capas-pacote`) e a Loja mostra o WebP, que o Android desenha sem falhar.
 */
export function ChristmasPackCover({ tier, month, className }: { tier: PackTier; month: string; className?: string }) {
  return (
    <div className={cn("relative aspect-[21/32] shrink-0", className)}>
      <PackCover tier={tier} month={month} className="w-full" />
      <svg aria-hidden viewBox="0 0 210 320" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={`rib-${tier}`} x1="0" x2="1">
            <stop offset="0" stopColor="#7d0d12" />
            <stop offset="0.5" stopColor="#d4252d" />
            <stop offset="1" stopColor="#7d0d12" />
          </linearGradient>
          <radialGradient id={`snow-${tier}`} cx="50%" cy="30%" r="80%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#cfdde4" />
          </radialGradient>
        </defs>
        {/* fio do pisca-pisca na tampa */}
        <path d="M4 12 Q30 24 58 13 Q84 24 110 13 Q136 24 162 13 Q188 24 208 12" fill="none" stroke="#132a17" strokeWidth="2" />
        {[
          [32, 18, "#ff3b3b"],
          [84, 18, "#4be37a"],
          [136, 18, "#ffc94a"],
          [188, 18, "#4fa8ff"],
        ].map(([x, y, color]) => (
          <g key={String(x)}>
            <circle cx={Number(x)} cy={Number(y) + 6} r="11" fill={String(color)} opacity="0.3" />
            <rect x={Number(x) - 2} y={Number(y) - 1} width="4" height="4" rx="1" fill="#2f5a36" />
            <ellipse cx={Number(x)} cy={Number(y) + 7} rx="3.2" ry="5" fill={String(color)} />
            <ellipse cx={Number(x) - 1} cy={Number(y) + 5.5} rx="1" ry="1.8" fill="white" opacity="0.7" />
          </g>
        ))}
        {/* neve acumulada na emenda da tampa */}
        <path
          d="M0 47 Q8 38 20 43 Q30 35 44 42 Q56 36 66 43 Q80 34 94 42 Q106 37 118 43 Q132 35 146 42 Q158 37 170 43 Q184 35 196 42 Q204 38 210 44 L210 52 Q190 49 170 52 Q150 48 128 52 Q104 48 82 52 Q60 48 40 52 Q20 48 0 52 Z"
          fill={`url(#snow-${tier})`}
        />
        <circle cx="58" cy="55" r="2.4" fill="#f4f7f5" />
        <circle cx="150" cy="56" r="2" fill="#f4f7f5" />
        {/* fita vertical do lado e laço no canto */}
        <rect x="168" y="50" width="11" height="270" fill={`url(#rib-${tier})`} opacity="0.92" />
        <g transform="translate(173.5 64)">
          <path d="M0 0 C-22 -18 -30 4 -10 8 Z" fill="#c21d25" stroke="#7d0d12" strokeWidth="1.5" />
          <path d="M0 0 C22 -18 30 4 10 8 Z" fill="#c21d25" stroke="#7d0d12" strokeWidth="1.5" />
          <path d="M-3 4 L-12 26 L-5 22 L-2 28 Z" fill="#a8161d" />
          <path d="M3 4 L12 26 L5 22 L2 28 Z" fill="#a8161d" />
          <circle r="5" fill="#e0353d" stroke="#7d0d12" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
}
