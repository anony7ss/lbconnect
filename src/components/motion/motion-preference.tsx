"use client";
import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

const KEY = "lb:motion";
const EVENT = "lb:motion-change";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function resolve(): "reduce" | "full" {
  try {
    return localStorage.getItem(KEY) === "reduce" ? "reduce" : "full";
  } catch {
    return "full";
  }
}

function subscribe(cb: () => void) {
  const sync = () => {
    document.documentElement.dataset.motion = resolve();
    cb();
  };
  window.addEventListener(EVENT, sync);
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener(EVENT, sync);
    window.removeEventListener("storage", sync);
  };
}

const snapshot = () => {
  if (typeof document === "undefined") return true;
  return document.documentElement.dataset.motion !== "reduce";
};

/**
 * Sincroniza preferência manual do usuário (sem usar <script> inline no <body>,
 * evitando o aviso do React 19). Padrão sempre "full" em todos os dispositivos.
 */
export function MotionSync() {
  useIsomorphicLayoutEffect(() => {
    const resolved = resolve();
    if (document.documentElement.dataset.motion !== resolved) {
      document.documentElement.dataset.motion = resolved;
      window.dispatchEvent(new Event(EVENT));
    }
  }, []);
  return null;
}

export function useMotionEnabled(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => true);
}

export function MotionToggle({ className = "" }: { className?: string }) {
  const enabled = useMotionEnabled();
  return (
    <button
      type="button"
      className={`motion-toggle ${className}`.trim()}
      aria-pressed={!enabled}
      onClick={() => {
        try {
          localStorage.setItem(KEY, enabled ? "reduce" : "full");
        } catch {
          return;
        }
        window.dispatchEvent(new Event(EVENT));
      }}
    >
      <span className="motion-toggle-dot" aria-hidden="true" />
      {enabled ? "Reduzir animações" : "Ativar animações"}
    </button>
  );
}
