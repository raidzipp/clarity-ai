import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Camera } from "lucide-react";
import { toast } from "sonner";

const GENDERS = ["female", "male", "non-binary", "prefer not to say"];

export default function EditProfile() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.display_name ?? "");
  const [age, setAge] = useState<number | "">(profile?.age ?? "");
  const [gender, setGender] = useState(profile?.gender ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const initial = name?.[0]?.toUpperCase() ?? "·";

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5MB."); return; }
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (upErr) { toast.error(upErr.message); setUploading(false); return; }
    const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 60 * 60 * 24 * 365);
    if (signed?.signedUrl) setAvatarUrl(signed.signedUrl);
    setUploading(false);
    toast.success("Photo updated.");
  };

  const save = async () => {
    if (!user) return;
    if (!name.trim()) { toast.error("Name is required."); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: name.trim(),
      age: age === "" ? null : Number(age),
      gender: gender || null,
      avatar_url: avatarUrl || null,
    }).eq("id", user.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    await refreshProfile();
    toast.success("Saved.");
    navigate("/settings");
  };

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8">
      <button onClick={() => navigate(-1)} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>
      <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground mt-2">You</p>
      <h1 className="serif text-[32px] leading-tight mt-1">Edit profile</h1>

      <div className="mt-6 flex flex-col items-center">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative group"
          aria-label="Change photo"
        >
          <Avatar className="w-24 h-24">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
            <AvatarFallback className="bg-surface-elevated serif text-3xl">{initial}</AvatarFallback>
          </Avatar>
          <span className="absolute inset-0 rounded-full bg-background/50 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Camera className="w-5 h-5" />
          </span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatar} />
        <button onClick={() => fileRef.current?.click()} className="text-xs text-primary hover:underline mt-3">
          {uploading ? "Uploading…" : "Change photo"}
        </button>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Name</label>
          <Input value={name} onChange={e => setName(e.target.value)} className="mt-1.5 rounded-xl" placeholder="What should we call you?" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Age</label>
          <Input type="number" min={13} max={120} value={age} onChange={e => setAge(e.target.value === "" ? "" : Number(e.target.value))} className="mt-1.5 rounded-xl" placeholder="Optional" />
        </div>
        <div>
          <label className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Gender</label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {GENDERS.map(g => (
              <button
                key={g}
                onClick={() => setGender(gender === g ? "" : g)}
                className={`px-3.5 py-2 rounded-full text-xs border capitalize transition-colors ${
                  gender === g ? "bg-primary text-primary-foreground border-primary" : "bg-surface border-border/60 text-muted-foreground hover:border-primary/40"
                }`}
              >{g}</button>
            ))}
          </div>
        </div>
      </div>

      <Button onClick={save} disabled={saving} size="lg" className="mt-6 w-full rounded-full">
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
