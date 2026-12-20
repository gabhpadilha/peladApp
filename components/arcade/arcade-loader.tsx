"use client";

import dynamic from "next/dynamic";

const ArcadeGame = dynamic(() => import("./arcade-game"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 z-50 bg-[#070b12]" />,
});

/** Carrega o jogo 3D só no navegador, fora da primeira carga do app. */
export function ArcadeLoader() {
  return <ArcadeGame />;
}
