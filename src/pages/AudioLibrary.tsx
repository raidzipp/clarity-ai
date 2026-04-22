import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, Wind, Music, Headphones } from "lucide-react";

export type Track = {
  id: string;
  title: string;
  subtitle: string;
  category: "telugu" | "breathing" | "reset" | "ambient";
  duration_seconds: number;
  mood: string[];
  color: string;
  description: string;
};

export const TRACKS: Track[] = [
  { id: "tg-calm-1",    title: "Veedu Vunna Aa Roju",   subtitle: "Telugu · calm",        category: "telugu",   duration_seconds: 240, mood: ["calm","fatigue"],   color: "hsl(var(--emotion-calm))",     description: "A soft Telugu melody to slow your breath." },
  { id: "tg-romantic-1",title: "Nuvvostanante",          subtitle: "Telugu · romantic",    category: "telugu",   duration_seconds: 270, mood: ["happy","calm"],     color: "hsl(var(--emotion-happy))",    description: "Warm, gentle, hopeful." },
  { id: "tg-energetic-1",title: "Ringa Ringa",           subtitle: "Telugu · energetic",   category: "telugu",   duration_seconds: 220, mood: ["happy","clarity"],  color: "hsl(var(--emotion-clarity))",  description: "Lift your mood, move your feet." },
  { id: "br-box",       title: "Box breathing · 4-4-4-4",subtitle: "Breathing · 3 min",   category: "breathing",duration_seconds: 180, mood: ["anxiety","stress"], color: "hsl(var(--emotion-calm))",     description: "Inhale 4, hold 4, exhale 4, hold 4. Settles your nervous system." },
  { id: "br-478",       title: "4-7-8 calm",             subtitle: "Breathing · 4 min",   category: "breathing",duration_seconds: 240, mood: ["anxiety","stress","fatigue"], color: "hsl(var(--emotion-calm))", description: "The fastest way to drop your shoulders." },
  { id: "rs-2min",      title: "2-minute reset",         subtitle: "Reset · guided",      category: "reset",    duration_seconds: 120, mood: ["confused","stress"],color: "hsl(var(--emotion-clarity))", description: "A short body-scan to come back to now." },
  { id: "rs-5min",      title: "5-minute landing",       subtitle: "Reset · guided",      category: "reset",    duration_seconds: 300, mood: ["fatigue","sadness"],color: "hsl(var(--emotion-clarity))", description: "Let the day land. Then decide what's next." },
  { id: "am-rain",      title: "Soft rain",              subtitle: "Ambient · 20 min",    category: "ambient",  duration_seconds: 1200,mood: ["calm","sadness"],   color: "hsl(var(--emotion-fatigue))",  description: "Steady rain, no music. Just space." },
  { id: "am-night",     title: "Night air",              subtitle: "Ambient · 20 min",    category: "ambient",  duration_seconds: 1200,mood: ["calm","fatigue"],   color: "hsl(var(--emotion-fatigue))",  description: "Crickets and distant wind." },
];

const CATS = [
  { id: "all",        label: "All",        icon: Headphones },
  { id: "telugu",     label: "Telugu",     icon: Music },
  { id: "breathing",  label: "Breathing",  icon: Wind },
  { id: "reset",      label: "Reset",      icon: Wind },
  { id: "ambient",    label: "Ambient",    icon: Headphones },
] as const;

export default function AudioLibrary() {
  const navigate = useNavigate();
  const [cat, setCat] = useState<string>("all");
  const list = cat === "all" ? TRACKS : TRACKS.filter(t => t.category === cat);

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-3">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Sound therapy</p>
      <h1 className="serif text-[34px] leading-tight mt-1">Library</h1>
      <p className="text-muted-foreground text-sm mt-1">Music, breathing, and short resets — by mood.</p>

      {/* Categories */}
      <div className="mt-5 flex gap-2 overflow-x-auto -mx-5 px-5 pb-1 no-scrollbar">
        {CATS.map(c => {
          const Icon = c.icon;
          const active = cat === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setCat(c.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
                active ? "bg-primary text-primary-foreground" : "bg-surface-elevated text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {c.label}
            </button>
          );
        })}
      </div>

      {/* Featured */}
      {cat === "all" && (
        <section className="mt-5 rounded-3xl p-5 bg-gradient-clarity text-primary-foreground shadow-glow">
          <div className="text-[11px] uppercase tracking-[0.22em] opacity-80">For you now</div>
          <div className="serif text-2xl mt-1.5">{TRACKS[5].title}</div>
          <p className="text-xs opacity-85 mt-1.5 leading-relaxed">{TRACKS[5].description}</p>
          <button
            onClick={() => navigate(`/audio/${TRACKS[5].id}`)}
            className="mt-4 inline-flex items-center gap-2 bg-background/15 backdrop-blur rounded-full px-4 py-2 text-sm font-medium hover:bg-background/25 transition-colors"
          >
            <Play className="w-3.5 h-3.5" fill="currentColor" /> Play now
          </button>
        </section>
      )}

      {/* List */}
      <div className="mt-5 space-y-2.5">
        {list.map(t => (
          <button
            key={t.id}
            onClick={() => navigate(`/audio/${t.id}`)}
            className="w-full text-left flex items-center gap-3 rounded-2xl bg-card border border-border/60 p-3.5 hover:border-primary/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl shrink-0 grid place-items-center" style={{ background: `${t.color}` }}>
              <Play className="w-4 h-4 text-primary-foreground" fill="currentColor" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="serif text-base leading-tight">{t.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{t.subtitle}</div>
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">
              {Math.floor(t.duration_seconds / 60)}:{String(t.duration_seconds % 60).padStart(2, "0")}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
