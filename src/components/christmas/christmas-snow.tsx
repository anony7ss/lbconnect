"use client";
import type { CSSProperties } from "react";
import { isChristmasMode } from "@/config/brand";
import { useMotionEnabled } from "@/components/motion/motion-preference";
import { usePageActive } from "@/lib/use-page-active";

interface FlakeSpec {
  left: string;
  size: number;
  duration: string;
  swayDuration: string;
  delay: string;
  opacity: number;
  mobile?: boolean;
}

// 14 cristais determinísticos (8 exibidos no mobile): zero JS/rAF por quadro -> 100% compositor GPU a 60/120/144Hz
const FLAKES: FlakeSpec[] = [
  { left: "6%", size: 15, duration: "16s", swayDuration: "5.2s", delay: "-3s", opacity: 0.56, mobile: true },
  { left: "14%", size: 11, duration: "21s", swayDuration: "6.4s", delay: "-11s", opacity: 0.4 },
  { left: "22%", size: 18, duration: "14.5s", swayDuration: "4.8s", delay: "-6s", opacity: 0.62, mobile: true },
  { left: "31%", size: 12, duration: "19s", swayDuration: "5.8s", delay: "-14s", opacity: 0.44 },
  { left: "40%", size: 16, duration: "15.5s", swayDuration: "5.1s", delay: "-2s", opacity: 0.58, mobile: true },
  { left: "49%", size: 10, duration: "22s", swayDuration: "6.7s", delay: "-9s", opacity: 0.36 },
  { left: "57%", size: 17, duration: "15s", swayDuration: "4.9s", delay: "-13s", opacity: 0.6, mobile: true },
  { left: "65%", size: 13, duration: "18.5s", swayDuration: "5.6s", delay: "-5s", opacity: 0.46 },
  { left: "73%", size: 19, duration: "14s", swayDuration: "4.6s", delay: "-8s", opacity: 0.64, mobile: true },
  { left: "81%", size: 12, duration: "20s", swayDuration: "6.1s", delay: "-15s", opacity: 0.42 },
  { left: "88%", size: 16, duration: "16.5s", swayDuration: "5.3s", delay: "-4s", opacity: 0.54, mobile: true },
  { left: "94%", size: 11, duration: "21.5s", swayDuration: "6.5s", delay: "-10s", opacity: 0.38 },
  { left: "27%", size: 14, duration: "17.5s", swayDuration: "5.5s", delay: "-1s", opacity: 0.5, mobile: true },
  { left: "77%", size: 15, duration: "17s", swayDuration: "5.4s", delay: "-12s", opacity: 0.52, mobile: true },
];

/**
 * Cristais geométricos de neve de 6 pontas em GPU pura (CSS transform compositor thread):
 * - Zero JavaScript por frame, zero clearRect de canvas full-screen, zero stutter em 60/120/144Hz
 * - Ativo apenas com NEXT_PUBLIC_CHRISTMAS_MODE !== "false" e animações ativas
 */
export function ChristmasSnow() {
  const enabled = useMotionEnabled();
  const pageActive = usePageActive();
  if (!isChristmasMode || !enabled) return null;

  return (
    <div className={`christmas-snow-layer${pageActive ? "" : " is-paused"}`} aria-hidden="true">
      {FLAKES.map((f, idx) => (
        <span
          key={idx}
          className={`snow-flake${f.mobile ? " is-mobile" : ""}`}
          style={
            {
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
              "--fall-dur": f.duration,
              "--sway-dur": f.swayDuration,
              "--fall-delay": f.delay,
            } as CSSProperties
          }
        >
          <svg viewBox="0 0 32 32" fill="none" className="snow-crystal">
            <g stroke="rgba(10,131,205,0.22)" strokeWidth="2.3" strokeLinecap="round">
              <path d="M16 3v26M4.7 9.5l22.6 13M27.3 9.5L4.7 22.5" />
            </g>
            <g stroke="#d8eaf8" strokeWidth="1.2" strokeLinecap="round">
              <path d="M16 3v26M4.7 9.5l22.6 13M27.3 9.5L4.7 22.5" />
              <path d="M13.2 6.5L16 9.3l2.8-2.8M13.2 25.5L16 22.7l2.8 2.8" />
              <path d="M6.3 13.6l3.8-1-1-3.8M25.7 18.4l-3.8 1 1 3.8" />
              <path d="M25.7 13.6l-3.8-1 1-3.8M6.3 18.4l3.8 1-1 3.8" />
            </g>
            <circle cx="16" cy="16" r="1.4" fill="#ffffff" />
          </svg>
        </span>
      ))}
    </div>
  );
}
