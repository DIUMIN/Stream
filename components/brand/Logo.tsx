export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <path
          d="M13 1.5l3.4 2 .1 4-3.5 2-3.5-2 .1-4 3.4-2z"
          fill="url(#lg)"
        />
        <path d="M13 12.5l3.4 2 .1 4-3.5 2-3.5-2 .1-4 3.4-2z" fill="url(#lg)" opacity="0.7" />
        <path d="M3.5 7l3.4 2 .1 4-3.5 2L0 15l.1-4L3.5 7z" fill="url(#lg)" opacity="0.55" />
        <path d="M22.5 7l3.4 2 .1 4-3.5 2L19 15l.1-4 3.4-2z" fill="url(#lg)" opacity="0.55" />
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="26" y2="26" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5ff3df" />
            <stop offset="1" stopColor="#2f7bff" />
          </linearGradient>
        </defs>
      </svg>
      <span className="text-[19px] font-semibold tracking-tight text-[var(--text)]">
        AVALIN
        <span className="ml-1.5 align-top text-[11px] font-normal tracking-widest text-[var(--text-muted)]">
          Stream
        </span>
      </span>
    </div>
  );
}
