"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { genreInfo } from "@/lib/types";
import type { Palette } from "@/lib/color";

/* ------------------------------------------------------------------ icons */

type IconProps = { size?: number; className?: string; strokeWidth?: number };

function Svg({
  children,
  size = 20,
  className,
  strokeWidth = 1.6,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconLibrary(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4" y="4" width="6" height="6" rx="1.4" />
      <rect x="14" y="4" width="6" height="6" rx="1.4" />
      <rect x="4" y="14" width="6" height="6" rx="1.4" />
      <rect x="14" y="14" width="6" height="6" rx="1.4" />
    </Svg>
  );
}

export function IconSeries(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 19V6.5A1.5 1.5 0 0 1 5.5 5H8v14H5.5A1.5 1.5 0 0 1 4 19Z" />
      <path d="M9.5 19V4.6c0-.7.5-1.2 1.2-1.3l2.3-.3L15 19H9.5Z" />
      <path d="M16.4 19 14.8 5.2l2.4-.4c.8-.1 1.5.4 1.6 1.2L20 19h-3.6Z" />
      <path d="M3.5 19h17" />
    </Svg>
  );
}

export function IconCalendar(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.6" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
    </Svg>
  );
}

export function IconChart(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8 16v-4.5M12.5 16V7M17 16v-7.5" />
    </Svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Svg>
  );
}

export function IconClose(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function IconEdit(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z" />
      <path d="m13.5 6.5 4 4" />
    </Svg>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h16M9 7V5.2c0-.7.5-1.2 1.2-1.2h3.6c.7 0 1.2.5 1.2 1.2V7" />
      <path d="M6 7l1 12c0 .9.7 1.5 1.5 1.5h7c.8 0 1.5-.6 1.5-1.5l1-12" />
      <path d="M10.5 11v6M13.5 11v6" />
    </Svg>
  );
}

export function IconHeart(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 20.2S3.8 15.4 3.8 9.9A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8.2 2.6c0 5.5-8.2 10.3-8.2 10.3Z" />
    </Svg>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
      <path d="M4.5 17.5v1.8c0 .9.7 1.7 1.7 1.7h11.6c1 0 1.7-.8 1.7-1.7v-1.8" />
    </Svg>
  );
}

export function IconFilter(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 6h16M7 12h10M10 18h4" />
    </Svg>
  );
}

export function IconChevron(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 9.5 6 6 6-6" />
    </Svg>
  );
}

export function IconCamera(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8.5h2.6L8.2 6h7.6l1.6 2.5H20a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.5" r="3.2" />
    </Svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Svg>
  );
}

export function IconInfo(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8v.4" />
    </Svg>
  );
}

export function IconSparkle(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5c.9 4 2.6 5.7 6.5 6.5-3.9.8-5.6 2.5-6.5 6.5-.9-4-2.6-5.7-6.5-6.5 3.9-.8 5.6-2.5 6.5-6.5Z" />
      <path d="M18 16.5c.4 1.6 1.1 2.3 2.7 2.7-1.6.4-2.3 1.1-2.7 2.7-.4-1.6-1.1-2.3-2.7-2.7 1.6-.4 2.3-1.1 2.7-2.7Z" />
    </Svg>
  );
}

export function IconUser(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8.2" r="3.6" />
      <path d="M5 20c.6-3.4 3.4-5.4 7-5.4s6.4 2 7 5.4" />
    </Svg>
  );
}

/* ---------------------------------------------------------------- emojis */

export function EmojiMeter({
  value,
  emoji,
  size = 14,
  max = 5,
  className,
  dim = true,
}: {
  value: number;
  emoji: string;
  size?: number;
  max?: number;
  className?: string;
  dim?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-[1px] leading-none", className)}>
      {Array.from({ length: max }).map((_, index) => (
        <span
          key={index}
          style={{ fontSize: size }}
          className={dim && index >= value ? "dim-emoji" : undefined}
        >
          {emoji}
        </span>
      ))}
    </span>
  );
}

export function Stars({ value, size = 15, className }: { value: number; size?: number; className?: string }) {
  return <EmojiMeter value={value} emoji="⭐" size={size} className={className} />;
}

