import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ClarityMeter } from "@/components/ClarityMeter";
import { greeting, emotionMeta, clarityBand } from "@/lib/emotions";
import { Mic, Type, Sparkles, ArrowUpRight, TrendingUp, BarChart3, Headphones, Wind, CheckSquare, Calendar } from "lucide-react";

type RecentSession = {
  id: string;
  emotion: string | null;
  clarity_score: number | null;
  created_at: string;
  suggestion: any;
  validation: string | null;
};

export default function Dashboard() {
  const { profile, refreshProfile } = useAuth();
  const [recent, setRecent] = useState<RecentSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshProfile();
    (async () => {
      const { data } = await supabase
        .from("clarity_sessions")
        .select("id, emotion, clarity_score, created_at, suggestion, validation")
        .order("created_at", { ascending: false })
        .limit(7);
      setRecent((data as RecentSession[]) ?? []);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lastSession = recent[0];
  const lastEmotion = emotionMeta(lastSession?.emotion);
  const score = profile?.clarity_score ?? 60;
  const band = clarityBand(score);
  const firstName = profile?.display_name?.split(" ")[0] ?? "you";

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      {/* Greeting */}
      <section className="animate-float-up">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{greeting()}</p>
        <h1 className="serif text-[40px] leading-[1.05] mt-1.5 text-balance">{firstName}.</h1>
        <p className="text-muted-foreground text-[15px] mt-2 text-pretty">
          What's circling in your mind right now?
        </p>
      </section>

      {/* Clarity card — hero meter */}
      <section
        className="mt-6 relative overflow-hidden rounded-[28px] p-6 bg-gradient-card border border-border/60 shadow-card animate-float-up"
        style={{ animationDelay: "0.05s" }}
      >
        <div
          aria-hidden
          className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-30 blur-3xl"
          style={{ background: band.tone }}
        />
        <div className="relative flex items-center gap-5">
          <ClarityMeter score={score} size={148} />
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Clarity index</div>
            <div className="serif text-2xl mt-1" style={{ color: band.tone }}>{band.label}</div>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              {score < 40
                ? "Your mind is loud. Let's untangle one thread."
                : score < 70
                ? "Settling in. A small action will help it land."
                : "You're moving with clarity. Protect it."}
            </p>
          </div>
        </div>
      </section>

      {/* Primary actions — voice + text */}
      <section className="mt-5 grid grid-cols-2 gap-3 animate-float-up" style={{ animationDelay: "0.1s" }}>
        <Link
          to="/clear?mode=voice"
          className="group relative overflow-hidden rounded-3xl p-5 bg-gradient-clarity text-primary-foreground shadow-glow active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur grid place-items-center">
              <Mic className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="serif text-xl mt-6">Speak it</div>
          <p className="text-[11px] opacity-85 mt-0.5">Voice intake</p>
        </Link>

        <Link
          to="/clear?mode=text"
          className="group relative overflow-hidden rounded-3xl p-5 glass active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-2xl bg-surface-elevated grid place-items-center text-primary">
              <Type className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
          <div className="serif text-xl mt-6">Write it</div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Thought dump</p>
        </Link>
      </section>

      {/* Mood trend */}
      <section className="mt-5 rounded-3xl p-5 glass animate-float-up" style={{ animationDelay: "0.15s" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">7-day trend</span>
          </div>
          <Link to="/history" className="text-xs text-primary hover:underline">View all</Link>
        </div>

        <div className="mt-4 h-16 flex items-end gap-1.5">
          {recent.length === 0 ? (
            <div className="text-sm text-muted-foreground self-center">Add a thought to start tracking.</div>
          ) : (
            [...recent].reverse().map(r => {
              const m = emotionMeta(r.emotion);
              const h = Math.max(10, ((r.clarity_score ?? 60) / 100) * 64);
              return (
                <div
                  key={r.id}
                  className="flex-1 rounded-t-lg transition-all"
                  style={{ background: m.color, height: h, opacity: 0.85 }}
                  title={`${m.label} · ${r.clarity_score}`}
                />
              );
            })
          )}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>7d ago</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: lastEmotion.color }} />
            <span>Today · {lastEmotion.label}</span>
          </span>
        </div>
      </section>

      {/* Suggested for now */}
      <section className="mt-5 rounded-3xl p-5 border border-primary/25 bg-surface-glow animate-float-up" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-xs uppercase tracking-[0.2em] text-primary">Suggested for now</span>
        </div>
        <div className="serif text-xl mt-3">
          {lastSession?.suggestion?.title ?? "Take three slow breaths."}
        </div>
        <p className="text-sm text-muted-foreground mt-1.5 text-pretty line-clamp-2">
          {lastSession?.suggestion?.description ?? "Inhale for 4, hold for 4, exhale for 6. Notice your shoulders drop."}
        </p>
      </section>

      {/* Quick access tiles */}
      <section className="mt-5 grid grid-cols-4 gap-2 animate-float-up" style={{ animationDelay: "0.22s" }}>
        {[
          { to: "/insights",  icon: BarChart3,   label: "Patterns" },
          { to: "/library",   icon: Headphones,  label: "Sounds" },
          { to: "/reset",     icon: Wind,        label: "Reset" },
          { to: "/replay",    icon: Calendar,    label: "Replay" },
          { to: "/voice",     icon: Mic,         label: "Voice" },
          { to: "/actions",   icon: CheckSquare, label: "Actions" },
          { to: "/persona",   icon: Sparkles,    label: "Persona" },
          { to: "/profile/edit", icon: TrendingUp, label: "Profile" },
        ].map(t => {
          const Icon = t.icon;
          return (
            <Link key={t.to} to={t.to} className="flex flex-col items-center gap-1.5 rounded-2xl bg-card border border-border/60 p-3 hover:border-primary/40 transition-colors">
              <span className="w-9 h-9 rounded-xl bg-surface-elevated grid place-items-center text-primary"><Icon className="w-4 h-4" /></span>
              <span className="text-[10px] font-medium tracking-wide text-muted-foreground">{t.label}</span>
            </Link>
          );
        })}
      </section>

      {loading === false && recent.length === 0 && (
        <section className="mt-8 text-center text-sm text-muted-foreground animate-float-up" style={{ animationDelay: "0.25s" }}>
          A clean slate. Whenever you're ready —
          <Link to="/clear" className="text-primary hover:underline ml-1">begin</Link>.
        </section>
      )}
    </div>
  );
}
