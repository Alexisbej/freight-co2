import type { ModeId } from "~/lib/emissions";

/** Simple line icons, decorative: the mode name is always written next to them. */
export function ModeIcon({ mode, className = "size-5" }: { mode: ModeId; className?: string }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (mode) {
    case "rail":
      return (
        <svg {...common}>
          <rect x="5" y="3" width="14" height="13" rx="3" />
          <path d="M5 10h14M9 20l-2 2M15 20l2 2M8 16l-1 4h10l-1-4" />
          <circle cx="9" cy="13" r=".6" fill="currentColor" />
          <circle cx="15" cy="13" r=".6" fill="currentColor" />
        </svg>
      );
    case "road":
      return (
        <svg {...common}>
          <path d="M2 6h11v10H2zM13 9h4l4 4v3h-8z" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="17" cy="18" r="2" />
        </svg>
      );
    case "air":
      return (
        <svg {...common}>
          <path d="M10.5 12 3 9.5V8l8 1.5V5a1.5 1.5 0 0 1 3 0v4.5L22 8v1.5L14.5 12 14 17l2.5 2v1.5L12.5 19l-4 1.5V19l2.5-2z" />
        </svg>
      );
  }
}

export const MODE_STYLE: Record<ModeId, { fill: string; soft: string; text: string }> = {
  rail: { fill: "bg-emerald-600", soft: "bg-emerald-50", text: "text-emerald-800" },
  road: { fill: "bg-amber-600", soft: "bg-amber-50", text: "text-amber-800" },
  air: { fill: "bg-rose-600", soft: "bg-rose-50", text: "text-rose-800" },
};
