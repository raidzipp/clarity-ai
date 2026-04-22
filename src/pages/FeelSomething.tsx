import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const EMOTIONS = [
  { id: "calm",     label: "Calm",      emoji: "🌊" },
  { id: "happy",    label: "Happy",     emoji: "✨" },
  { id: "clarity",  label: "Clear",     emoji: "🌿" },
  { id: "anxiety",  label: "Anxious",   emoji: "🌪" },
  { id: "stress",   label: "Stressed",  emoji: "🔥" },
  { id: "sadness",  label: "Sad",       emoji: "🌧" },
  { id: "anger",    label: "Angry",     emoji: "⚡️" },
  { id: "confused", label: "Confused",  emoji: "🌫" },
  { id: "fatigue",  label: "Tired",     emoji: "🌙" },
];

export default function FeelSomething() {
  const navigate = useNavigate();
  const [emotion, setEmotion] = useState<string | null>(null);
  const [intensity, setIntensity] = useState(5);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!emotion) { toast.error("Pick what's here right now."); return; }
    setSubmitting(true);
    const { error } = await supabase.from("mood_entries").insert({
      emotion, intensity, note: note.trim() || null,
      user_id: (await supabase.auth.getUser()).data.user?.id!,
    });
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Logged. I see you.");
    navigate("/");
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-5 pb-10 min-h-screen flex flex-col">
      <button onClick={() => navigate("/")} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="mt-3 animate-float-up">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Quick check-in</p>
        <h1 className="serif text-3xl mt-1.5 text-balance">What's here?</h1>
        <p className="text-muted-foreground text-sm mt-2">Just notice. No need to explain.</p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-2.5 animate-float-up" style={{ animationDelay: "0.05s" }}>
        {EMOTIONS.map(e => {
          const active = emotion === e.id;
          return (
            <button
              key={e.id}
              onClick={() => setEmotion(e.id)}
              className={`aspect-square rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                active
                  ? "border-transparent shadow-card scale-[1.02]"
                  : "border-border/60 bg-surface hover:border-primary/40"
              }`}
              style={active ? {
                background: `hsl(var(--emotion-${e.id}) / 0.15)`,
                borderColor: `hsl(var(--emotion-${e.id}))`,
                boxShadow: `0 0 24px hsl(var(--emotion-${e.id}) / 0.25)`,
              } : undefined}
            >
              <span className="text-2xl">{e.emoji}</span>
              <span className="text-[11px] font-medium tracking-wide">{e.label}</span>
            </button>
          );
        })}
      </div>

      {emotion && (
        <div className="mt-6 animate-float-up flex-1">
          <div className="flex items-center justify-between">
            <label className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Intensity</label>
            <span className="text-sm tabular-nums">{intensity}/10</span>
          </div>
          <input
            type="range" min={1} max={10} value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="w-full mt-2.5 accent-primary"
          />

          <Textarea
            placeholder="One word, one line, or nothing at all."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            maxLength={500}
            className="mt-5 bg-surface border-border/60 rounded-2xl resize-none"
          />
        </div>
      )}

      {emotion && (
        <Button size="lg" onClick={submit} disabled={submitting} className="mt-5 w-full rounded-full">
          {submitting ? "Saving…" : "Mark it"}
        </Button>
      )}
    </div>
  );
}
