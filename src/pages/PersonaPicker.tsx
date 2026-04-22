import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles, Heart, Brain } from "lucide-react";
import { toast } from "sonner";

const MODES = [
  {
    id: "calm_listener",
    label: "Calm Listener",
    icon: Heart,
    color: "hsl(var(--emotion-calm))",
    sample: "I hear you. You don't have to fix this tonight. Just notice what's here.",
    desc: "Soft, validating, fully present. Great for late-night spirals.",
  },
  {
    id: "motivational_coach",
    label: "Motivational Coach",
    icon: Sparkles,
    color: "hsl(var(--emotion-happy))",
    sample: "Okay — let's name it and move. One small thing in the next 5 minutes. You've got this.",
    desc: "Energizing, action-forward, warm but direct.",
  },
  {
    id: "logical_thinker",
    label: "Logical Thinker",
    icon: Brain,
    color: "hsl(var(--emotion-confused))",
    sample: "Let's separate the facts from the story. What's evidence, what's interpretation?",
    desc: "Structured, analytical, helps you see thoughts as data.",
  },
];

export default function PersonaPicker() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [mode, setMode] = useState(profile?.ai_mode ?? "calm_listener");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ ai_mode: mode }).eq("id", user.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    await refreshProfile();
    toast.success("Persona updated.");
    navigate("/settings");
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <button onClick={() => navigate(-1)} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>

      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground mt-2">Personality</p>
      <h1 className="serif text-[32px] leading-tight mt-1">How should Clarity speak to you?</h1>

      <div className="mt-6 space-y-3">
        {MODES.map(m => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`w-full text-left rounded-3xl p-5 border transition-all ${active ? "border-transparent shadow-card" : "border-border/60 bg-card hover:border-primary/40"}`}
              style={active ? { background: `${m.color}15`, borderColor: m.color, boxShadow: `0 0 24px ${m.color}25` } : undefined}
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl grid place-items-center" style={{ background: m.color }}>
                  <Icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <div className="serif text-lg leading-tight">{m.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{m.desc}</div>
                </div>
                <span className={`w-5 h-5 rounded-full border-2 grid place-items-center ${active ? "border-primary" : "border-border"}`}>
                  {active && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </span>
              </div>
              <div className="mt-3 rounded-2xl bg-surface-elevated p-3.5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Sample</div>
                <p className="serif text-base mt-1 leading-snug text-pretty">"{m.sample}"</p>
              </div>
            </button>
          );
        })}
      </div>

      <Button onClick={save} disabled={saving} size="lg" className="mt-6 w-full rounded-full">
        {saving ? "Saving…" : "Save persona"}
      </Button>
    </div>
  );
}
