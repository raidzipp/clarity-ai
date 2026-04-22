import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, Bell, Sparkles, Wind, Moon } from "lucide-react";

type Nudge = { id: string; icon: any; title: string; body: string; cta: string; href: string; tone: "primary" | "muted" | "warm" };

export default function Notifications() {
  const { profile } = useAuth();
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: recent } = await supabase
        .from("clarity_sessions")
        .select("created_at, clarity_score, emotion")
        .order("created_at", { ascending: false })
        .limit(5);
      const { count: todayCount } = await supabase
        .from("clarity_sessions")
        .select("*", { count: "exact", head: true })
        .gte("created_at", new Date(new Date().setHours(0,0,0,0)).toISOString());

      const list: Nudge[] = [];
      const last = recent?.[0];
      const inactive = !last || new Date(last.created_at).toISOString() < dayAgo;
      const lowAvg = recent && recent.length >= 3 && (recent.reduce((a, r) => a + (r.clarity_score ?? 60), 0) / recent.length) < 50;
      const hour = new Date().getHours();

      if (inactive) {
        list.push({
          id: "inactive", icon: Sparkles, tone: "primary",
          title: "It's been a while.",
          body: "Want to share what's on your mind? Even one line helps.",
          cta: "Start a reflection", href: "/clear",
        });
      }
      if (lowAvg) {
        list.push({
          id: "low", icon: Wind, tone: "warm",
          title: "Your clarity has been lower this week.",
          body: "Try a 2-minute reset. Your nervous system will thank you.",
          cta: "Begin reset", href: "/reset",
        });
      }
      if (hour >= 22 || hour < 5) {
        list.push({
          id: "night", icon: Moon, tone: "muted",
          title: "Late night spirals?",
          body: "Soft Telugu calm + a body scan can help you land.",
          cta: "Open library", href: "/library",
        });
      }
      if (todayCount && todayCount > 0) {
        list.push({
          id: "replay", icon: Sparkles, tone: "primary",
          title: "Today is shaping up.",
          body: "See your mood timeline and positive moments so far.",
          cta: "Open Mental Replay", href: "/replay",
        });
      }
      setNudges(list);
      setLoading(false);
    })();
  }, [profile]);

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-3">
        <ArrowLeft className="w-4 h-4" /> Home
      </Link>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">For you</p>
      <h1 className="serif text-[34px] leading-tight mt-1">Notifications</h1>
      <p className="text-muted-foreground text-sm mt-1">Gentle, never pushy.</p>

      {loading ? (
        <div className="mt-8 space-y-3">{[0,1].map(i => <div key={i} className="h-24 rounded-2xl bg-surface-elevated/60 animate-shimmer" />)}</div>
      ) : nudges.length === 0 ? (
        <div className="mt-12 text-center glass rounded-3xl p-8">
          <Bell className="w-7 h-7 mx-auto text-primary opacity-60" />
          <p className="serif text-xl mt-4">All caught up.</p>
          <p className="text-muted-foreground mt-1.5 text-sm">No nudges right now. Enjoy the quiet.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {nudges.map(n => {
            const Icon = n.icon;
            return (
              <Link
                key={n.id}
                to={n.href}
                className={`block rounded-3xl p-5 border transition-colors ${
                  n.tone === "primary" ? "bg-surface-glow border-primary/25" : n.tone === "warm" ? "bg-card border-emotion-anxiety/30" : "bg-card border-border/60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-2xl grid place-items-center shrink-0 ${
                    n.tone === "primary" ? "bg-primary/15 text-primary" : "bg-surface-elevated text-foreground"
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="serif text-lg leading-tight">{n.title}</div>
                    <p className="text-sm text-muted-foreground mt-1 text-pretty">{n.body}</p>
                    <span className="inline-block mt-2.5 text-xs text-primary font-medium">{n.cta} →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
