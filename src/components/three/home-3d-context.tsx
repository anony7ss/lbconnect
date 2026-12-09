"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createHeroStageState, type HeroStageState } from "./hero-stage-state";

interface Home3DContextValue {
  stateRef: React.RefObject<HeroStageState>;
  /** True quando o palco 3D unificado está ativo e viajando entre seções (desktop e mobile) */
  travelerReady: boolean;
  setTravelerReady: (ready: boolean) => void;
  /** True em todos os dispositivos compatíveis com WebGL (desktop, tablet e mobile) */
  isDesktopTraveler: boolean;
}

const Home3DCtx = createContext<Home3DContextValue | null>(null);

export function Home3DProvider({ children }: { children: ReactNode }) {
  const stateRef = useRef<HeroStageState>(createHeroStageState());
  const [travelerReady, setTravelerReady] = useState(false);
  // Palco 3D contínuo ativo tanto em desktop quanto em mobile!
  const isDesktopTraveler = true;

  useEffect(() => {
    document.documentElement.classList.toggle("has-live-3d", travelerReady);
    return () => {
      document.documentElement.classList.remove("has-live-3d");
    };
  }, [travelerReady]);

  return (
    <Home3DCtx.Provider value={{ stateRef, travelerReady, setTravelerReady, isDesktopTraveler }}>
      {children}
    </Home3DCtx.Provider>
  );
}

export function useHome3D() {
  return useContext(Home3DCtx);
}
