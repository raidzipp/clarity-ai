import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { emotionMeta } from "@/lib/emotions";
import { Check, Music, Wind, Activity, Sparkles, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type ClarityResult = {
  validation: string;
  interpretation: string;
  bullets: string[];
  root_causes: string[];
  micro_actions: { title: string; duration_seconds: number }[];
  suggestion: { type: "music" | "breathing" | "activity" | "reflection"; title: string; description: string };
  emotion: string;
  sentiment: number;
  clarity_score: number;
  _session_id?: string;
};

const SUGGESTION_ICON: Record<string, any> = {
  music: Music, breathing: Wind, activity: Activity, reflection: Sparkles,
};

export function ClarityCard({ result, originalInput }: { result: ClarityResult; originalInput: string }) {
  const meta = emotionMeta(result.emotion);
  const SugIcon = SUGGESTION_ICON[result.suggestion?.type] ?? Sparkles;
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  const toggleAction = async (idx: number, title: string) => {
    const next = new Set(completed);
    if (next.has(idx)) next.delete(idx); else next.add(idx);
    setCompleted(next);

    if (result._session_id && !completed.has(idx)) {
      const { data: actions } = await supabase
        .from("micro_actions")
        .select("id, title, completed")
        .eq("session_id", result._session_id);
      const match = actions?.find(a => a.title === title && !a.completed);
      if (match) {
        await supabase.from("micro_actions").update({ completed: true, completed_at: new Date().toISOString() }).eq("id", match.id);
        toast.success("Nice. Small wins compound.");
      }
    }
  };

  return (
    <article className="space-y-5 animate-float-up">
      <div className="flex items-center gap-3">
        <span className="w-3 h-3 rounded-full" style={{ background: meta.color, boxShadow: `0 0 16px ${meta.color}` }} />
        <span className="text-sm uppercase tracking-[0.25em] text-muted-foreground">{meta.label}</span>
        <span className="text-xs text-muted-foreground ml-auto">Clarity score · <span className="text-foreground tabular-nums">{result.clarity_score}</span></span>
      </div>

      <div className="glass rounded-3xl p-7 shadow-card">
        <Quote className="w-5 h-5 text-primary mb-4 opacity-70" />
        <p className="serif text-2xl sm:text-3xl leading-snug text-balance">{result.validation}</p>
        <p className="text-muted-foreground mt-4 text-pretty">{result.interpretation}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">What's tangled</div>
          <ul className="space-y-2">
            {result.bullets.map((b, i) => (
              <li key={i} className="flex gap-2.5 text-sm">
                <span className="text-primary mt-0.5">·</span>
                <span className="text-pretty">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Underneath it</div>
          <ul className="space-y-2">
            {result.root_causes.map((r, i) => (
              <li key={i} className="text-sm">
                <span className="serif text-lg">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl p-5 border border-primary/30 bg-surface-glow">
        <div className="text-xs uppercase tracking-[0.2em] text-primary mb-3">One small step</div>
        <div className="space-y-2">
          {result.micro_actions.map((a, i) => {
            const done = completed.has(i);
            return (
              <button
                key={i}
                onClick={() => toggleAction(i, a.title)}
                className={`w-full flex items-center gap-3 text-left rounded-xl p-3 transition-all ${
                  done ? "bg-emotion-clarity/15 line-through opacity-70" : "bg-surface-elevated hover:bg-surface-elevated/70"
                }`}
              >
                <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  done ? "bg-emotion-clarity border-emotion-clarity" : "border-primary"
                }`}>
                  {done && <Check className="w-3 h-3 text-background" />}
                </span>
                <span className="flex-1">{a.title}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {a.duration_seconds < 60 ? `${a.duration_seconds}s` : `${Math.round(a.duration_seconds / 60)}m`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass rounded-2xl p-5 flex items-start gap-4">
        <div className="p-2.5 rounded-xl bg-surface-elevated text-primary mt-0.5">
          <SugIcon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Suggested · {result.suggestion.type}</div>
          <div className="serif text-xl mt-1">{result.suggestion.title}</div>
          <p className="text-sm text-muted-foreground mt-1 text-pretty">{result.suggestion.description}</p>
        </div>
      </div>

      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer hover:text-foreground">Show what you wrote</summary>
        <p className="mt-3 p-4 rounded-xl bg-surface text-pretty whitespace-pre-wrap">{originalInput}</p>
      </details>
    </article>
  );
}
