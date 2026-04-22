import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { emotionMeta } from "@/lib/emotions";
import { ArrowLeft, TrendingUp, Flame, Moon, Sun, Briefcase } from "lucide-react";

type Session = { id: string; emotion: string | null; clarity_score: number | null; created_at: string; raw_input: string };

const HOUR_BUCKETS = [
  { label: "Morning", icon: Sun,   range: [5, 12] },
  { label: "Day",     icon: Briefcase, range: [12, 18] },
  { label: "Evening", icon: Moon,  range: [18, 23] },
  { label: "Late night", icon: Moon, range: [23, 5] },
];

export default function Insights() {
  const [rows, setRows] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from("clarity_sessions")
        .select("id, emotion, clarity_score, created_at, raw_input")
        .gte("created_at", since)
        .order("created_at", { ascending: false });
      setRows((data as Session[]) ?? []);
      setLoading(false);
    })();
  }, []);

  // Aggregate by emotion
  const emotionCount: Record<string, number> = {};
  rows.forEach(r => { if (r.emotion) emotionCount[r.emotion] = (emotionCount[r.emotion] ?? 0) + 1; });
  const topEmotions = Object.entries(emotionCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Hour buckets
  const bucketCounts = HOUR_BUCKETS.map(b => {
    const count = rows.filter(r => {
      const h = new Date(r.created_at).getHours();
      const [s, e] = b.range;
      return s < e ? (h >= s && h < e) : (h >= s || h < e);
    }).length;
    return { ...b, count };
  });
  const peakBucket = bucketCounts.reduce((a, b) => b.count > a.count ? b : a, bucketCounts[0]);

  const avgScore = rows.length ? Math.round(rows.reduce((a, r) => a + (r.clarity_score ?? 0), 0) / rows.length) : 0;

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-3">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Last 30 days</p>
      <h1 className="serif text-[36px] leading-tight mt-1">Patterns</h1>
      <p className="text-muted-foreground text-sm mt-1">What your mind has been doing.</p>

      {loading ? (
        <div className="mt-8 space-y-3">
          {[0,1,2].map(i => <div key={i} className="h-28 rounded-2xl bg-surface-elevated/60 animate-shimmer" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-12 text-center glass rounded-3xl p-8">
          <TrendingUp className="w-7 h-7 mx-auto text-primary opacity-60" />
          <p className="serif text-xl mt-4">Not enough data yet.</p>
          <p className="text-muted-foreground mt-1.5 text-sm">Add a few reflections and patterns will surface.</p>
        </div>
      ) : (
        <>
          {/* Stat row */}
          <section className="mt-6 grid grid-cols-3 gap-2.5 animate-float-up">
            <div className="rounded-2xl bg-card border border-border/60 p-3.5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sessions</div>
              <div className="serif text-2xl mt-1 tabular-nums">{rows.length}</div>
            </div>
            <div className="rounded-2xl bg-card border border-border/60 p-3.5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Avg clarity</div>
              <div className="serif text-2xl mt-1 tabular-nums">{avgScore}</div>
            </div>
            <div className="rounded-2xl bg-card border border-border/60 p-3.5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Peak</div>
              <div className="serif text-base mt-1.5 leading-tight">{peakBucket.label}</div>
            </div>
          </section>

          {/* Top emotions */}
          <section className="mt-5 rounded-3xl bg-card border border-border/60 p-5 animate-float-up" style={{ animationDelay: "0.05s" }}>
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-primary" />
              <span className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Top emotions</span>
            </div>
            <div className="mt-4 space-y-2.5">
              {topEmotions.map(([id, count]) => {
                const m = emotionMeta(id);
                const pct = Math.round((count / rows.length) * 100);
                return (
                  <Link key={id} to={`/insights/trigger/${id}`} className="block group">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                      <span>{m.label}</span>
                      <span className="ml-auto text-xs text-muted-foreground tabular-nums">{count} · {pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-surface-elevated overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: m.color }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* When it happens */}
          <section className="mt-5 rounded-3xl bg-card border border-border/60 p-5 animate-float-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-primary" />
              <span className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">When it happens</span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {bucketCounts.map(b => {
                const Icon = b.icon;
                const isPeak = b.label === peakBucket.label && b.count > 0;
                return (
                  <div key={b.label} className={`rounded-2xl p-3 text-center transition-colors ${isPeak ? "bg-surface-glow border border-primary/30" : "bg-surface-elevated"}`}>
                    <Icon className={`w-4 h-4 mx-auto ${isPeak ? "text-primary" : "text-muted-foreground"}`} />
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1.5">{b.label}</div>
                    <div className="serif text-lg mt-0.5 tabular-nums">{b.count}</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Insight cards */}
          <section className="mt-5 rounded-3xl bg-surface-glow border border-primary/20 p-5 animate-float-up" style={{ animationDelay: "0.15s" }}>
            <div className="text-[11px] uppercase tracking-[0.22em] text-primary">Insight</div>
            <p className="serif text-lg mt-2 leading-snug text-pretty">
              {peakBucket.label === "Late night"
                ? "Your mind tends to spiral late at night. Consider a wind-down ritual before bed."
                : peakBucket.label === "Morning"
                ? "You process most in the mornings. A 5-minute brain dump on waking could help."
                : peakBucket.label === "Day"
                ? "Daytime is when most thoughts surface — try a midday 2-minute reset."
                : "Evenings are heavy for you. A short walk after dinner may unlock relief."}
            </p>
            <Link to="/reset" className="inline-block mt-3 text-sm text-primary hover:underline">Try a 2-min reset →</Link>
          </section>
        </>
      )}
    </div>
  );
}
