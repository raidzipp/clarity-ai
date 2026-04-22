import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { emotionMeta } from "@/lib/emotions";
import { ArrowLeft } from "lucide-react";

type Row = { id: string; raw_input: string; validation: string | null; clarity_score: number | null; created_at: string };

export default function TriggerDetail() {
  const { emotion } = useParams<{ emotion: string }>();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const m = emotionMeta(emotion);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("clarity_sessions")
        .select("id, raw_input, validation, clarity_score, created_at")
        .eq("emotion", emotion!)
        .order("created_at", { ascending: false })
        .limit(40);
      setRows((data as Row[]) ?? []);
      setLoading(false);
    })();
  }, [emotion]);

  // Hour distribution
  const hours = Array.from({ length: 24 }, (_, i) => 0);
  rows.forEach(r => { hours[new Date(r.created_at).getHours()]++; });
  const maxHour = Math.max(...hours, 1);

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <Link to="/insights" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-3">
        <ArrowLeft className="w-4 h-4" /> Patterns
      </Link>
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full" style={{ background: m.color }} />
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Trigger</p>
      </div>
      <h1 className="serif text-[34px] leading-tight mt-1" style={{ color: m.color }}>{m.label}</h1>
      <p className="text-muted-foreground text-sm mt-1">{rows.length} times in the last 40 sessions.</p>

      {loading ? (
        <div className="mt-8 h-40 rounded-2xl bg-surface-elevated/60 animate-shimmer" />
      ) : (
        <>
          {/* Hour heatmap */}
          <section className="mt-5 rounded-3xl bg-card border border-border/60 p-5">
            <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">By hour of day</div>
            <div className="mt-4 grid grid-cols-12 gap-1">
              {hours.map((c, i) => (
                <div key={i} className="aspect-square rounded-md" style={{ background: m.color, opacity: 0.1 + (c / maxHour) * 0.85 }} title={`${i}:00 — ${c}`} />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-muted-foreground tabular-nums">
              <span>0h</span><span>12h</span><span>23h</span>
            </div>
          </section>

          {/* Recent entries */}
          <section className="mt-5">
            <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground px-1 mb-2.5">Recent entries</div>
            <div className="space-y-2.5">
              {rows.map(r => (
                <Link key={r.id} to={`/session/${r.id}`} className="block rounded-2xl bg-card border border-border/60 p-4 hover:border-primary/40 transition-colors">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{new Date(r.created_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                    <span className="tabular-nums">· {r.clarity_score ?? "—"}</span>
                  </div>
                  {r.validation && <p className="serif text-base mt-1.5 leading-snug text-pretty line-clamp-2">{r.validation}</p>}
                  <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{r.raw_input}</p>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
