import type { CSSProperties } from "react";

interface WaveDividerProps {
  /** Cor de fundo acima da onda (seção anterior) */
  bg: string;
  /** Cor preenchida pela onda (próxima seção) */
  fill: string;
  /** Direção do deslize horizontal ligado ao scroll */
  dir?: "left" | "right";
  /** Espelha a onda horizontalmente para alternância natural */
  flip?: boolean;
}

/**
 * Onda orgânica ampla e suave (2 ciclos longos C2 contínuos em 2880px):
 * - Curva mantida entre y=18 e y=76 com ::before/::after de selagem sólida nas bordas
 *   para impedir 100% qualquer linha subpixel de 1px em qualquer DPI/zoom ou mobile.
 */
const SMOOTH_WAVE_PATH =
  "M0 22 " +
  "C320 22 400 76 720 76 C1040 76 1120 22 1440 22 " +
  "C1760 22 1840 76 2160 76 C2480 76 2560 22 2880 22 " +
  "L2880 124 L0 124 Z";

export function WaveDivider({ bg, fill, dir = "left", flip = false }: WaveDividerProps) {
  const style = {
    backgroundColor: bg,
    color: fill,
    "--wave-bg": bg,
  } as CSSProperties;

  return (
    <div
      className={`wave-divider${flip ? " is-flipped" : ""}`}
      style={style}
      data-theme-color={fill}
      aria-hidden="true"
    >
      <div className="wave-track" data-wave-track={dir}>
        <svg className="wave-svg" viewBox="0 0 2880 100" preserveAspectRatio="none">
          <path d={SMOOTH_WAVE_PATH} fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}
