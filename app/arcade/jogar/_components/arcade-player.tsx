"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ArcadeKind } from "@/lib/arcade";
import { arcadeKick, startArcadeRun, type ArcadeKickInput } from "../../_actions/arcade";

/** Versão do jogo na URL do iframe: suba ao mudar os arquivos de `public/arcade/jogo/` (o navegador guarda o antigo). */
const GAME_VERSION = "2026-12-21j";

type GameMessage =
  | { type: "arcade:ready" }
  | { type: "arcade:again" }
  | { type: "arcade:exit" }
  | ({ type: "arcade:kick" } & Omit<ArcadeKickInput, "runId">);

function isGameMessage(value: unknown): value is GameMessage {
  return typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string";
}

/**
 * O jogo roda num iframe (Three.js puro, em `public/arcade/jogo/`). Esta ponte começa a run e leva cada cobrança ao servidor
 * pelas Server Actions; o jogo só anima o que o servidor decidiu.
 */
export function ArcadePlayer({ kind }: { kind: ArcadeKind }) {
  const router = useRouter();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const runIdRef = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const post = useCallback((message: object) => {
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  }, []);

  const beginRun = useCallback(async () => {
    const started = await startArcadeRun(kind);
    if (!started.success) {
      setError(started.message);
      post({ type: "arcade:error" });
      return;
    }
    runIdRef.current = started.runId;
    post({ type: "arcade:run", counts: started.counts, spot: started.spot, barPhase: started.barPhase });
  }, [kind, post]);

  useEffect(() => {
    async function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      const message: unknown = event.data;
      if (!isGameMessage(message)) return;
      if (message.type === "arcade:ready" || message.type === "arcade:again") {
        await beginRun();
      } else if (message.type === "arcade:exit") {
        router.push("/arcade");
        router.refresh();
      } else if (message.type === "arcade:kick") {
        const runId = runIdRef.current;
        if (!runId) return;
        const kick = { seq: message.seq, aimX: message.aimX, aimY: message.aimY, cx: message.cx, cy: message.cy, manual: message.manual === true, tPow: message.tPow, tPerf: message.tPerf };
        const answer = await arcadeKick({ ...kick, runId });
        if (answer.success) post({ type: "arcade:result", seq: kick.seq, result: answer.result });
        else {
          setError(answer.message);
          post({ type: "arcade:error" });
        }
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [beginRun, post, router]);

  // O Next deixa a tela anterior montada e escondida (Activity). Com o jogo vivo lá atrás, o iPhone fica sem memória de
  // vídeo e o jogo novo abre com a tela preta. Então o jogo só carrega com a tela visível e descarrega ao esconder.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.src = `/arcade/jogo/index.html?app=1&modo=${kind}&v=${GAME_VERSION}`;
    return () => {
      frame.src = "about:blank";
    };
  }, [kind]);

  return (
    <div className="fixed inset-0 z-50 bg-[#05090a]">
      <iframe
        ref={frameRef}
        title={kind === "falta" ? "Cancha Arcade · Série de faltas" : "Cancha Arcade · Série de pênaltis"}
        className="size-full border-0"
        allow="autoplay; fullscreen"
      />
      {error && (
        <div role="alert" className="absolute inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] flex flex-col gap-2 rounded-xl border bg-card p-4 text-sm">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              router.push("/arcade");
              router.refresh();
            }}
            className="h-11 rounded-lg bg-muted font-medium"
          >
            Voltar ao Arcade
          </button>
        </div>
      )}
    </div>
  );
}
