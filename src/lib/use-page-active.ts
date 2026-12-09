"use client";
import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  const onChange = () => cb();
  document.addEventListener("visibilitychange", onChange);
  window.addEventListener("lb:menu-toggle", onChange);
  window.addEventListener("lb:overlay-theme", onChange);
  window.addEventListener("lb:route-in", onChange);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    window.removeEventListener("lb:menu-toggle", onChange);
    window.removeEventListener("lb:overlay-theme", onChange);
    window.removeEventListener("lb:route-in", onChange);
  };
}

function getSnapshot(): boolean {
  if (typeof document === "undefined") return true;
  if (document.hidden) return false;
  const ds = document.documentElement.dataset;
  if (ds.menuOpen === "1" || ds.routeTransition === "1") return false;
  return true;
}

/**
 * Retorna `false` quando a aba está em segundo plano, o menu fullscreen está aberto
 * ou o véu de transição cobre a tela — permitindo pausar WebGL (`frameloop="never"`)
 * e animações de fundo com 0% de uso de GPU/bateria sem afetar nenhum quadro visível.
 */
export function usePageActive(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => true);
}
