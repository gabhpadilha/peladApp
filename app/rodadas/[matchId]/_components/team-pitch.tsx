"use client";

import { useMemo, useState, useTransition, type ReactNode } from "react";
import { ArmchairIcon } from "lucide-react";
import type { CardThemeKey } from "@/lib/card-themes";
import { assignFormation, assignFormationRows, type FormationSlotKey } from "@/lib/formation";
import { MATCH_FORMAT_INFO, formationRows, type MatchFormat } from "@/lib/match-format";
import { cn } from "@/lib/utils";
import type { BoardPlayer, BoardTeam } from "../_data-access/get-match-board";
import { anyHasBadges } from "@/components/badge-arc";
import { BoardCard, type RatingState } from "./board-card";
import { setTeamScheme } from "../_actions/set-team-scheme";

type TeamPitchProps = {
  team: BoardTeam;
  mode: "rate" | "view";
  ratingOf: (playerId: string) => RatingState;
  onRate: (playerId: string) => void;
  /** Tema do evento na data da rodada: veste o campo com o cenário dele. */
  theme: CardThemeKey;
  /** Formato da pelada: futsal no 1-2-1 de sempre; Fut 7, society e campo em linhas de vagas. */
  format: MatchFormat;
  /** Rodada da mesa (para gravar o esquema escolhido). */
  matchId: string;
  /** Organizador num formato com vários esquemas (Fut 7): mostra a escolha do esquema do time. */
  canChooseScheme: boolean;
};

/**
 * Escolha do esquema do time na mesa (Fut 7, 2026-12-11). A troca aparece na hora e é gravada em seguida; se o banco recusar,
 * volta ao anterior e mostra o aviso.
 */
