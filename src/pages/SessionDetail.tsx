import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ClarityCard, ClarityResult } from "@/components/ClarityCard";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: row } = await supabase.from("clarity_sessions").select("*").eq("id", id!).maybeSingle();
      setData(row);
      setLoading(false);
    })();
  }, [id]);

  const remove = async () => {
    if (!confirm("Delete this reflection?")) return;
    const { error } = await supabase.from("clarity_sessions").delete().eq("id", id!);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted.");
    navigate("/history");
  };

  if (loading) {
    return <div className="mx-auto max-w-md px-5 pt-8"><div className="h-40 rounded-2xl bg-surface-elevated/60 animate-shimmer" /></div>;
  }
  if (!data) {
    return (
      <div className="mx-auto max-w-md px-5 pt-8 text-center">
        <p className="text-muted-foreground">Reflection not found.</p>
        <Link to="/history" className="text-primary hover:underline mt-3 inline-block text-sm">Back to journal</Link>
      </div>
    );
  }

  const result: ClarityResult = {
    validation: data.validation ?? "",
    interpretation: data.interpretation ?? "",
    bullets: data.bullets ?? [],
    root_causes: data.root_causes ?? [],
    micro_actions: data.micro_actions ?? [],
    suggestion: data.suggestion ?? { type: "reflection", title: "", description: "" },
    emotion: data.emotion ?? "calm",
    sentiment: data.sentiment ?? 0,
    clarity_score: data.clarity_score ?? 60,
    _session_id: data.id,
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <div className="flex items-center justify-between mb-4">
        <Link to="/history" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Journal
        </Link>
        <button onClick={remove} aria-label="Delete" className="w-9 h-9 rounded-full grid place-items-center text-destructive hover:bg-destructive/10 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-4">
        {new Date(data.created_at).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })}
      </div>

      <ClarityCard result={result} originalInput={data.raw_input} />

      <Button onClick={() => navigate("/clear")} size="lg" className="mt-6 w-full rounded-full">Untangle another</Button>
    </div>
  );
}
