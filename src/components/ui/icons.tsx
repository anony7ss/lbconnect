import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowRight({ className = "icon arrow-move", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <path d="M4 10h12" />
      <path d="m11 5 5 5-5 5" />
    </svg>
  );
}

export function ArrowUpRight({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <path d="M6 14 14 6" />
      <path d="M7.5 6H14v6.5" />
    </svg>
  );
}

export function MapPin({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <path d="M10 17.5s6-4.7 6-9.5a6 6 0 1 0-12 0c0 4.8 6 9.5 6 9.5Z" />
      <circle cx="10" cy="8" r="2.2" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <path d="M16.6 9.8a6.6 6.6 0 0 1-9.7 5.8L3.4 16.6l1-3.3a6.6 6.6 0 1 1 12.2-3.5Z" />
      <path d="M7.8 7.6c.2-.3.5-.3.7-.1l.8 1c.2.2.1.5 0 .7l-.4.5c.4.8 1.1 1.4 1.9 1.8l.5-.4c.2-.2.5-.2.7 0l1 .7c.2.2.2.5.1.8-.3.6-1 1-1.7.9-1.9-.2-4.2-2.4-4.5-4.4-.1-.7.3-1.3.9-1.5Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <rect x="3" y="3" width="14" height="14" rx="4" />
      <circle cx="10" cy="10" r="3.2" />
      <circle cx="14.2" cy="5.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ShareIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <circle cx="14.5" cy="4.5" r="2.2" />
      <circle cx="5.5" cy="10" r="2.2" />
      <circle cx="14.5" cy="15.5" r="2.2" />
      <path d="m7.5 11.2 5 3.1M12.5 5.7l-5 3.1" />
    </svg>
  );
}

export function CheckIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}

export function SearchIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.2 13.2 3.8 3.8" />
    </svg>
  );
}

export function CloseIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <path d="M5 5 15 15M15 5 5 15" />
    </svg>
  );
}

export function CopyIcon({ className = "icon", ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
      <rect x="7" y="7" width="9.5" height="9.5" rx="1.5" />
      <path d="M4.5 13H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5h7.5A1.5 1.5 0 0 1 13 4v.5" />
    </svg>
  );
}
