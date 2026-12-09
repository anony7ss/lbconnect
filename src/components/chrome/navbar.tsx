"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { brand, navigation } from "@/config/brand";
import { gsap, lockScroll, motionEnabled } from "@/lib/gsap";
import { TransitionLink } from "@/providers/transition-provider";
import { useInquiry } from "@/providers/inquiry-provider";
import { BrandLogo } from "./brand-logo";
import { ArrowUpRight, InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";

type Region = { top: number; bottom: number; tone: "light" | "dark" };

export function Navbar() {
  const pathname = usePathname();
  const { openInquiry } = useInquiry();
  const [tone, setTone] = useState<"light" | "dark">("dark");
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const open = openAtPath === pathname;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenAtPath((curr) => {
      const was = curr === pathname;
      const target = typeof next === "function" ? next(was) : next;
      return target ? pathname : null;
    });
  };
  const menuRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const wasOpen = useRef(false);

  const isCatalogRoute = pathname.startsWith("/catalogo");

  useEffect(() => {
    let regions: Region[] = [];
    let lastY = Math.max(0, window.scrollY);
    let maxScroll = 0;
    let raf = 0;

    const cache = () => {
      const sy = window.scrollY;
      regions = Array.from(document.querySelectorAll<HTMLElement>("[data-nav]")).map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          top: rect.top + sy,
          bottom: rect.bottom + sy,
          tone: el.dataset.nav === "light" ? "light" : "dark",
        };
      });
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const update = () => {
      raf = 0;
      if (regions.length === 0) cache();
      const y = Math.max(0, Math.min(window.scrollY, maxScroll || window.scrollY));
      setCompact(y > 60);

      if (y < 80) setHidden(false);
      else if (y > lastY + 12) setHidden(true);
      else if (y < lastY - 8) setHidden(false);
      lastY = y;

      const probe = y + 44;
      for (let i = 0; i < regions.length; i++) {
        const r = regions[i];
        if (r.top <= probe && r.bottom > probe) {
          setTone((prev) => (prev === r.tone ? prev : r.tone));
          break;
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const refresh = () => {
      cache();
      update();
    };

    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      refresh();
    };

    refresh();
    const t1 = window.setTimeout(refresh, 180);
    const t2 = window.setTimeout(refresh, 650);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("lb:refresh", refresh);
    window.addEventListener("lb:route-in", refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("lb:refresh", refresh);
      window.removeEventListener("lb:route-in", refresh);
    };
  }, [pathname]);

  useEffect(() => {
    const el = menuRef.current;
    if (wasOpen.current !== open) {
      wasOpen.current = open;
      lockScroll(open);
      window.dispatchEvent(new CustomEvent<boolean>("lb:menu-toggle", { detail: open }));
    }
    if (!el) return;
    tlRef.current?.kill();

    if (!motionEnabled()) {
      el.style.visibility = open ? "visible" : "hidden";
      el.style.clipPath = "none";
      return;
    }

    if (open) {
      tlRef.current = gsap
        .timeline()
        .set(el, { visibility: "visible", willChange: "clip-path" })
        .fromTo(
          el,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.68, ease: "lbCurtain" },
        )
        .fromTo(
          el.querySelectorAll(".menu-link-text"),
          { yPercent: 110 },
          { yPercent: 0, stagger: 0.05, duration: 0.68, ease: "lbEase" },
          "-=0.36",
        )
        .fromTo(
          el.querySelectorAll(".menu-foot > *"),
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.42, ease: "lbEase" },
          "-=0.42",
        )
        .set(el, { willChange: "auto" });
    } else if (el.style.visibility === "visible") {
      if (document.activeElement instanceof HTMLElement && el.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      tlRef.current = gsap
        .timeline()
        .set(el, { willChange: "clip-path" })
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.46, ease: "lbCurtain" })
        .set(el, { visibility: "hidden", willChange: "auto" });
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenAtPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (wasOpen.current) {
        wasOpen.current = false;
        lockScroll(false);
      }
    };
  }, []);

  const resolvedTone: "light" | "dark" = open ? "light" : tone;
  const ctaClass = resolvedTone === "light" ? "btn btn-light btn-nav-cta" : "btn btn-dark btn-nav-cta";

  // Página /bio usa layout limpo e focado estilo Linktree sem navbar institucional
  if (pathname === "/bio") return null;

  return (
    <>
      <header
        className={`nav nav-${resolvedTone}${compact && !open ? " is-compact" : ""}${hidden && !open ? " is-hidden" : ""}${open ? " is-menu-open" : ""}`}
      >
        <div className="nav-inner">
          <TransitionLink
            href="/"
            className="nav-logo"
            aria-label={`${brand.name} — página inicial`}
            onClick={() => setOpen(false)}
          >
            <BrandLogo tone={resolvedTone} variant="horizontal" />
          </TransitionLink>

          <nav className="nav-links" aria-label="Navegação principal">
            {navigation.slice(1).map((item) => {
              const active = !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  className="nav-link"
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </TransitionLink>
              );
            })}
          </nav>

          <div className="nav-actions">
            {isCatalogRoute ? (
              <button
                type="button"
                className={ctaClass}
                aria-label="Consultar iPhones pelo WhatsApp"
                onClick={() =>
                  openInquiry({
                    title: "Consultar iPhones",
                    message: `Olá, ${brand.name}! Estou no catálogo do site e gostaria de consultar modelos e disponibilidade de iPhones.`,
                  })
                }
              >
                <WhatsAppIcon className="icon icon-sm" />
                <span>Consultar</span>
              </button>
            ) : (
              <TransitionLink
                href="/catalogo"
                className={ctaClass}
                aria-label="Explorar catálogo de iPhones"
                onClick={() => setOpen(false)}
              >
                <span>Catálogo</span>
              </TransitionLink>
            )}

            <button
              type="button"
              className="nav-burger"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Fechar menu de navegação" : "Abrir menu de navegação"}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="nav-burger-label">{open ? "Fechar" : "Menu"}</span>
              <span className={`burger${open ? " is-open" : ""}`} aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={menuRef}
        id="site-menu"
        className="site-menu"
        style={{ visibility: "hidden" }}
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
        inert={!open}
        data-lenis-prevent
      >
        <div className="container site-menu-inner">
          <nav className="menu-nav" aria-label="Todas as páginas">
            {navigation.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  className="menu-link"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="menu-link-mask">
                    <span className="menu-link-text">{item.label}</span>
                  </span>
                </TransitionLink>
              );
            })}
          </nav>

          <div className="menu-foot">
            <div className="menu-foot-info">
              <strong>{brand.slogan}</strong>
              <span>{brand.fullAddress}</span>
              {brand.hours && <span>{brand.hours}</span>}
            </div>

            <div className="menu-foot-actions">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => {
                  setOpen(false);
                  openInquiry({
                    title: "Falar com a LB CONNECT",
                    message: `Olá, ${brand.name}! Gostaria de conversar sobre iPhones e atendimento em Porto Alegre.`,
                  });
                }}
              >
                <WhatsAppIcon className="icon icon-sm" /> Falar no WhatsApp
              </button>

              {brand.instagramUrl && (
                <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
                  <InstagramIcon className="icon icon-sm" />
                  {brand.instagramHandle ?? "Instagram"}
                  <ArrowUpRight className="icon icon-sm" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
