"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { brand, buildWhatsAppUrl, hasWhatsApp } from "@/config/brand";
import { lockScroll } from "@/lib/gsap";
import { ArrowUpRight, CheckIcon, CloseIcon, CopyIcon, MapPin, WhatsAppIcon } from "@/components/ui/icons";

interface InquiryRequest {
  title: string;
  message: string;
}

interface InquiryContextValue {
  openInquiry: (req: InquiryRequest) => void;
}

const InquiryCtx = createContext<InquiryContextValue>({ openInquiry: () => {} });

export function useInquiry() {
  return useContext(InquiryCtx);
}

/**
 * Canal de consulta:
 * - Com NEXT_PUBLIC_WHATSAPP_NUMBER configurado: abre https://wa.me/... diretamente.
 * - Sem número configurado ainda: abre diálogo limpo com mensagem pronta para copiar + endereço real.
 */
export function InquiryProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<InquiryRequest | null>(null);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openInquiry = useCallback((req: InquiryRequest) => {
    const waUrl = buildWhatsAppUrl(req.message);
    if (waUrl) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setCopied(false);
    setRequest(req);
  }, []);

  const close = useCallback(() => {
    setRequest(null);
  }, []);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (request) {
      if (!el.open) {
        el.showModal();
        window.dispatchEvent(new Event("lb:dialog-open"));
      }
      lockScroll(true);
      return () => {
        lockScroll(false);
      };
    } else if (el.open) {
      el.close();
    }
  }, [request]);

  const handleCopy = async () => {
    if (!request) return;
    try {
      await navigator.clipboard.writeText(request.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <InquiryCtx.Provider value={{ openInquiry }}>
      {children}
      <dialog
        ref={dialogRef}
        className="inquiry-dialog"
        aria-labelledby="inquiry-dialog-title"
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {request && (
          <div className="inquiry-card">
            <div className="inquiry-head">
              <h2 id="inquiry-dialog-title">{request.title}</h2>
              <button type="button" className="inquiry-close" aria-label="Fechar janela de consulta" onClick={close}>
                <CloseIcon />
              </button>
            </div>

            <div className="inquiry-body">
              <p className="inquiry-note">
                {hasWhatsApp
                  ? "Envie sua mensagem diretamente pelo WhatsApp oficial da LB CONNECT:"
                  : "Sua mensagem já está pronta. Assim que o WhatsApp oficial for conectado em produção, este botão abrirá a conversa diretamente."}
              </p>

              <div className="inquiry-preview">
                <span className="inquiry-preview-label">Mensagem preparada</span>
                <p>{request.message}</p>
              </div>

              <div className="inquiry-actions">
                <button type="button" className="btn btn-light" onClick={handleCopy}>
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  {copied ? "Mensagem copiada" : "Copiar mensagem"}
                </button>
                <a
                  href={brand.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost-light"
                >
                  <MapPin /> Traçar rota <ArrowUpRight className="icon icon-sm" />
                </a>
              </div>

              <div className="inquiry-store">
                <WhatsAppIcon className="icon icon-sm" />
                <span>
                  Atendimento presencial em <strong>{brand.fullAddress}</strong> · Desde {brand.foundedYear}.
                </span>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </InquiryCtx.Provider>
  );
}
