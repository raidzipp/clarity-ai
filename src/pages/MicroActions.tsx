import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, Check, Flame } from "lucide-react";
import { toast } from "sonner";

type Action = {
  id: string;
  title: string;
  duration_seconds: number | null;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
};

export default function MicroActions() {
  const { user, refreshProfile } = useAuth();
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "done" | "all">("pending");

  const load = async () => {
    const { data } = await supabase
      .from("micro_actions")
      .select("id, title, duration_seconds, completed, completed_at, created_at")
      .order("created_at", { ascending: false })
      .limit(80);
    setActions((data as Action[]) ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const bumpClarity = async (delta: number) => {
    if (!user) return;
    const { data: prof } = await supabase
      .from("profiles")
      .select("clarity_score")
      .eq("id", user.id)
      .maybeSingle();
    const prev = prof?.clarity_score ?? 60;
    const next = Math.max(0, Math.min(100, prev + delta));
    await supabase.from("profiles").update({ clarity_score: next }).eq("id", user.id);
    refreshProfile();
  };

  const toggle = async (a: Action) => {
    const next = !a.completed;
    setActions(list => list.map(x => x.id === a.id ? { ...x, completed: next, completed_at: next ? new Date().toISOString() : null } : x));
    const { error } = await supabase
      .from("micro_actions")
      .update({ completed: next, completed_at: next ? new Date().toISOString() : null })
      .eq("id", a.id);
    if (error) { toast.error(error.message); load(); return; }
    if (next) {
      toast.success("Nice. Small wins compound.");
      bumpClarity(4);
    } else {
      bumpClarity(-2);
    }
  };

  const filtered = actions.filter(a =>
    filter === "all" ? true : filter === "done" ? a.completed : !a.completed
  );

  // streak: consecutive days with at least 1 completion
  const days = new Set(actions.filter(a => a.completed && a.completed_at).map(a => new Date(a.completed_at!).toDateString()));
  let streak = 0;
  const d = new Date();
  while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }

  const completedToday = actions.filter(a => a.completed && a.completed_at && new Date(a.completed_at).toDateString() === new Date().toDateString()).length;
  const totalDone = actions.filter(a => a.completed).length;

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-3">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Tiny wins</p>
      <h1 className="serif text-[34px] leading-tight mt-1">Micro-actions</h1>
      <p className="text-muted-foreground text-sm mt-1">Small things compound.</p>

      <section className="mt-5 grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Today</div>
          <div className="serif text-2xl mt-1 tabular-nums">{completedToday}</div>
        </div>
        <div className="rounded-2xl bg-card border border-border/60 p-3.5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">All-time</div>
          <div className="serif text-2xl mt-1 tabular-nums">{totalDone}</div>
        </div>
        <div className="rounded-2xl bg-surface-glow border border-primary/30 p-3.5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-primary inline-flex items-center gap-1"><Flame className="w-3 h-3" /> Streak</div>
          <div className="serif text-2xl mt-1 tabular-nums">{streak}<span className="text-sm text-muted-foreground ml-1">d</span></div>
        </div>
      </section>

      <div className="mt-5 inline-flex glass rounded-full p-1 text-xs">
        {(["pending","done","all"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full capitalize transition-all ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {loading ? (
          [0,1,2].map(i => <div key={i} className="h-14 rounded-2xl bg-surface-elevated/60 animate-shimmer" />)
        ) : filtered.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-12">
            {filter === "pending" ? "No pending actions. You're caught up." : "Nothing here yet."}
          </div>
        ) : (
          filtered.map(a => (
            <button
              key={a.id}
              onClick={() => toggle(a)}
              className={`w-full flex items-center gap-3 rounded-2xl p-3.5 text-left transition-colors ${
                a.completed ? "bg-emotion-clarity/10 border border-emotion-clarity/30" : "bg-card border border-border/60 hover:border-primary/40"
              }`}
            >
              <span className={`w-5 h-5 rounded-full border-2 grid place-items-center transition-colors shrink-0 ${
                a.completed ? "bg-emotion-clarity border-emotion-clarity" : "border-primary"
              }`}>
                {a.completed && <Check className="w-3 h-3 text-background" strokeWidth={3} />}
              </span>
              <span className={`flex-1 text-sm ${a.completed ? "line-through opacity-70" : ""}`}>{a.title}</span>
              {a.duration_seconds && (
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {a.duration_seconds < 60 ? `${a.duration_seconds}s` : `${Math.round(a.duration_seconds / 60)}m`}
                </span>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
