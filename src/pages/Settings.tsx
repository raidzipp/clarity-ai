import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronRight, LogOut } from "lucide-react";
import { toast } from "sonner";

const MODES = [
  { id: "calm_listener",      label: "Calm Listener",      desc: "Soft, validating, present." },
  { id: "motivational_coach", label: "Motivational Coach", desc: "Energetic, action-forward." },
  { id: "logical_thinker",    label: "Logical Thinker",    desc: "Structured, analytical." },
];

export default function Settings() {
  const { profile, refreshProfile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(profile?.ai_mode ?? "calm_listener");
  const [safe, setSafe] = useState(profile?.safe_space_mode ?? false);
  const [saving, setSaving] = useState(false);
  const initial = profile?.display_name?.[0]?.toUpperCase() ?? "·";

  const save = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles")
      .update({ ai_mode: mode, safe_space_mode: safe })
      .eq("id", user.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    await refreshProfile();
    toast.success("Saved.");
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">You</p>
      <h1 className="serif text-[36px] leading-tight mt-1.5">Settings</h1>

      {/* Profile card */}
      <section className="mt-6 rounded-3xl p-5 glass flex items-center gap-4">
        <Avatar className="w-14 h-14">
          {profile?.avatar_url && <AvatarImage src={profile.avatar_url} alt={profile.display_name ?? ""} />}
          <AvatarFallback className="bg-surface-elevated serif text-xl">{initial}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="serif text-xl truncate">{profile?.display_name ?? "You"}</div>
          <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
        </div>
      </section>

      {/* AI mode */}
      <section className="mt-5">
        <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground px-1 mb-2.5">AI personality</div>
        <div className="rounded-3xl glass overflow-hidden divide-y divide-border/50">
          {MODES.map(m => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`w-full flex items-center justify-between gap-3 p-4 text-left transition-colors ${active ? "bg-surface-glow" : "hover:bg-surface-elevated/40"}`}
              >
                <div>
                  <div className="serif text-lg leading-tight">{m.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{m.desc}</div>
                </div>
                <span className={`w-5 h-5 rounded-full border-2 grid place-items-center transition-colors ${active ? "border-primary" : "border-border"}`}>
                  {active && <span className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Safe space */}
      <section className="mt-5">
        <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground px-1 mb-2.5">Privacy</div>
        <div className="rounded-3xl glass p-4 flex items-center justify-between gap-4">
          <div>
            <div className="serif text-lg leading-tight">Safe space mode</div>
            <p className="text-xs text-muted-foreground mt-1">Each session starts fresh. No memory of past entries.</p>
          </div>
          <Switch checked={safe} onCheckedChange={setSafe} />
        </div>
      </section>

      <Button size="lg" onClick={save} disabled={saving} className="mt-5 w-full rounded-full">
        {saving ? "Saving…" : "Save changes"}
      </Button>

      {/* Account */}
      <section className="mt-8">
        <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground px-1 mb-2.5">Account</div>
        <button
          onClick={async () => { await signOut(); navigate("/auth"); }}
          className="w-full rounded-3xl glass p-4 flex items-center justify-between text-destructive hover:bg-surface-elevated/40 transition-colors"
        >
          <span className="inline-flex items-center gap-2.5"><LogOut className="w-4 h-4" /> Sign out</span>
          <ChevronRight className="w-4 h-4 opacity-60" />
        </button>
      </section>
    </div>
  );
}
