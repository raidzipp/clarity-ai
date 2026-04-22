import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { emotionMeta, greeting } from "@/lib/emotions";
import { ArrowLeft, Sun, Moon, CheckCircle2, Sparkles } from "lucide-react";

type Sess = { id: string; emotion: string | null; clarity_score: number | null; created_at: string; validation: string | null; suggestion: any };
type Mood = { id: string; emotion: string; intensity: number; created_at: string; note: string | null };
type Action = { id: string; title: string; completed: boolean; completed_at: string | null };

export default function MentalReplay() {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState<Sess[]>([]);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const start = new Date(); start.setHours(0,0,0,0);
      const startIso = start.toISOString();
      const [s, m, a] = await Promise.all([
        supabase.from("clarity_sessions").select("id, emotion, clarity_score, created_at, validation, suggestion").gte("created_at", startIso).order("created_at"),
        supabase.from("mood_entries").select("id, emotion, intensity, created_at, note").gte("created_at", startIso).order("created_at"),
        supabase.from("micro_actions").select("id, title, completed, completed_at").gte("created_at", startIso),
      ]);
      setSessions((s.data as Sess[]) ?? []);
      setMoods((m.data as Mood[]) ?? []);
      setActions((a.data as Action[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const completed = actions.filter(a => a.completed).length;
  const positive = sessions.filter(s => (s.clarity_score ?? 0) >= 65 || ["happy","clarity","calm"].includes(s.emotion ?? ""));
  const timeline = [
    ...sessions.map(s => ({ kind: "session" as const, time: s.created_at, item: s })),
    ...moods.map(m => ({ kind: "mood" as const, time: m.created_at, item: m })),
  ].sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  const firstName = profile?.display_name?.split(" ")[0] ?? "you";

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-3">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Today, in review</p>
      <h1 className="serif text-[34px] leading-tight mt-1">Mental Replay</h1>
      <p className="text-muted-foreground text-sm mt-1">{greeting()}, {firstName}. Here's how today moved.</p>

      {loading ? (
        <div className="mt-8 space-y-3">
          {[0,1].map(i => <div key={i} className="h-24 rounded-2xl bg-surface-elevated/60 animate-shimmer" />)}
        </div>
      ) : timeline.length === 0 ? (
        <div className="mt-12 text-center glass rounded-3xl p-8">
          <Sparkles className="w-7 h-7 mx-auto text-primary opacity-60" />
          <p className="serif text-xl mt-4">A quiet day so far.</p>
          <p className="text-muted-foreground mt-1.5 text-sm">Add a thought or mood to start your replay.</p>
        </div>
      ) : (
        <>
          {/* Stat strip */}
          <section className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-card border border-border/60 p-3.5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Reflections</div>
              <div className="serif text-2xl mt-1 tabular-nums">{sessions.length}</div>
            </div>
            <div className="rounded-2xl bg-card border border-border/60 p-3.5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Moods logged</div>
              <div className="serif text-2xl mt-1 tabular-nums">{moods.length}</div>
            </div>
            <div className="rounded-2xl bg-card border border-border/60 p-3.5">
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Actions done</div>
              <div className="serif text-2xl mt-1 tabular-nums">{completed}</div>
            </div>
          </section>

          {/* Timeline */}
          <section className="mt-5">
            <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground px-1 mb-2.5">Timeline</div>
            <div className="rounded-3xl bg-card border border-border/60 p-2 divide-y divide-border/40">
              {timeline.map((t, i) => {
                const m = emotionMeta((t.item as any).emotion);
                const time = new Date(t.time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
                const hour = new Date(t.time).getHours();
                const Icon = hour >= 6 && hour < 19 ? Sun : Moon;
                return (
                  <div key={i} className="flex items-start gap-3 p-3">
                    <div className="w-9 h-9 rounded-full bg-surface-elevated grid place-items-center shrink-0">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.color }} />
                        <span>{m.label}</span>
                        <span className="ml-auto tabular-nums">{time}</span>
                      </div>
                      <p className="serif text-[15px] mt-1 leading-snug text-pretty line-clamp-2">
                        {t.kind === "session" ? (t.item as Sess).validation : (t.item as Mood).note ?? `Felt ${m.label.toLowerCase()}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Positive moments */}
          {positive.length > 0 && (
            <section className="mt-5 rounded-3xl bg-surface-glow border border-primary/20 p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="text-[11px] uppercase tracking-[0.22em] text-primary">Positive moments</span>
              </div>
              <ul className="mt-3 space-y-2">
                {positive.slice(0, 3).map(p => (
                  <li key={p.id} className="serif text-base leading-snug text-pretty">{p.validation}</li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
