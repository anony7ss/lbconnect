"use client";
import { brand } from "@/config/brand";
import { useInquiry } from "@/providers/inquiry-provider";
import { WhatsAppIcon } from "@/components/ui/icons";

export function InquiryButton({
  title,
  message,
  label,
  className = "btn btn-dark",
}: {
  title: string;
  message: string;
  label: string;
  className?: string;
}) {
  const { openInquiry } = useInquiry();
  return (
    <button
      type="button"
      className={className}
      onClick={() => openInquiry({ title, message: message || `Olá, ${brand.name}!` })}
    >
      <WhatsAppIcon className="icon icon-sm" />
      <span>{label}</span>
    </button>
  );
}
