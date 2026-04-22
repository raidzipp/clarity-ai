import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const TOTAL = 120; // 2 minutes
// Box breathing 4-4-4-4 = 16s cycle
const PHASES = [
  { label: "Inhale",  seconds: 4, scale: 1.25 },
  { label: "Hold",    seconds: 4, scale: 1.25 },
  { label: "Exhale",  seconds: 4, scale: 0.85 },
  { label: "Hold",    seconds: 4, scale: 0.85 },
];

export default function QuickReset() {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const bumpedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setElapsed(e => {
        if (e + 1 >= TOTAL) { setRunning(false); return TOTAL; }
        return e + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  // When the breath cycle finishes, nudge the clarity score up — calmer body, clearer mind.
  useEffect(() => {
    if (elapsed < TOTAL || bumpedRef.current || !user) return;
    bumpedRef.current = true;
    (async () => {
      const { data: prof } = await supabase
        .from("profiles")
        .select("clarity_score")
        .eq("id", user.id)
        .maybeSingle();
      const prev = prof?.clarity_score ?? 60;
      const next = Math.min(100, Math.round(prev * 0.7 + 90 * 0.3));
      await supabase.from("profiles").update({ clarity_score: next }).eq("id", user.id);
      refreshProfile();
    })();
  }, [elapsed, user, refreshProfile]);

  const cyclePos = elapsed % 16;
  let acc = 0;
  const phase = PHASES.find(p => { acc += p.seconds; return cyclePos < acc; }) ?? PHASES[0];
  const remaining = TOTAL - elapsed;
  const done = elapsed >= TOTAL;

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8 min-h-screen flex flex-col">
      <button onClick={() => navigate(-1)} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="mt-2">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Quick reset</p>
        <h1 className="serif text-3xl mt-1.5">2-minute breath</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        {!done ? (
          <>
            <div className="relative w-64 h-64 grid place-items-center">
              <span
                className="absolute inset-0 rounded-full bg-gradient-clarity transition-transform duration-[3800ms] ease-in-out"
                style={{ transform: `scale(${phase.scale})`, opacity: 0.6 }}
              />
              <span
                className="absolute inset-6 rounded-full border-2 border-primary/40 transition-transform duration-[3800ms] ease-in-out"
                style={{ transform: `scale(${phase.scale})` }}
              />
              <div className="relative w-36 h-36 rounded-full bg-background/40 backdrop-blur-xl grid place-items-center">
                <span className="serif text-3xl">{phase.label}</span>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mt-8">Follow the circle. 4 seconds each.</p>
            <p className="serif text-2xl mt-2 tabular-nums">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</p>
          </>
        ) : (
          <div className="text-center animate-float-up">
            <div className="w-24 h-24 rounded-full bg-gradient-clarity grid place-items-center mx-auto shadow-glow">
              <span className="serif text-4xl text-primary-foreground">✓</span>
            </div>
            <h2 className="serif text-3xl mt-6">Welcome back.</h2>
            <p className="text-muted-foreground text-sm mt-2 max-w-xs mx-auto">Notice your shoulders. Notice your breath. You're here.</p>
          </div>
        )}
      </div>

      <div className="mt-6">
        {!done ? (
          <Button onClick={() => setRunning(r => !r)} variant="outline" className="w-full rounded-full">
            {running ? "Pause" : "Resume"}
          </Button>
        ) : (
          <Button onClick={() => navigate("/")} size="lg" className="w-full rounded-full">Back to home</Button>
        )}
      </div>
    </div>
  );
}