function SchemePicker({
  teamName,
  options,
  value,
  isPending,
  onChange,
}: {
  teamName: string;
  options: readonly string[];
  value: string;
  isPending: boolean;
  onChange: (scheme: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={`Esquema do time ${teamName}`} className="grid grid-flow-col auto-cols-fr gap-1 rounded-xl bg-muted p-1">
      {options.map((option) => {
        const isSelected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isPending && !isSelected}
            onClick={() => !isSelected && onChange(option)}
            className={cn(
              "flex h-11 items-center justify-center rounded-lg font-display text-lg font-bold tabular-nums text-muted-foreground transition-colors sm:h-9",
              isSelected && "bg-background text-foreground shadow-sm",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Cenário de cada evento em volta do campo (pedido do dono do app em 2026-10-30): a arte
 * fica nos cantos e nas bordas, onde o 1-2-1 não põe carta. Imagens em `public/mesa/`,
 * geradas por `prototipos/mesa-<tema>.cjs` (docs) ou pelo Blender
 * (`scripts/blender/`: Toró e Natal). Tema novo: arte nova e uma linha aqui.
 */
const PITCH_SCENES: Record<CardThemeKey, string | null> = {
  default: null,
  halloween: "border-orange-500/30 bg-[#0b0f07] bg-[url(/mesa/halloween.webp)] bg-[length:100%_100%]",
  temporal: "border-sky-300/25 bg-[#060a12] bg-[url(/mesa/temporal.webp)] bg-[length:100%_100%]",
  natal: "border-red-300/25 bg-[#06140b] bg-[url(/mesa/natal.webp?v=2)] bg-[length:100%_100%]",
};

/**
 * Pisca-pisca da mesa de Natal (render do Blender, `scripts/blender/mesa-natal.py`): cada camada
 * tem só a luz de um grupo de lâmpadas, alinhada pixel a pixel com `natal.webp`, e pisca num
 * tempo próprio animando só a opacidade (nada de filter ou blend, por causa do iPhone). Com
 * movimento reduzido, as luzes ficam paradas e acesas.
 */
const CHRISTMAS_LIGHTS = [
  "bg-[url(/mesa/natal-luzes-a.webp?v=2)] animate-[cc-xmas-a_2.6s_ease-in-out_infinite]",
  "bg-[url(/mesa/natal-luzes-b.webp?v=2)] animate-[cc-xmas-b_3.4s_ease-in-out_infinite]",
  "bg-[url(/mesa/natal-luzes-c.webp?v=2)] animate-[cc-xmas-c_2.1s_ease-in-out_infinite]",
];

function ChristmasLights() {
  return CHRISTMAS_LIGHTS.map((layer) => (
    <div
      key={layer}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 bg-[length:100%_100%] motion-reduce:animate-none", layer)}
    />
  ));
}

/** Linhas do campo (meio de campo em cima, área do goleiro embaixo), só de fundo. */
function PitchLines() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 440"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full text-foreground/15"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        <rect x="8" y="8" width="284" height="424" rx="6" vectorEffect="non-scaling-stroke" />
        <path d="M110 8 A40 40 0 0 0 190 8" vectorEffect="non-scaling-stroke" />
        <rect x="70" y="352" width="160" height="80" vectorEffect="non-scaling-stroke" />
        <rect x="110" y="392" width="80" height="40" vectorEffect="non-scaling-stroke" />
        <path d="M118 352 A32 32 0 0 1 182 352" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/** Célula do campo: coluna e linha onde a carta fica (ataque em cima, gol embaixo). */
const SLOT_CELLS: Record<FormationSlotKey, string> = {
  pivo: "col-start-2 row-start-1",
  "ala-esquerda": "col-start-1 row-start-2",
  "ala-direita": "col-start-3 row-start-2",
  fixo: "col-start-2 row-start-3",
  gol: "col-start-2 row-start-4",
};

function Swatch({ team }: { team: number }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-3.5 rounded-full border", team === 1 ? "bg-white" : "border-white/40 bg-black")}
    />
  );
}

/** Um time na mesa tática: título, campo com os titulares nas posições e a fileira de reservas. */
export function TeamPitch({ team, mode, ratingOf, onRate, theme, format, matchId, canChooseScheme }: TeamPitchProps): ReactNode {
  // Performance: a formação só depende dos titulares (vindos da página, estáveis);
  // antes era recalculada, com objetos novos, a cada passo de slider na mesa.
  const slots = useMemo(
    // Posição da rodada: quem jogou no gol vai para o gol.
    () => assignFormation(team.starters.map((entry) => ({ ...entry, position: entry.slotPosition }))),
    [team.starters],
  );
  const formatInfo = MATCH_FORMAT_INFO[format];
  // Esquema do time: o escolhido pelo organizador (Fut 7) ou o padrão do formato. Muda na hora ao tocar; o servidor grava depois.
  const [scheme, setScheme] = useState(team.scheme ?? formatInfo.scheme);
  const [schemeError, setSchemeError] = useState<string | null>(null);
  const [isSchemePending, startSchemeTransition] = useTransition();
  const schemeRows = formationRows(format, scheme);
  const rows = useMemo(
    () =>
      format === "futsal"
        ? null
        : assignFormationRows(team.starters.map((entry) => ({ ...entry, position: entry.slotPosition })), schemeRows),
    [format, schemeRows, team.starters],
  );
  const schemeOptions = formatInfo.schemes.map((option) => option.scheme);

  function handleSchemeChange(next: string) {
    const previous = scheme;
    setScheme(next);
    setSchemeError(null);
    startSchemeTransition(async () => {
      try {
        const result = await setTeamScheme({ matchId, team: team.number === 2 ? 2 : 1, scheme: next });
        if (!result.success) {
          setScheme(previous);
          setSchemeError(result.message);
        }
      } catch {
        setScheme(previous);
        setSchemeError("Não deu para trocar o esquema agora. Confira a conexão e tente de novo.");
      }
    });
  }
  const scene = PITCH_SCENES[theme];
  const hasBand = anyHasBadges([...team.starters, ...team.reserves].map((entry) => entry.player));
  const cardFor = (entry: BoardPlayer) => (
    <BoardCard entry={entry} mode={mode} rating={ratingOf(entry.player.id)} onRate={onRate} hasBand={hasBand} />
  );

  return (
    <section aria-labelledby={`team-${team.number}-title`} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 id={`team-${team.number}-title`} className="flex items-center gap-2 font-display text-2xl font-bold uppercase">
          <Swatch team={team.number} />
          Time {team.name}
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {schemeOptions.length > 1 && !canChooseScheme && <>{scheme} · </>}
          {team.starters.length} titulares · média{" "}
          <span className="font-display text-lg font-bold text-foreground">{team.averageOvr ?? "–"}</span>
        </p>
      </div>

      {canChooseScheme && schemeOptions.length > 1 && (
        <SchemePicker teamName={team.name} options={schemeOptions} value={scheme} isPending={isSchemePending} onChange={handleSchemeChange} />
      )}
      {schemeError && <p role="alert" className="px-1 text-sm text-destructive">{schemeError}</p>}

      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border px-[5%] py-[6%]",
          scene ?? "bg-gradient-to-b from-card to-background/40",
        )}
      >
        {theme === "natal" && <ChristmasLights />}
        <PitchLines />
        {/* Listras do gramado, bem sutis (o cenário já traz as dele) */}
        {scene === null && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0_56px,rgb(255_255_255/0.025)_56px_112px)]"
          />
        )}
        {rows ? (
          // Society e campo (2026-12-03): uma linha por setor, centralizada; com 4 numa linha, a carta fica com ~22% da largura.
          <div className="relative flex flex-col gap-[clamp(0.75rem,4vw,1.5rem)]">
            {rows.map((row, rowIndex) => {
              const width = Math.max(...schemeRows.map((line) => line.length)) >= 4 ? "w-[22%]" : "w-[30%]";
              return (
                <ul key={rowIndex} className="flex justify-center gap-[3%]">
                  {row.map((entry, column) => (
                    <li key={entry?.player.id ?? `vaga-${rowIndex}-${column}`} className={cn("flex justify-center", width)}>
                      {entry ? (
                        <div className="w-full">{cardFor(entry)}</div>
                      ) : (
                        <div aria-hidden className="aspect-[5/7] w-full rounded-xl border border-dashed border-foreground/15" />
                      )}
                    </li>
                  ))}
                </ul>
              );
            })}
          </div>
        ) : (
          <ul className="relative grid grid-cols-3 gap-x-[4%] gap-y-[clamp(1rem,5vw,2rem)]">
            {(Object.keys(SLOT_CELLS) as FormationSlotKey[]).map((key) => {
              const entry = slots[key];
              return (
                <li key={key} className={cn("flex justify-center", SLOT_CELLS[key])}>
                  {entry ? (
                    <div className="w-[92%] max-w-44">{cardFor(entry)}</div>
                  ) : (
                    // Vaga sem jogador (time incompleto): contorno tracejado no formato da carta.
                    <div
                      aria-hidden
                      className="aspect-[5/7] w-[92%] max-w-44 rounded-xl border border-dashed border-foreground/15"
                    />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {team.reserves.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed p-3 pb-5">
          <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <ArmchairIcon aria-hidden className="size-4" />
            Reservas · {team.reserves.length}
          </p>
          <ul className="grid grid-cols-4 gap-x-[3%] gap-y-5">
            {team.reserves.map((entry) => (
              <li key={entry.player.id}>{cardFor(entry)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
