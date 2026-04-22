import { clarityBand } from "@/lib/emotions";

export function ClarityMeter({ score, size = 220 }: { score: number; size?: number }) {
  const safe = Math.max(0, Math.min(100, score));
  const band = clarityBand(safe);
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75; // 270deg arc
  const offset = arc * (1 - safe / 100);

  return (
    <div className="relative inline-flex flex-col items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[135deg]">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke="hsl(var(--border))"
          strokeWidth={8}
          fill="none"
          strokeDasharray={`${arc} ${circumference}`}
          strokeLinecap="round"
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={band.tone}
          strokeWidth={8}
          fill="none"
          strokeDasharray={`${arc - offset} ${circumference}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.2s var(--transition-emotion), stroke 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="serif text-6xl leading-none tabular-nums">{safe}</span>
        <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-2">Clarity</span>
        <span className="text-sm mt-1" style={{ color: band.tone }}>{band.label}</span>
      </div>
    </div>
  );
}