export function EmojiPicker({
  label,
  hint,
  value,
  emoji,
  onChange,
  activeEmoji,
  disabled,
}: {
  label: string;
  hint?: string;
  value: number;
  emoji: string;
  onChange: (value: number) => void;
  activeEmoji?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="field-label mb-0">{label}</span>
        {hint ? <span className="text-[11.5px] text-ink-soft/94">{hint}</span> : null}
      </div>
      <div className="mt-1 flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => {
          const next = index + 1;
          const filled = next <= value;
          return (
            <button
              key={next}
              type="button"
              disabled={disabled}
              onClick={() => onChange(value === next ? next - 1 : next)}
              className="rating-btn"
              aria-label={`${label}: ${next} z 5`}
              aria-pressed={filled}
            >
              <span
                style={{ fontSize: 24 }}
                className={cn("block leading-none", filled ? "" : "dim-emoji")}
              >
                {filled ? (activeEmoji ?? emoji) : emoji}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onChange(0)}
          className="ml-auto rounded-full px-2 py-1 text-[12px] text-ink-soft/94 underline decoration-dotted"
        >
          vymazat
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ chips */

export function GenreChip({
  id,
  small,
  className,
}: {
  id: string;
  small?: boolean;
  className?: string;
}) {
  const info = genreInfo(id);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium shadow-[0_1px_2px_rgba(60,30,10,0.18)]",
        small ? "px-2 py-[2px] text-[11px]" : "px-2.5 py-[3px] text-[12px]",
        className,
      )}
      style={{ backgroundColor: info.bg, color: info.text }}
    >
      <span aria-hidden="true">{info.icon}</span>
      {info.label}
    </span>
  );
}

export function GenreToggle({
  id,
  active,
  onToggle,
}: {
  id: string;
  active: boolean;
  onToggle: () => void;
}) {
  const info = genreInfo(id);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cn(
        "btn rounded-full px-2.5 py-1.5 text-[12px] font-medium",
        active ? "shadow-[0_2px_6px_rgba(60,30,10,0.28)]" : "opacity-75",
      )}
      style={{
        backgroundColor: info.bg,
        color: info.text,
        borderColor: active ? "rgba(255,255,255,0.75)" : "transparent",
        borderWidth: 2,
      }}
    >
      <span aria-hidden="true">{info.icon}</span>
      {info.label}
      {active ? <IconCheck size={12} /> : null}
    </button>
  );
}

/* --------------------------------------------------------------- controls */

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  tone = "wine",
  size = "md",
  ariaLabel,
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  tone?: "wine" | "cream";
  size?: "sm" | "md";
  ariaLabel?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex gap-1 rounded-full p-1",
        tone === "wine"
          ? "border border-gold/30 bg-wine-dark/45"
          : "border border-cream-line bg-cream-deep/70",
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "btn flex-1 whitespace-nowrap rounded-full",
              size === "sm" ? "px-2 py-1 text-[12.5px]" : "px-3 py-1.5 text-[12.5px]",
              active
                ? tone === "wine"
                  ? "bg-gradient-to-b from-[#f0d9a0] to-[#d3ab58] text-[#16351f] shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
                  : "bg-gradient-to-b from-[#2a5c40] to-[#123826] text-gold-soft"
                : tone === "wine"
                  ? "text-gold-soft/84"
                  : "text-ink-soft/94",
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className="flex w-full items-center gap-3 rounded-2xl border border-cream-line bg-white/70 px-3 py-2.5 text-left transition-colors active:brightness-105"
    >
      <span className="flex-1">
        <span className="block text-[13px] font-medium text-ink">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-[12px] leading-snug text-ink-soft/96">{description}</span>
        ) : null}
      </span>
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
          checked
            ? "border-[#9c7423] bg-gradient-to-b from-[#e6c47b] to-[#c49a3f]"
            : "border-cream-line bg-[#efe2cd]",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all",
            checked ? "left-[22px]" : "left-0.5",
          )}
          style={{ width: 18, height: 18 }}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ sheet */

