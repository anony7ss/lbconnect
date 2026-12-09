import { isChristmasMode } from "@/config/brand";

const ITEMS = [
  "IPHONES NOVOS",
  "SEMINOVOS SELECIONADOS",
  "PRODUTOS APPLE",
  "ASSISTÊNCIA TÉCNICA",
  "DESDE 2019",
  "PORTO ALEGRE",
] as const;

/**
 * Faixa contínua estilo Sushi Marquee + Brasa FlavorStrip em alto contraste P&B.
 * No modo Natal (NEXT_PUBLIC_CHRISTMAS_MODE), alterna pontos festivos sutis sem alterar os textos.
 */
export function MarqueeStrip() {
  return (
    <div
      className="marquee"
      data-nav="light"
      data-theme-color="#0A0A0A"
      aria-label="iPhones novos, seminovos, produtos Apple e assistência técnica em Porto Alegre desde 2019"
    >
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="marquee-group" aria-hidden={copy > 0}>
            {ITEMS.map((label, idx) => (
              <span key={`${copy}-${label}`} className="marquee-item">
                {label}
                <i
                  className={`marquee-dot${isChristmasMode ? ` marquee-dot-xmas-${idx % 3}` : ""}`}
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
