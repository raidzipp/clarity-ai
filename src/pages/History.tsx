import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { emotionMeta } from "@/lib/emotions";
import { Sparkles } from "lucide-react";

type Row = {
  id: string;
  raw_input: string;
  validation: string | null;
  emotion: string | null;
  clarity_score: number | null;
  created_at: string;
};

function groupByDay(rows: Row[]) {
  const groups = new Map<string, Row[]>();
  for (const r of rows) {
    const d = new Date(r.created_at);
    const key = d.toDateString();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return [...groups.entries()];
}

function relativeDay(dateStr: string) {
  const d = new Date(dateStr);
  const today = new Date();
  const yest = new Date(); yest.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yest.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

export default function History() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("clarity_sessions")
        .select("id, raw_input, validation, emotion, clarity_score, created_at")
        .order("created_at", { ascending: false })
        .limit(60);
      setRows((data as Row[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const groups = groupByDay(rows);

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Journal</p>
      <h1 className="serif text-[36px] leading-tight mt-1.5">Your timeline</h1>
      <p className="text-muted-foreground text-sm mt-1.5">Every thought you've untangled.</p>

      {loading ? (
        <div className="mt-8 space-y-3">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-24 rounded-2xl bg-surface-elevated/50 animate-shimmer" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="mt-12 text-center glass rounded-3xl p-8">
          <Sparkles className="w-7 h-7 mx-auto text-primary opacity-60" />
          <p className="serif text-xl mt-4">A blank page is a good page.</p>
          <p className="text-muted-foreground mt-1.5 text-sm">When you're ready, share a thought.</p>
          <Link to="/clear" className="inline-block mt-5 text-primary hover:underline text-sm">Clear my mind →</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {groups.map(([day, items]) => (
            <section key={day}>
              <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-2.5 px-1">
                {relativeDay(items[0].created_at)}
              </div>
              <div className="space-y-2.5">
                {items.map(r => {
                  const m = emotionMeta(r.emotion);
                  return (
                    <Link key={r.id} to={`/session/${r.id}`} className="block">
                      <article className="glass rounded-2xl p-4 hover:border-primary/40 transition-colors">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                          <span className="text-muted-foreground">{m.label}</span>
                          <span className="text-muted-foreground/60 ml-auto">
                            {new Date(r.created_at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                          </span>
                          <span className="text-muted-foreground tabular-nums">· {r.clarity_score ?? "—"}</span>
                        </div>
                        {r.validation && <p className="serif text-base mt-2.5 text-pretty leading-snug">{r.validation}</p>}
                        <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2 text-pretty">{r.raw_input}</p>
                      </article>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
