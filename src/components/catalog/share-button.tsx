"use client";
import { useState } from "react";
import { CheckIcon, ShareIcon } from "@/components/ui/icons";

interface ShareButtonProps {
  title: string;
  text: string;
  className?: string;
}

export function ShareButton({ title, text, className = "btn btn-ghost-dark" }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // usuário cancelou ou desktop fallback
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" className={className} onClick={handleShare}>
      {copied ? <CheckIcon className="icon icon-sm" /> : <ShareIcon className="icon icon-sm" />}
      <span>{copied ? "Link copiado" : "Compartilhar"}</span>
    </button>
  );
}
