"use client";
import { useEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { lockScroll } from "@/lib/gsap";
import { CheckIcon, CloseIcon, CopyIcon, ShareIcon } from "@/components/ui/icons";

interface BioShareDialogProps {
  open: boolean;
  shareUrl: string;
  onClose: () => void;
}

/**
 * Dialog nativo de compartilhamento da página /bio (padrão Preto Puro #0A0A0A):
 * - QR Code ISO/IEC 18004 gerado 100% localmente sob demanda
 * - Copiar link com 1 clique
 * - Botão direto para compartilhar nos aplicativos (Web Share nativo)
 */
export function BioShareDialog({ open, shareUrl, onClose }: BioShareDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [nativeFeedback, setNativeFeedback] = useState("");

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;

    if (open) {
      if (!el.open) {
        el.showModal();
        window.dispatchEvent(new Event("lb:dialog-open"));
      }
      lockScroll(true);

      let active = true;
      if (shareUrl) {
        import("qrcode")
          .then((QRCode) =>
            QRCode.toDataURL(shareUrl, {
              width: 440,
              margin: 2,
              errorCorrectionLevel: "M",
              color: { dark: "#0A0A0A", light: "#FFFFFF" },
            }),
          )
          .then((dataUrl) => {
            if (active) setQrDataUrl(dataUrl);
          })
          .catch(() => {
            if (active) setQrDataUrl("");
          });
      }

      return () => {
        active = false;
        lockScroll(false);
      };
    } else if (el.open) {
      el.close();
    }
  }, [open, shareUrl]);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${brand.name} — Links Oficiais`,
          text: `${brand.name} · ${brand.slogan}`,
          url: shareUrl,
        });
        return;
      } catch {
        return;
      }
    }
    await handleCopy();
    setNativeFeedback("Link copiado — cole no aplicativo desejado.");
    window.setTimeout(() => setNativeFeedback(""), 2600);
  };

  return (
    <dialog
      ref={dialogRef}
      className="inquiry-dialog bio-share-dialog"
      aria-labelledby="bio-share-title"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <div className="inquiry-card bio-share-card">
          <div className="inquiry-head">
            <h2 id="bio-share-title">Compartilhar {brand.name}</h2>
            <button type="button" className="inquiry-close" aria-label="Fechar compartilhamento" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>

          <div className="bio-qr-wrap">
            <div className="bio-qr-frame">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR Code para abrir ${shareUrl}`}
                  width={200}
                  height={200}
                  className="bio-qr-img"
                />
              ) : (
                <div className="bio-qr-loading" aria-hidden="true" />
              )}
            </div>
            <p className="bio-qr-caption">Aponte a câmera do celular para ler o QR Code</p>
          </div>

          <div className="bio-copy-row">
            <span className="bio-copy-url" title={shareUrl}>
              {shareUrl}
            </span>
            <button type="button" className="bio-copy-btn" onClick={handleCopy}>
              {copied ? <CheckIcon className="icon icon-sm" /> : <CopyIcon className="icon icon-sm" />}
              <span>{copied ? "Copiado" : "Copiar"}</span>
            </button>
          </div>

          <div className="bio-share-primary">
            <button type="button" className="btn btn-light bio-share-native-btn" onClick={handleNativeShare}>
              <ShareIcon className="icon icon-sm" /> Compartilhar em aplicativos
            </button>
            {nativeFeedback && (
              <p className="bio-share-feedback" role="status">
                {nativeFeedback}
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
