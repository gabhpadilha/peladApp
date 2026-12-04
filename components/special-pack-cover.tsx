import type { CSSProperties } from "react";
import { PackCover, PackCoverBase } from "@/components/pack-cover";
import type { MyPack } from "@/lib/packs";

export type SpecialPackKind = "mes" | "lendario";

/** Folhinha do calendário ao fundo do Pacote do Mês: 5 semanas de 7 dias, as primeiras marcadas (em caixa 21 x 32, a da capa). */
export function CalendarPattern({ rgb }: { rgb: string }) {
  const cells = Array.from({ length: 35 }, (_, index) => index);
  const size = 2.1;
  const gap = 0.55;
  const left = (21 - (7 * size + 6 * gap)) / 2;
  const top = 6.2;
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 21 32"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        {cells.map((index) => {
          const x = left + (index % 7) * (size + gap);
          const y = top + Math.floor(index / 7) * (size + gap) * 1.6;
          const isDone = index < 25;
          return (
            <rect
              key={index}
              x={x}
              y={y}
              width={size}
              height={size * 1.6 * 0.82}
              rx={0.35}
              fill={isDone ? `rgba(${rgb},.08)` : "none"}
              stroke={`rgba(${rgb},${isDone ? 0.16 : 0.09})`}
              strokeWidth={0.12}
            />
          );
        })}
      </svg>
      {/* Sombra no miolo: a folhinha aparece nas bordas e não briga com o texto. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(46% 30% at 50% 56%, rgba(0,0,0,.55), transparent 100%)",
        }}
      />
    </>
  );
}

/** Chamas em traço nas laterais e brasa no pé do Pacote Lendário (a cor da Garra). */
const FLAME_PATH =
  "M20 100 C6 92 2 74 10 58 C14 66 18 68 20 66 C14 50 20 30 34 18 C32 34 40 44 44 56 C46 48 46 40 44 34 C56 48 60 72 50 88 C46 96 34 100 20 100 Z";
export function FlamePattern({ rgb }: { rgb: string }) {
  const spots: readonly CSSProperties[] = [
    {
      left: "4%",
      top: "24%",
      width: "17%",
      opacity: 0.5,
      transform: "rotate(-10deg)",
    },
    {
      right: "5%",
      top: "46%",
      width: "14%",
      opacity: 0.4,
      transform: "scaleX(-1) rotate(-8deg)",
    },
    {
      left: "7%",
      top: "70%",
      width: "11%",
      opacity: 0.34,
      transform: "rotate(6deg)",
    },
    {
      right: "8%",
      top: "80%",
      width: "10%",
      opacity: 0.3,
      transform: "scaleX(-1)",
    },
  ];
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[46%]"
        style={{
          background: `radial-gradient(80% 90% at 50% 100%, rgba(${rgb},.3), transparent 72%)`,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-[14%] h-[30%]"
        style={{
          background: `radial-gradient(70% 90% at 50% 0%, rgba(${rgb},.16), transparent 72%)`,
        }}
      />
      {spots.map((style, index) => (
        <svg
          key={index}
          aria-hidden
          viewBox="0 0 64 104"
          className="absolute"
          style={style}
          fill="none"
          stroke={`rgb(${rgb})`}
          strokeWidth="2.6"
          strokeLinejoin="round"
        >
          <path d={FLAME_PATH} />
        </svg>
      ))}
    </>
  );
}

/** Faixa de brilho na diagonal, como papel metalizado (só nas especiais). */
export function FoilSheen() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 bg-[linear-gradient(118deg,transparent_30%,rgba(255,255,255,0.12)_42%,transparent_54%,transparent_66%,rgba(255,255,255,0.07)_72%,transparent_80%)]"
    />
  );
}

type SpecialLook = {
  rgb: string;
  from: string;
  to: string;
  name: string;
  caption: string;
  label: string;
};

const SPECIAL_LOOKS: Record<SpecialPackKind, SpecialLook> = {
  mes: {
    rgb: "226,232,240",
    from: "#2b3139",
    to: "#0d1014",
    name: "Do Mês",
    caption: "5 skins · 25 dias",
    label: "Bônus diário",
  },
  lendario: {
    rgb: "251,146,60",
    from: "#3d1c08",
    to: "#140803",
    name: "Lendário",
    caption: "3 skins · 1 lendária",
    label: "Garra cheia",
  },
};

/**
 * Capa do Pacote do Mês (bônus diário) e do Pacote Lendário (Garra cheia): o mesmo molde dos outros pacotes, com cor e desenho
 * próprios (calendário no do Mês, chamas da Garra no Lendário) e um brilho metalizado. Escala pela largura (unidades `cqw`).
 */
export function SpecialPackCover({
  kind,
  className,
}: {
  kind: SpecialPackKind;
  className?: string;
}) {
  const look = SPECIAL_LOOKS[kind];
  return (
    <PackCoverBase
      rgb={look.rgb}
      from={look.from}
      to={look.to}
      name={look.name}
      caption={look.caption}
      label={look.label}
      pattern={
        kind === "mes" ? (
          <CalendarPattern rgb={look.rgb} />
        ) : (
          <FlamePattern rgb={look.rgb} />
        )
      }
      overlay={<FoilSheen />}
      className={className}
    />
  );
}

/** A capa certa de qualquer pacote do jogador: as especiais pelo tipo, as outras pela faixa. */
export function AnyPackCover({
  pack,
  className,
}: {
  pack: Pick<MyPack, "tier" | "month" | "source">;
  className?: string;
}) {
  if (pack.source === "garra")
    return <SpecialPackCover kind="lendario" className={className} />;
  if (pack.source === "login_month")
    return <SpecialPackCover kind="mes" className={className} />;
  return (
    <PackCover tier={pack.tier} month={pack.month} className={className} />
  );
}
