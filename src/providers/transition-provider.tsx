"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { brand, isChristmasMode } from "@/config/brand";
import { gsap, motion, scrollToId, scrollToTop } from "@/lib/gsap";
import { SantaHat } from "@/components/christmas/santa-hat";
import { useMotionEnabled } from "@/components/motion/motion-preference";

const TransitionCtx = createContext<(href: string) => void>(() => {});

function routeLabel(href: string): string {
  const clean = (href.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";
  if (clean === "/") return "Início";
  if (clean === "/catalogo") return "Catálogo";
  if (clean.startsWith("/catalogo/")) return "Detalhes do iPhone";
  if (clean === "/assistencia") return "Assistência";
  if (clean === "/sobre") return "Sobre a Loja";
  if (clean === "/privacidade") return "Privacidade";
  if (clean === "/termos") return "Termos de Uso";
  return brand.name;
}

/**
 * Cortina vertical fluida de transição entre rotas (yPercent: 100 -> 0 -> -100):
 * - Mantém o movimento vertical limpo e elegante, agora enriquecido com nome da página de destino,
 *   marca LB CONNECT e barra de progresso viva (00% -> 84% -> 100%)
 * - Prefetch no hover, foco acessível em <main> e timeout de segurança (3.5s)
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const enabled = useMotionEnabled();

  const veilRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  const [destLabel, setDestLabel] = useState<string>(brand.name);
  const busy = useRef(false);
  const pending = useRef<string | null>(null);
  const safety = useRef(0);

  const reveal = useCallback(() => {
    window.clearTimeout(safety.current);
    const veil = veilRef.current;
    if (!veil) return;

    const pctObj = { v: 84 };
    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false;
        gsap.set(veil, { visibility: "hidden", yPercent: 100 });
        gsap.set(innerRef.current, { autoAlpha: 0, y: 14 });
        gsap.set(barRef.current, { scaleX: 0 });
        if (pctRef.current) pctRef.current.textContent = "00%";
        document.getElementById("main")?.focus({ preventScroll: true });
        window.dispatchEvent(new Event("lb:route-in"));
      },
    });

    tl.to(barRef.current, { scaleX: 1, duration: 0.2, ease: "power2.out" }, 0)
      .to(
        pctObj,
        {
          v: 100,
          duration: 0.2,
          ease: "power2.out",
          onUpdate: () => {
            if (pctRef.current) pctRef.current.textContent = `${Math.round(pctObj.v)}%`;
          },
        },
        0,
      )
      .to(innerRef.current, { autoAlpha: 0, y: -14, duration: 0.24, ease: "power2.in" }, 0.14)
      .to(veil, { yPercent: -100, duration: motion.route + 0.08, ease: "lbCurtain" }, 0.18);
  }, []);

  useEffect(() => {
    if (pending.current && pending.current.split(/[?#]/)[0] === pathname) {
      const hash = pending.current.includes("#") ? pending.current.split("#")[1] : "";
      pending.current = null;
      if (hash) {
        requestAnimationFrame(() => scrollToId(hash));
      } else {
        scrollToTop();
      }
      requestAnimationFrame(() => requestAnimationFrame(reveal));
    }
  }, [pathname, reveal]);

  useEffect(() => () => window.clearTimeout(safety.current), []);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;
      const [rawPath, hash] = href.split("#");
      const targetPath = (rawPath || "/").split("?")[0] || "/";

      if (targetPath === pathname && !href.includes("?")) {
        if (hash) scrollToId(hash);
        else scrollToTop();
        return;
      }

      const veil = veilRef.current;
      if (!enabled || !veil) {
        router.push(href);
        return;
      }

      busy.current = true;
      pending.current = href;
      setDestLabel(routeLabel(href));
      router.prefetch(href);

      gsap.killTweensOf([veil, innerRef.current, barRef.current]);
      gsap.set(veil, { visibility: "visible", yPercent: 100 });
      gsap.set(innerRef.current, { autoAlpha: 0, y: 16 });
      gsap.set(barRef.current, { scaleX: 0 });
      if (pctRef.current) pctRef.current.textContent = "00%";

      const pctObj = { v: 0 };
      const enterTl = gsap.timeline({
        onComplete: () => router.push(href),
      });

      enterTl
        .to(veil, { yPercent: 0, duration: motion.route, ease: "lbCurtain" }, 0)
        .to(innerRef.current, { autoAlpha: 1, y: 0, duration: 0.3, ease: "lbEase" }, 0.14)
        .to(barRef.current, { scaleX: 0.84, duration: 0.36, ease: "power2.out" }, 0.16)
        .to(
          pctObj,
          {
            v: 84,
            duration: 0.36,
            ease: "power2.out",
            onUpdate: () => {
              if (pctRef.current) pctRef.current.textContent = `${String(Math.round(pctObj.v)).padStart(2, "0")}%`;
            },
          },
          0.16,
        );

      safety.current = window.setTimeout(() => {
        if (busy.current) {
          pending.current = null;
          reveal();
        }
      }, 3500);
    },
    [enabled, pathname, reveal, router],
  );

  return (
    <TransitionCtx.Provider value={navigate}>
      {children}
      <div ref={veilRef} className="route-veil" aria-hidden="true">
        <div ref={innerRef} className="route-veil-inner">
          <span className="route-veil-mark">
            <Image src="/brand/lb-connect-mark-dark.png" alt="" width={34} height={40} />
            {isChristmasMode && <SantaHat className="santa-hat-veil" />}
          </span>
          <span className="route-veil-brand">{destLabel}</span>
          <div className="route-veil-meter">
            <span className="route-veil-bar">
              <span ref={barRef} className="route-veil-bar-fill" />
            </span>
            <span ref={pctRef} className="route-veil-pct">
              00%
            </span>
          </div>
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}

export function useRouteTransition() {
  return useContext(TransitionCtx);
}

export function TransitionLink({
  href,
  onClick,
  onMouseEnter,
  children,
  ...rest
}: ComponentProps<typeof Link> & { children: ReactNode }) {
  const navigate = useContext(TransitionCtx);
  const router = useRouter();

  return (
    <Link
      href={href}
      {...rest}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (typeof href === "string" && href.startsWith("/")) {
          router.prefetch(href.split("#")[0] || "/");
        }
      }}
      onClick={(e) => {
        onClick?.(e);
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          rest.target === "_blank" ||
          typeof href !== "string" ||
          !href.startsWith("/")
        ) {
          return;
        }
        e.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </Link>
  );
}
