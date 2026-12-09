import { useId } from "react";

interface SantaHatProps {
  className?: string;
}

/**
 * Gorro de Natal vetorial editorial inspirado na arte natalina da LB CONNECT:
 * veludo carmesim com dobra lateral à esquerda, barra branca felpuda e pompom suave.
 */
export function SantaHat({ className = "" }: SantaHatProps) {
  const uid = useId().replace(/:/g, "");
  const redGrad = `hat-red-${uid}`;
  const furGrad = `hat-fur-${uid}`;
  const pomGrad = `hat-pom-${uid}`;

  return (
    <svg
      className={`santa-hat ${className}`.trim()}
      viewBox="0 0 120 96"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={redGrad} x1="20" y1="8" x2="95" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E62E3D" />
          <stop offset="56%" stopColor="#C11625" />
          <stop offset="100%" stopColor="#8A0B16" />
        </linearGradient>
        <linearGradient id={furGrad} x1="20" y1="44" x2="108" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#F2F4F7" />
          <stop offset="100%" stopColor="#DFE4EC" />
        </linearGradient>
        <radialGradient id={pomGrad} cx="42%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F1F4F8" />
          <stop offset="100%" stopColor="#D6DCE5" />
        </radialGradient>
      </defs>

      {/* Corpo curvo do gorro caído sobre o ombro esquerdo da maçã */}
      <path
        d="M19 67C13 43 26 14 55 11C77 9 94 25 103 52L27 65Z"
        fill={`url(#${redGrad})`}
      />
      {/* Dobra de luz sutil no topo do veludo */}
      <path
        d="M34 28C46 17 65 15 80 25"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Sombra projetada da dobra */}
      <path
        d="M27 56C47 45 75 43 99 50"
        stroke="rgba(55,0,8,0.26)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Faixa felpuda branca inclinada acompanhando a curva da maçã */}
      <rect
        x="22"
        y="50"
        width="88"
        height="19"
        rx="9.5"
        transform="rotate(-8 22 50)"
        fill={`url(#${furGrad})`}
        stroke="rgba(10,10,10,0.08)"
        strokeWidth="1.2"
      />
      {/* Pompom fofo pendurado à esquerda */}
      <circle
        cx="16"
        cy="73"
        r="13.5"
        fill={`url(#${pomGrad})`}
        stroke="rgba(10,10,10,0.08)"
        strokeWidth="1.2"
      />
    </svg>
  );
}
