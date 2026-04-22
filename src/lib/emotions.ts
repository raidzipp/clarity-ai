export const EMOTION_META: Record<string, { label: string; color: string; cssVar: string }> = {
  calm:     { label: "Calm",     color: "hsl(var(--emotion-calm))",     cssVar: "--emotion-calm" },
  clarity:  { label: "Clarity",  color: "hsl(var(--emotion-clarity))",  cssVar: "--emotion-clarity" },
  stress:   { label: "Stress",   color: "hsl(var(--emotion-stress))",   cssVar: "--emotion-stress" },
  anxiety:  { label: "Anxiety",  color: "hsl(var(--emotion-anxiety))",  cssVar: "--emotion-anxiety" },
  happy:    { label: "Happy",    color: "hsl(var(--emotion-happy))",    cssVar: "--emotion-happy" },
  confused: { label: "Confused", color: "hsl(var(--emotion-confused))", cssVar: "--emotion-confused" },
  fatigue:  { label: "Tired",    color: "hsl(var(--emotion-fatigue))",  cssVar: "--emotion-fatigue" },
  sadness:  { label: "Sad",      color: "hsl(var(--emotion-calm))",     cssVar: "--emotion-calm" },
  anger:    { label: "Angry",    color: "hsl(var(--emotion-stress))",   cssVar: "--emotion-stress" },
};

export function emotionMeta(e?: string | null) {
  if (!e) return { label: "—", color: "hsl(var(--muted-foreground))", cssVar: "--muted-foreground" };
  return EMOTION_META[e] ?? { label: e, color: "hsl(var(--muted-foreground))", cssVar: "--muted-foreground" };
}

export function clarityBand(score: number): { label: string; tone: string } {
  if (score < 40) return { label: "Overthinking", tone: "hsl(var(--emotion-stress))" };
  if (score < 70) return { label: "Settling", tone: "hsl(var(--emotion-anxiety))" };
  return { label: "Clear", tone: "hsl(var(--emotion-clarity))" };
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "It's late";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  if (h < 22) return "Good evening";
  return "Late night thoughts";
}
