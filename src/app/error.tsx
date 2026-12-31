"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="app-bg">
      <div className="app-shell flex min-h-[80dvh] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <p className="eyebrow">Barunky Knižní Archív</p>
        <h1 className="font-display title-gold text-[24px] leading-tight font-semibold">
          Tady se něco zaseklo
        </h1>
        <p className="max-w-[320px] text-[13px] leading-relaxed text-gold-soft/90">
          Knížky jsou v bezpečí, nic se neztratilo. Zkus stránku načíst znovu – obvykle to stačí.
        </p>
        <div className="mt-1 flex gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-gold px-4 py-2 text-[13px]"
          >
            Načíst znovu
          </button>
          <button type="button" onClick={() => reset()} className="btn btn-quiet px-4 py-2 text-[13px]">
            Zkusit znovu
          </button>
        </div>
      </div>
    </div>
  );
}
