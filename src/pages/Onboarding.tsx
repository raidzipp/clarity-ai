import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogoMark } from "@/components/LogoMark";
import { toast } from "sonner";
import { Camera, Sparkles, Heart, Brain } from "lucide-react";

const schema = z.object({
  display_name: z.string().trim().min(1).max(60),
  age: z.coerce.number().int().min(13).max(120),
  gender: z.string().min(1),
  ai_mode: z.enum(["calm_listener", "motivational_coach", "logical_thinker"]),
});

type Values = z.infer<typeof schema>;

const AI_MODES = [
  { id: "calm_listener", label: "Calm Listener", desc: "Gentle, validating, deeply patient.", Icon: Heart },
  { id: "motivational_coach", label: "Motivational Coach", desc: "Honest warmth that moves you forward.", Icon: Sparkles },
  { id: "logical_thinker", label: "Logical Thinker", desc: "Sees patterns, names the data.", Icon: Brain },
] as const;

export default function Onboarding() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatar_url ?? null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      display_name: profile?.display_name ?? "",
      age: profile?.age ?? undefined as unknown as number,
      gender: profile?.gender ?? "",
      ai_mode: (profile?.ai_mode as Values["ai_mode"]) ?? "calm_listener",
    },
  });

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      toast.error("Image must be under 4 MB");
      return;
    }
    setAvatarFile(f);
    setAvatarUrl(URL.createObjectURL(f));
  };

  const submit = async (values: Values) => {
    if (!user) return;
    setSubmitting(true);
    try {
      let uploadedUrl = profile?.avatar_url ?? null;
      if (avatarFile) {
        const ext = avatarFile.name.split(".").pop() ?? "jpg";
        const path = `${user.id}/avatar-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("avatars").upload(path, avatarFile, { upsert: true });
        if (upErr) throw upErr;
        const { data: signed } = await supabase.storage.from("avatars").createSignedUrl(path, 60 * 60 * 24 * 365);
        uploadedUrl = signed?.signedUrl ?? null;
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: values.display_name,
          age: values.age,
          gender: values.gender,
          ai_mode: values.ai_mode,
          avatar_url: uploadedUrl,
          onboarded: true,
        })
        .eq("id", user.id);
      if (error) throw error;

      await refreshProfile();
      toast.success("You're all set.");
      navigate("/", { replace: true });
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const next = async () => {
    if (step === 0) {
      const ok = await form.trigger(["display_name", "age", "gender"]);
      if (ok) setStep(1);
    } else if (step === 1) {
      setStep(2);
    } else {
      form.handleSubmit(submit)();
    }
  };

  const aiMode = form.watch("ai_mode");

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-center mb-8">
          <LogoMark className="w-10 h-10 animate-breathe" />
        </div>

        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2].map(i => (
            <div key={i} className={`h-1 w-12 rounded-full transition-colors duration-500 ${i <= step ? "bg-primary" : "bg-border"}`} />
          ))}
        </div>

        <div className="glass rounded-3xl p-8 shadow-card animate-float-up" key={step}>
          {step === 0 && (
            <>
              <h1 className="serif text-3xl mb-2">Tell me about you</h1>
              <p className="text-muted-foreground mb-6">A few small things, so I can speak to you, not at you.</p>
              <div className="space-y-5">
                <div>
                  <Label htmlFor="dn">Your name</Label>
                  <Input id="dn" {...form.register("display_name")} />
                  {form.formState.errors.display_name && <p className="text-xs text-destructive mt-1.5">{form.formState.errors.display_name.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="age">Age</Label>
                    <Input id="age" type="number" min={13} max={120} {...form.register("age")} />
                    {form.formState.errors.age && <p className="text-xs text-destructive mt-1.5">{form.formState.errors.age.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <select
                      id="gender"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      {...form.register("gender")}
                    >
                      <option value="">Choose</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="prefer-not">Prefer not to say</option>
                    </select>
                    {form.formState.errors.gender && <p className="text-xs text-destructive mt-1.5">{form.formState.errors.gender.message}</p>}
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="serif text-3xl mb-2">A face for our space</h1>
              <p className="text-muted-foreground mb-8">Optional. Just makes things feel more yours.</p>
              <div className="flex flex-col items-center gap-6">
                <label className="cursor-pointer group">
                  <Avatar className="w-32 h-32 ring-2 ring-border group-hover:ring-primary transition-all">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt="Your avatar" />}
                    <AvatarFallback className="text-2xl serif bg-surface-elevated">
                      {form.getValues("display_name")?.[0]?.toUpperCase() ?? "·"}
                    </AvatarFallback>
                  </Avatar>
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
                  <div className="flex items-center justify-center gap-2 mt-4 text-sm text-primary">
                    <Camera className="w-4 h-4" /> {avatarUrl ? "Change photo" : "Add a photo"}
                  </div>
                </label>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="serif text-3xl mb-2">How should I show up?</h1>
              <p className="text-muted-foreground mb-6">Pick a tone. You can change this anytime.</p>
              <div className="space-y-3">
                {AI_MODES.map(({ id, label, desc, Icon }) => {
                  const active = aiMode === id;
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => form.setValue("ai_mode", id)}
                      className={`w-full text-left rounded-2xl p-4 border transition-all duration-300 ${
                        active
                          ? "border-primary bg-surface-glow shadow-glow"
                          : "border-border bg-surface hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 p-2 rounded-xl ${active ? "bg-primary text-primary-foreground" : "bg-surface-elevated text-primary"}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="serif text-xl">{label}</div>
                          <div className="text-sm text-muted-foreground mt-0.5">{desc}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <Button type="button" variant="ghost" onClick={() => setStep(step - 1)} disabled={submitting}>
                Back
              </Button>
            )}
            <Button type="button" className="flex-1" size="lg" onClick={next} disabled={submitting}>
              {submitting ? "Saving…" : step === 2 ? "Enter Clarity" : "Continue"}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
