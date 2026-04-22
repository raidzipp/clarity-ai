export function LogoMark({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cl-grad" x1="0" y1="0" x2="40" y2="40">
          <stop offset="0%" stopColor="hsl(var(--primary-glow))" />
          <stop offset="100%" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" stroke="url(#cl-grad)" strokeWidth="1.5" opacity="0.4" />
      <circle cx="20" cy="20" r="11" stroke="url(#cl-grad)" strokeWidth="1.5" opacity="0.7" />
      <circle cx="20" cy="20" r="4" fill="url(#cl-grad)" />
    </svg>
  );
}

export function LogoWord({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className="w-7 h-7" />
      <span className="serif text-2xl tracking-tight">Clarity</span>
    </div>
  );
}
