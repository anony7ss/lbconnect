"use client";
import { useEffect, useRef } from "react";
import { isChristmasMode } from "@/config/brand";
import { useMotionEnabled } from "@/components/motion/motion-preference";

interface CrystalFlake {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  rot: number;
  vRot: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
  alpha: number;
  variant: 0 | 1 | 2;
}

/**
 * Pré-renderiza 3 sprites geométricos de flocos de neve cristalinos (6 pontas com ramificações)
 * em canvas offscreen para drawImage ultra-rápido a 60/120/144Hz sem pesar na CPU/GPU.
 */
function createSnowflakeSprites(): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];

  for (let v = 0; v < 3; v++) {
    const dim = 48;
    const c = document.createElement("canvas");
    c.width = dim;
    c.height = dim;
    const g = c.getContext("2d");
    if (!g) {
      sprites.push(c);
      continue;
    }

    const cx = dim / 2;
    const cy = dim / 2;
    const arm = v === 0 ? 18 : v === 1 ? 15 : 13;

    g.translate(cx, cy);
    g.lineCap = "round";
    g.lineJoin = "round";

    // Brilho suave ao redor do cristal (garante leitura elegante tanto no branco quanto no preto)
    const halo = g.createRadialGradient(0, 0, 1, 0, 0, arm + 5);
    halo.addColorStop(0, "rgba(186, 218, 244, 0.34)");
    halo.addColorStop(0.55, "rgba(148, 195, 232, 0.1)");
    halo.addColorStop(1, "rgba(148, 195, 232, 0)");
    g.fillStyle = halo;
    g.beginPath();
    g.arc(0, 0, arm + 5, 0, Math.PI * 2);
    g.fill();

    // Contorno sutil de contraste + núcleo cristalino prateado-azulado
    const strokeCrystal = (color: string, width: number) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -arm);

        // Ramificações clássicas de cristal de neve
        const b1 = arm * 0.48;
        const b2 = arm * 0.74;
        const len1 = arm * 0.28;
        const len2 = arm * 0.2;

        g.moveTo(0, -b1);
        g.lineTo(-len1 * 0.72, -(b1 + len1 * 0.68));
        g.moveTo(0, -b1);
        g.lineTo(len1 * 0.72, -(b1 + len1 * 0.68));

        if (v !== 2) {
          g.moveTo(0, -b2);
          g.lineTo(-len2 * 0.72, -(b2 + len2 * 0.68));
          g.moveTo(0, -b2);
          g.lineTo(len2 * 0.72, -(b2 + len2 * 0.68));
        }
        g.stroke();
        g.restore();
      }
    };

    strokeCrystal("rgba(10, 131, 205, 0.22)", 2.8);
    strokeCrystal("rgba(225, 238, 250, 0.95)", 1.35);

    // Miolo hexagonal delicado
    g.fillStyle = "rgba(255, 255, 255, 0.95)";
    g.beginPath();
    g.arc(0, 0, v === 0 ? 2.1 : 1.6, 0, Math.PI * 2);
    g.fill();

    sprites.push(c);
  }

  return sprites;
}

/**
 * Neve cristalina geométrica de Natal (6 pontas, rotação orgânica, parallax suave em 60/120/144Hz):
 * - Usa sprites pré-renderizados (drawImage puro, custo mínimo na GPU)
 * - Delta-time normalizado para velocidade idêntica em 60Hz, 120Hz e 144Hz
 * - Ativo apenas com NEXT_PUBLIC_CHRISTMAS_MODE !== "false" e animações ativas
 */
export function ChristmasSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enabled = useMotionEnabled();

  useEffect(() => {
    if (!isChristmasMode || !enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprites = createSnowflakeSprites();

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const count = isMobile ? 15 : 26;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // 3 camadas de profundidade (longe, médio, perto) para sensação cinematográfica limpa
    const flakes: CrystalFlake[] = Array.from({ length: count }, (_, i) => {
      const depth = (i % 3) / 2; // 0, 0.5, 1
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        size: 11 + depth * 11 + Math.random() * 4,
        vy: 16 + depth * 18 + Math.random() * 8,
        vx: -4 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.42),
        phase: Math.random() * Math.PI * 2,
        swayAmp: 12 + depth * 14,
        swayFreq: 0.45 + Math.random() * 0.35,
        alpha: 0.34 + depth * 0.32,
        variant: (i % 3) as 0 | 1 | 2,
      };
    });

    let rafId = 0;
    let last = 0;

    const draw = (now: number) => {
      if (document.hidden) {
        last = 0;
        rafId = requestAnimationFrame(draw);
        return;
      }

      const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 1 / 60;
      last = now;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * f.swayFreq;
        f.rot += f.vRot * dt;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.phase) * f.swayAmp) * dt;

        if (f.y > h + 28) {
          f.y = -24;
          f.x = Math.random() * w;
        }
        if (f.x < -28) f.x = w + 28;
        if (f.x > w + 28) f.x = -28;

        const half = f.size * 0.5;
        ctx.save();
        ctx.globalAlpha = f.alpha;
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(sprites[f.variant], -half, -half, f.size, f.size);
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    let lastW = w;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      resize();
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [enabled]);

  if (!isChristmasMode || !enabled) return null;

  return <canvas ref={canvasRef} className="christmas-snow" aria-hidden="true" />;
}
