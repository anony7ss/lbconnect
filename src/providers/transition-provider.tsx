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
import { gsap, lockScroll, scrollToId, scrollToTop } from "@/lib/gsap";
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
  if (clean === "/cookies") return "Política de Cookies";
  if (clean === "/bio") return "Links Oficiais";
  return brand.name;
}

/**
 * Transição monolítica ultra-clean entre páginas (Preto Puro #0A0A0A de ponta a ponta):
 * - Cobre 100% da tela, navbar, Dynamic Island e safe-areas sem nenhum flash de outra cor
 * - Progresso único travado em 0%..100% (sempre crava 100% antes de revelar a nova página)
 * - Só dissolve o véu depois que a nova rota já está pronta e assentada atrás da tela preta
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
  const locked = useRef(false);
  const pending = useRef<string | null>(null);
  const safety = useRef(0);
  const revealDelay = useRef(0);
  const activeTl = useRef<gsap.core.Timeline | null>(null);
  const progressObj = useRef({ v: 0 });

  const setTransitionLock = useCallback((on: boolean) => {
    if (locked.current === on) return;
    locked.current = on;
    lockScroll(on);
  }, []);

  const renderProgress = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(100, value));
    if (barRef.current) {
      barRef.current.style.transform = `scale3d(${clamped / 100}, 1, 1)`;
    }
    if (pctRef.current) {
      pctRef.current.textContent = `${String(Math.round(clamped)).padStart(2, "0")}%`;
    }
  }, []);

  const reveal = useCallback(() => {
    window.clearTimeout(safety.current);
    window.clearTimeout(revealDelay.current);
    const veil = veilRef.current;
    if (!veil) return;

    activeTl.current?.kill();

    const startVal = Math.max(0, Math.min(99, progressObj.current.v));
    const fillDuration = Math.max(0.18, Math.min(0.32, ((100 - startVal) / 100) * 0.5));
    const holdEnd = fillDuration + 0.12;

    const tl = gsap.timeline({
      onComplete: () => {
        activeTl.current = null;
        busy.current = false;
        setTransitionLock(false);
        delete document.documentElement.dataset.routeTransition;
        delete document.documentElement.dataset.overlayBlack;
        veil.classList.remove("is-active");
        gsap.set(veil, { autoAlpha: 0, visibility: "hidden" });
        gsap.set(innerRef.current, { autoAlpha: 0, y: 10 });
        progressObj.current.v = 0;
        renderProgress(0);
        window.dispatchEvent(new CustomEvent<string | null>("lb:overlay-theme", { detail: null }));
        document.getElementById("main")?.focus({ preventScroll: true });
        window.dispatchEvent(new Event("lb:route-in"));
      },
    });
    activeTl.current = tl;

    // 1. Completa 100% com a tela ainda 100% preta e limpa
    tl.to(
      progressObj.current,
      {
        v: 100,
        duration: fillDuration,
        ease: "power2.out",
        onUpdate: () => renderProgress(progressObj.current.v),
        onComplete: () => renderProgress(100),
      },
      0,
    )
      // 2. Após 100% cravado + respiro de 120ms, recolhe conteúdo central
      .to(innerRef.current, { autoAlpha: 0, y: -8, duration: 0.18, ease: "power2.in" }, holdEnd)
      // 3. Dissolve o véu preto revelando a nova página e só libera Dynamic Island/safe-areas quando a nova página já domina
      .to(veil, { autoAlpha: 0, duration: 0.3, ease: "power2.out" }, holdEnd + 0.16)
      .add(() => {
        delete document.documentElement.dataset.routeTransition;
        delete document.documentElement.dataset.overlayBlack;
        window.dispatchEvent(new CustomEvent<string | null>("lb:overlay-theme", { detail: null }));
      }, holdEnd + 0.34);
  }, [renderProgress, setTransitionLock]);

  useEffect(() => {
    if (pending.current && pending.current.split(/[?#]/)[0] === pathname) {
      const hash = pending.current.includes("#") ? pending.current.split("#")[1] : "";
      pending.current = null;
      if (hash) {
        requestAnimationFrame(() => scrollToId(hash));
      } else {
        scrollToTop();
      }
      // Aguarda 120ms atrás do véu preto sólido para SplitText, Navbar e ScrollTrigger assentarem invisivelmente
      window.clearTimeout(revealDelay.current);
      revealDelay.current = window.setTimeout(() => {
        requestAnimationFrame(reveal);
      }, 120);
    }
  }, [pathname, reveal]);

  useEffect(() => {
    return () => {
      activeTl.current?.kill();
      window.clearTimeout(safety.current);
      window.clearTimeout(revealDelay.current);
      setTransitionLock(false);
      delete document.documentElement.dataset.routeTransition;
      delete document.documentElement.dataset.overlayBlack;
    };
  }, [setTransitionLock]);

  const navigate = useCallback(
    (href: string) => {
      if (busy.current) return;
      const [rawPath, hash] = href.split("#");
      const targetPath = (rawPath || "/").split("?")[0] || "/";
      const fromMenu = document.documentElement.dataset.menuOpen === "1";

      if (targetPath === pathname && !href.includes("?")) {
        if (fromMenu) {
          window.dispatchEvent(new Event("lb:close-menu"));
        }
        if (hash) {
          window.setTimeout(() => scrollToId(hash), fromMenu ? 140 : 0);
        } else {
          scrollToTop();
        }
        return;
      }

      const veil = veilRef.current;
      // Página /bio abre e navega instantaneamente sem tela preta de loading
      if (!enabled || !veil || targetPath === "/bio" || pathname === "/bio") {
        if (fromMenu) {
          window.dispatchEvent(new Event("lb:close-menu-silent"));
        }
        router.push(href);
        return;
      }

      busy.current = true;
      pending.current = href;
      setTransitionLock(true);
      document.documentElement.dataset.routeTransition = "1";
      document.documentElement.dataset.overlayBlack = "1";
      veil.classList.add("is-active");
      setDestLabel(routeLabel(href));
      router.prefetch(href);

      // Mantém Dynamic Island, fundo e bordas superior/inferior 100% pretos (#0A0A0A) imediatamente
      window.dispatchEvent(new CustomEvent<string | null>("lb:overlay-theme", { detail: "#0A0A0A" }));

      activeTl.current?.kill();
      gsap.killTweensOf([veil, innerRef.current]);
      // Se veio do menu preto, assume opacidade 1 instantaneamente (passagem preto -> preto sem flash branco!)
      gsap.set(veil, { visibility: "visible", autoAlpha: fromMenu ? 1 : 0 });
      gsap.set(innerRef.current, { autoAlpha: 0, y: 12 });
      progressObj.current.v = 0;
      renderProgress(0);

      if (fromMenu) {
        window.dispatchEvent(new Event("lb:close-menu-silent"));
      }

      const enterTl = gsap.timeline();
      activeTl.current = enterTl;

      const pushAt = fromMenu ? 0.14 : 0.24;

      if (!fromMenu) {
        enterTl.to(veil, { autoAlpha: 1, duration: 0.22, ease: "power2.out" }, 0);
      }

      enterTl
        .to(innerRef.current, { autoAlpha: 1, y: 0, duration: 0.24, ease: "lbEase" }, fromMenu ? 0.02 : 0.08)
        .to(
          progressObj.current,
          {
            v: 82,
            duration: 0.34,
            ease: "power2.out",
            onUpdate: () => renderProgress(progressObj.current.v),
          },
          fromMenu ? 0.04 : 0.1,
        )
        // Troca a rota somente com a tela 100% coberta em preto sólido
        .add(() => {
          router.push(href);
        }, pushAt)
        // Se a rota demorar, avança suavemente até 92% sem jamais congelar nem extrapolar
        .to(
          progressObj.current,
          {
            v: 92,
            duration: 1.8,
            ease: "power1.out",
            onUpdate: () => renderProgress(progressObj.current.v),
          },
          pushAt + 0.22,
        );

      safety.current = window.setTimeout(() => {
        if (busy.current) {
          pending.current = null;
          reveal();
        }
      }, 3600);
    },
    [enabled, pathname, renderProgress, reveal, router, setTransitionLock],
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
