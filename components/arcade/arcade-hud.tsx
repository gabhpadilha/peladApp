"use client";

import { useState, type RefCallback } from "react";
import { Settings2, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGameStore, type ControlMode, type KeeperLevel, type ShotMode } from "./store/game-store";

interface ArcadeHudProps {
  powerRef: RefCallback<HTMLDivElement>;
  accuracyRef: RefCallback<HTMLDivElement>;
  zoneRef: RefCallback<HTMLDivElement>;
}

const MODES: { value: ShotMode; label: string }[] = [
  { value: "penalty", label: "Pênalti" },
  { value: "freekick", label: "Falta" },
];
const LEVELS: { value: KeeperLevel; label: string }[] = [
  { value: 55, label: "Goleiro 55" },
  { value: 75, label: "75" },
  { value: 92, label: "92" },
];
const CONTROLS: { value: ControlMode; label: string }[] = [
  { value: "gesture", label: "Só o gesto" },
  { value: "bars", label: "Gesto e barras" },
];

/** Interface por cima do jogo: modo, goleiro, placar, resultado, barras e opções. */
export function ArcadeHud({ powerRef, accuracyRef, zoneRef }: ArcadeHudProps) {
  const mode = useGameStore((state) => state.mode);
  const level = useGameStore((state) => state.level);
  const goals = useGameStore((state) => state.goals);
  const shots = useGameStore((state) => state.shots);
  const phase = useGameStore((state) => state.phase);
  const control = useGameStore((state) => state.control);
  const hasSound = useGameStore((state) => state.hasSound);
  const hasTrail = useGameStore((state) => state.hasTrail);
  const isReady = useGameStore((state) => state.isReady);
  const set = useGameStore((state) => state.set);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="pointer-events-none absolute inset-0 select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex flex-col gap-2 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex items-center justify-between gap-2">
          <Segmented label="Tipo de chute" options={MODES} value={mode} onChange={(value) => set({ mode: value })} />
          <p className="font-display text-lg leading-none font-bold text-white/80 drop-shadow-md tabular-nums" aria-live="polite">
            <span className="text-3xl font-extrabold text-white">{goals}</span> {goals === 1 ? "gol" : "gols"} em{" "}
            <span className="text-white">{shots}</span>
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Segmented label="Goleiro" options={LEVELS} value={level} onChange={(value) => set({ level: value })} />
          <div className="flex gap-2">
            <IconButton label={hasSound ? "Desligar o som" : "Ligar o som"} onClick={() => set({ hasSound: !hasSound })}>
              {hasSound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
            </IconButton>
            <IconButton label={isMenuOpen ? "Fechar opções" : "Abrir opções"} onClick={() => setIsMenuOpen((isOpen) => !isOpen)}>
              {isMenuOpen ? <X className="size-5" /> : <Settings2 className="size-5" />}
            </IconButton>
          </div>
        </div>
        {isMenuOpen && (
          <div className="pointer-events-auto flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/85 p-3 sm:w-72">
            <div className="flex flex-col gap-1.5">
              <p className="text-sm text-white/75">Força do chute</p>
              <Segmented label="Força do chute" options={CONTROLS} value={control} onChange={(value) => set({ control: value })} />
            </div>
            <Toggle label="Rastro da bola" isOn={hasTrail} onChange={(value) => set({ hasTrail: value })} />
            <KickerToggle />
            <SlowMotionToggle />
          </div>
        )}
      </div>

      <ResultMessage />

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 pb-8">
        <ShotInfo />
        {phase === "power" && (
          <Bar label="Força">
            <div ref={powerRef} className="absolute inset-0 origin-left scale-x-0 bg-primary" />
          </Bar>
        )}
        {phase === "accuracy" && (
          <Bar label="Perfeito">
            <div ref={zoneRef} className="absolute inset-y-0 bg-primary/80" />
            <div ref={accuracyRef} className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white" />
          </Bar>
        )}
        {phase === "aim" && isReady && (
          <p className="rounded-full bg-black/60 px-4 py-2 text-center text-sm text-white/90">
            {shots === 0 ? "Deslize da bola para o gol. Rápido é forte, em arco faz curva." : "Deslize para chutar"}
          </p>
        )}
        {(phase === "power" || phase === "accuracy") && <p className="text-sm text-white/90">Toque na tela para parar a barra</p>}
      </div>
    </div>
  );
}

function ResultMessage() {
  const message = useGameStore((state) => state.message);
  if (!message) return null;
  return (
    <div className="absolute inset-x-0 top-[17%] sm:top-[14%] flex animate-in flex-col items-center px-4 text-center duration-200 fade-in zoom-in-90" role="status">
      <p
        className={cn(
          "font-display text-7xl leading-none font-extrabold italic drop-shadow-[0_3px_14px_rgba(0,0,0,0.7)]",
          message.isGoal ? "text-primary" : "text-white",
        )}
      >
        {message.title}
      </p>
      {message.detail && <p className="mt-2 text-base font-medium text-white drop-shadow-md">{message.detail}</p>}
    </div>
  );
}

function ShotInfo() {
  const grade = useGameStore((state) => state.grade);
  const shotInfo = useGameStore((state) => state.shotInfo);
  if (!shotInfo) return null;
  return (
    <div className="flex items-baseline gap-3 rounded-full bg-black/60 px-4 py-2">
      {grade && <span className="font-display text-lg leading-none font-extrabold text-primary italic">{grade}</span>}
      <span className="text-sm text-white tabular-nums">{shotInfo}</span>
    </div>
  );
}

function KickerToggle() {
  const hasKicker = useGameStore((state) => state.hasKicker);
  const set = useGameStore((state) => state.set);
  return <Toggle label="Batedor" isOn={hasKicker} onChange={(value) => set({ hasKicker: value })} />;
}

function SlowMotionToggle() {
  const hasSlowMotion = useGameStore((state) => state.hasSlowMotion);
  const set = useGameStore((state) => state.set);
  return <Toggle label="Câmera lenta no golaço" isOn={hasSlowMotion} onChange={(value) => set({ hasSlowMotion: value })} />;
}

interface SegmentedProps<Value extends string | number> {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

function Segmented<Value extends string | number>({ label, options, value, onChange }: SegmentedProps<Value>) {
  return (
    <div role="group" aria-label={label} className="pointer-events-auto inline-flex w-fit rounded-full border border-white/10 bg-black/75 p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-11 min-w-11 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap transition-colors",
            option.value === value ? "bg-primary text-primary-foreground" : "text-white/85 hover:text-white",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, isOn, onChange }: { label: string; isOn: boolean; onChange: (isOn: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      onClick={() => onChange(!isOn)}
      className="flex h-11 items-center justify-between gap-3 text-sm font-medium text-white"
    >
      {label}
      <span className={cn("flex h-6 w-11 items-center rounded-full p-0.5 transition-colors", isOn ? "bg-primary" : "bg-white/25")}>
        <span className={cn("size-5 rounded-full bg-white transition-transform", isOn && "translate-x-5 bg-black")} />
      </span>
    </button>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="pointer-events-auto grid size-12 place-items-center rounded-full border border-white/10 bg-black/75 text-white"
    >
      {children}
    </button>
  );
}

function Bar({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <p className="font-display text-lg leading-none font-bold text-white uppercase">{label}</p>
      <div className="relative h-5 overflow-hidden rounded-full border border-white/20 bg-black/75">{children}</div>
    </div>
  );
}
