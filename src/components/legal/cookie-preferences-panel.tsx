"use client";
import { useState, useSyncExternalStore } from "react";

interface CookieConsentState {
  essential: true;
  externalMedia: boolean;
  updatedAt?: string;
}

const STORAGE_KEY = "lb:cookies";
const DEFAULT_PREFS: CookieConsentState = { essential: true, externalMedia: false };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedParsed: CookieConsentState = DEFAULT_PREFS;

function readConsent(): CookieConsentState {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_PREFS;
      return cachedParsed;
    }
    const data = JSON.parse(raw) as Partial<CookieConsentState>;
    cachedParsed = {
      essential: true,
      externalMedia: Boolean(data.externalMedia),
      updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : undefined,
    };
    return cachedParsed;
  } catch {
    return DEFAULT_PREFS;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function persistConsent(next: CookieConsentState) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  listeners.forEach((fn) => fn());
}

/**
 * Painel interativo e transparente de preferências de cookies e armazenamento local (/cookies).
 * Reflete estritamente as chaves reais usadas pelo site — sem rastreadores ocultos.
 */
export function CookiePreferencesPanel() {
  const saved = useSyncExternalStore(subscribe, readConsent, () => DEFAULT_PREFS);
  const [externalMedia, setExternalMedia] = useState<boolean | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const currentExternal = externalMedia ?? saved.externalMedia;

  const save = (mediaValue: boolean, msg: string) => {
    const next: CookieConsentState = {
      essential: true,
      externalMedia: mediaValue,
      updatedAt: new Date().toLocaleDateString("pt-BR"),
    };
    setExternalMedia(mediaValue);
    persistConsent(next);
    setStatusMessage(msg);
  };

  const clearAllLocalData = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("lb:motion");
      cachedRaw = null;
      cachedParsed = DEFAULT_PREFS;
      document.documentElement.dataset.motion = "full";
    } catch {
      // ignora restrições de modo privado
    }
    setExternalMedia(false);
    listeners.forEach((fn) => fn());
    setStatusMessage("Preferências locais (lb:cookies e lb:motion) removidas deste navegador.");
  };

  return (
    <section className="cookie-panel" aria-label="Central de preferências de cookies e armazenamento local">
      <div className="cookie-panel-head">
        <span className="legal-art-badge">CENTRAL DE PREFERÊNCIAS</span>
        <h2>Gerencie suas escolhas neste navegador</h2>
        <p>
          O site da LB CONNECT adota privacidade por padrão: não utilizamos cookies de publicidade, pixels de
          remarketing nem rastreamento comportamental entre sites.
        </p>
      </div>

      <div className="cookie-rows">
        <div className="cookie-row">
          <div className="cookie-row-info">
            <div className="cookie-row-title">
              <strong>Essenciais e funcionais (localStorage)</strong>
              <span className="cookie-badge-fixed">Sempre ativos</span>
            </div>
            <p>
              Guardam apenas a sua escolha de acessibilidade de animações (<code>lb:motion</code>) e o registro desta
              preferência (<code>lb:cookies</code>). Ficam apenas no seu dispositivo.
            </p>
          </div>
        </div>

        <div className="cookie-row">
          <div className="cookie-row-info">
            <div className="cookie-row-title">
              <strong>Mídia externa sob demanda (Google Maps)</strong>
            </div>
            <p>
              Autoriza o carregamento do mapa interativo incorporado na seção de localização quando você optar por
              abri-lo. Pode envolver cookies definidos pelo Google LLC.
            </p>
          </div>
          <label className="cookie-switch">
            <input
              type="checkbox"
              checked={currentExternal}
              onChange={(e) => {
                const checked = e.target.checked;
                setExternalMedia(checked);
                setStatusMessage("");
              }}
              aria-label="Autorizar mídia externa sob demanda (Google Maps)"
            />
            <span className="cookie-switch-track" aria-hidden="true" />
            <span className="cookie-switch-label">{currentExternal ? "Permitido" : "Bloqueado"}</span>
          </label>
        </div>

        <div className="cookie-row">
          <div className="cookie-row-info">
            <div className="cookie-row-title">
              <strong>Publicidade e rastreamento de terceiros</strong>
              <span className="cookie-badge-off">Não utilizados</span>
            </div>
            <p>
              Nenhum cookie de anúncios, perfilamento comercial ou venda de dados é instalado durante a sua visita.
            </p>
          </div>
        </div>
      </div>

      <div className="cookie-panel-actions">
        <button
          type="button"
          className="btn btn-dark"
          onClick={() => save(currentExternal, "Preferências salvas localmente neste navegador.")}
        >
          Salvar preferências
        </button>
        <button
          type="button"
          className="btn btn-ghost-dark"
          onClick={() => save(false, "Apenas recursos essenciais mantidos ativos.")}
        >
          Manter apenas essenciais
        </button>
        <button
          type="button"
          className="btn btn-ghost-dark"
          onClick={() => save(true, "Preferências salvas com mídia externa sob demanda autorizada.")}
        >
          Autorizar mapa sob demanda
        </button>
        <button type="button" className="cookie-reset-link" onClick={clearAllLocalData}>
          Limpar dados locais do site
        </button>
      </div>

      {statusMessage && (
        <p className="cookie-status" role="status" aria-live="polite">
          {statusMessage}
        </p>
      )}
    </section>
  );
}
