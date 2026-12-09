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
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const wasOpen = useRef(false);
  const silentCloseRef = useRef(false);

  const isCatalogRoute = pathname.startsWith("/catalogo");

  // Escuta comandos de fechamento do TransitionProvider (suave ou silencioso sob o véu preto)
  useEffect(() => {
    const onClose = () => {
      silentCloseRef.current = false;
      setOpen(false);
    };
    const onCloseSilent = () => {
      silentCloseRef.current = true;
      setOpen(false);
    };
    window.addEventListener("lb:close-menu", onClose);
    window.addEventListener("lb:close-menu-silent", onCloseSilent);
    window.addEventListener("popstate", onCloseSilent);
    return () => {
      window.removeEventListener("lb:close-menu", onClose);
      window.removeEventListener("lb:close-menu-silent", onCloseSilent);
      window.removeEventListener("popstate", onCloseSilent);
    };
  }, []);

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
      // Nunca altera estado visual da navbar enquanto o menu fullscreen estiver aberto
      if (wasOpen.current) return;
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

  // Motor de abertura/fechamento 100% GPU (opacity + translate3d, zero clip-path, zero inline style conflitando com React)
  useEffect(() => {
    const el = menuRef.current;
    const root = document.documentElement;

    if (wasOpen.current !== open) {
      wasOpen.current = open;
      if (open) {
        root.dataset.menuOpen = "1";
      } else {
        delete root.dataset.menuOpen;
      }
      lockScroll(open);
      window.dispatchEvent(new CustomEvent<boolean>("lb:menu-toggle", { detail: open }));
    }

    if (!el) return;

    tlRef.current?.kill();
    const linkTexts = el.querySelectorAll<HTMLElement>(".menu-link-text");
    const footItems = el.querySelectorAll<HTMLElement>(".menu-foot > *");
    gsap.killTweensOf([el, linkTexts, footItems]);

    if (!motionEnabled()) {
      gsap.set(el, {
        visibility: open ? "visible" : "hidden",
        autoAlpha: open ? 1 : 0,
        y: 0,
        scale: 1,
      });
      gsap.set(linkTexts, { y: 0, autoAlpha: 1 });
      gsap.set(footItems, { y: 0, autoAlpha: 1 });
      silentCloseRef.current = false;
      return;
    }

    if (open) {
      silentCloseRef.current = false;
      el.scrollTop = 0;
      tlRef.current = gsap
        .timeline()
        .set(el, { visibility: "visible", willChange: "transform, opacity" })
        .fromTo(
          el,
          { autoAlpha: 0, y: -12 },
          { autoAlpha: 1, y: 0, duration: 0.34, ease: "power3.out" },
          0,
        )
        .fromTo(
          linkTexts,
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.036, duration: 0.42, ease: "lbEase" },
          0.06,
        )
        .fromTo(
          footItems,
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.04, duration: 0.36, ease: "lbEase" },
          0.16,
        )
        .set(el, { willChange: "auto" });
    } else {
      if (document.activeElement instanceof HTMLElement && el.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      const snapSilent = silentCloseRef.current || root.dataset.routeTransition === "1";
      silentCloseRef.current = false;

      if (snapSilent) {
        gsap.set(el, { autoAlpha: 0, visibility: "hidden", y: 0, willChange: "auto" });
        gsap.set(linkTexts, { y: 0, autoAlpha: 1 });
        gsap.set(footItems, { y: 0, autoAlpha: 1 });
      } else if (getComputedStyle(el).visibility === "visible") {
        tlRef.current = gsap
          .timeline()
          .set(el, { willChange: "transform, opacity" })
          .to(el, { autoAlpha: 0, y: -10, duration: 0.24, ease: "power2.inOut" }, 0)
          .set(el, { visibility: "hidden", y: 0, willChange: "auto" });
      } else {
        gsap.set(el, { autoAlpha: 0, visibility: "hidden", y: 0, willChange: "auto" });
      }
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        silentCloseRef.current = false;
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      tlRef.current?.kill();
      if (wasOpen.current) {
        wasOpen.current = false;
        delete document.documentElement.dataset.menuOpen;
        lockScroll(false);
        window.dispatchEvent(new CustomEvent<boolean>("lb:menu-toggle", { detail: false }));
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
              onClick={() => {
                silentCloseRef.current = false;
                setOpen((v) => !v);
              }}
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
        className={`site-menu${open ? " is-open" : ""}`}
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
                >
                  {active && <span className="menu-link-dot" aria-hidden="true" />}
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
                  silentCloseRef.current = false;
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