export function Sheet({
  open,
  onClose,
  title,
  eyebrow,
  palette,
  children,
  footer,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  eyebrow?: string;
  palette?: Palette;
  children: ReactNode;
  footer?: ReactNode;
  labelledBy?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const style = {
    "--amb-1": palette?.light ?? "#8e6a44",
    "--amb-2": palette?.dark ?? "#0a1c13",
  } as CSSProperties;

  return (
    <div
      className="sheet-backdrop ambient-backdrop"
      style={style}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy ?? "sheet-title"}
        className="sheet-panel"
      >
        <div
          className="relative shrink-0 px-4 pb-3 pt-4 text-gold-soft"
          style={{
            background: `linear-gradient(165deg, ${palette?.dominant ?? "#245139"} 0%, ${
              palette?.dark ?? "#0d2418"
            } 100%)`,
          }}
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              {eyebrow ? (
                <p className="eyebrow mb-0.5 text-[10.5px] text-[#ffeecb]/75">{eyebrow}</p>
              ) : null}
              <h2
                id={labelledBy ?? "sheet-title"}
                className="font-display text-[23px] leading-tight font-semibold text-[#fff3d6]"
              >
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Zavřít"
              className="icon-btn mt-0.5 border border-[#ffeecb]/35 bg-black/15 text-[#ffeecb]"
            >
              <IconClose size={18} />
            </button>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#f0d9a0]/60 to-transparent" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-cream px-4 pb-6 pt-4">
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 border-t border-cream-line bg-[#f8eeda] px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ misc */

export function StatTile({
  label,
  value,
  hint,
  icon,
  tone = "cream",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "cream" | "wine";
}) {
  const wine = tone === "wine";
  return (
    <div
      className={cn(
        "rounded-2xl px-3 py-2.5",
        wine
          ? "border border-gold/35 bg-gradient-to-br from-[#245139] to-[#0d2418] text-gold-soft"
          : "border border-cream-line bg-gradient-to-b from-white/85 to-cream-deep/80 text-ink",
      )}
    >
      <div className="flex items-center gap-1.5">
        {icon ? (
          <span className={wine ? "text-gold" : "text-[#a9822f]"}>{icon}</span>
        ) : null}
        <span
          className={cn(
            "text-[10.5px] font-medium uppercase tracking-[0.16em]",
            wine ? "text-gold-soft/89" : "text-ink-soft/89",
          )}
        >
          {label}
        </span>
      </div>
      <p
        className={cn(
          "font-display mt-0.5 text-[22px] leading-none font-semibold",
          wine ? "text-[#f7e3b0]" : "text-[#1e3d2b]",
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className={cn("mt-1 text-[11px]", wine ? "text-gold-soft/79" : "text-ink-soft/89")}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  text,
  icon,
  action,
}: {
  title: string;
  text: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card-cream flex flex-col items-center gap-2 px-5 py-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#dcc49a] bg-[#fbf0dc] text-[#a9822f]">
        {icon ?? <IconSparkle size={24} />}
      </div>
      <h3 className="font-display text-[19px] font-semibold text-[#1e3d2b]">{title}</h3>
      <p className="max-w-[300px] text-[12.5px] leading-relaxed text-ink-soft">{text}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Toast({ message, tone = "ok" }: { message: string; tone?: "ok" | "err" }) {
  return (
    <div className="toast flex items-center gap-2" role="status" aria-live="polite">
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full text-white",
          tone === "ok" ? "bg-[#6d8c4a]" : "bg-[#a53a2a]",
        )}
      >
        {tone === "ok" ? <IconCheck size={12} strokeWidth={2.4} /> : <IconClose size={12} />}
      </span>
      {message}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  right,
}: {
  eyebrow?: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-2 flex items-end justify-between gap-2">
      <div>
        {eyebrow ? <p className="eyebrow text-[10px] text-gold-soft/79">{eyebrow}</p> : null}
        <h2 className="font-display text-[21px] leading-tight font-semibold title-gold">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={cn("ornament-rule", className)} aria-hidden="true">
      <span className="text-[12px]">✦</span>
    </div>
  );
}
