import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoWord } from "@/components/LogoMark";
import { toast } from "sonner";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(100),
});

const signUpSchema = signInSchema.extend({
  display_name: z.string().trim().min(1, "Tell me your name").max(60),
});

type SignInValues = z.infer<typeof signInSchema>;
type SignUpValues = z.infer<typeof signUpSchema>;

export default function Auth() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });
  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", display_name: "" },
  });

  const onSignIn = async (values: SignInValues) => {
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
    setSubmitting(false);
    if (error) {
      toast.error(error.message === "Invalid login credentials" ? "Email or password is incorrect." : error.message);
      return;
    }
    navigate("/", { replace: true });
  };

  const onSignUp = async (values: SignUpValues) => {
    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { display_name: values.display_name },
      },
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Welcome. Let's set things up.");
    navigate("/onboarding", { replace: true });
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center animate-float-up">
          <LogoWord className="justify-center" />
          <h1 className="serif text-4xl mt-8 text-balance">
            {mode === "signin" ? "Welcome back" : "A quiet space for loud thoughts"}
          </h1>
          <p className="text-muted-foreground mt-3 text-pretty">
            {mode === "signin"
              ? "Pick up where your mind left off."
              : "Clarity helps you untangle overthinking, one thought at a time."}
          </p>
        </div>

        <div className="glass rounded-3xl p-7 shadow-card animate-float-up" style={{ animationDelay: "0.1s" }}>
          {mode === "signup" ? (
            <form onSubmit={signUpForm.handleSubmit(onSignUp)} className="space-y-5">
              <div>
                <Label htmlFor="name">Your name</Label>
                <Input id="name" placeholder="What should I call you?" autoComplete="name"
                  {...signUpForm.register("display_name")} />
                {signUpForm.formState.errors.display_name && (
                  <p className="text-xs text-destructive mt-1.5">{signUpForm.formState.errors.display_name.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" {...signUpForm.register("email")} />
                {signUpForm.formState.errors.email && (
                  <p className="text-xs text-destructive mt-1.5">{signUpForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="new-password" {...signUpForm.register("password")} />
                {signUpForm.formState.errors.password && (
                  <p className="text-xs text-destructive mt-1.5">{signUpForm.formState.errors.password.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? "Creating space…" : "Begin"}
              </Button>
            </form>
          ) : (
            <form onSubmit={signInForm.handleSubmit(onSignIn)} className="space-y-5">
              <div>
                <Label htmlFor="email-in">Email</Label>
                <Input id="email-in" type="email" autoComplete="email" {...signInForm.register("email")} />
                {signInForm.formState.errors.email && (
                  <p className="text-xs text-destructive mt-1.5">{signInForm.formState.errors.email.message}</p>
                )}
              </div>
              <div>
                <Label htmlFor="password-in">Password</Label>
                <Input id="password-in" type="password" autoComplete="current-password" {...signInForm.register("password")} />
                {signInForm.formState.errors.password && (
                  <p className="text-xs text-destructive mt-1.5">{signInForm.formState.errors.password.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting ? "Opening…" : "Continue"}
              </Button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>New here? <button className="text-primary hover:underline underline-offset-4" onClick={() => setMode("signup")}>Create your space</button></>
            ) : (
              <>Already have a space? <button className="text-primary hover:underline underline-offset-4" onClick={() => setMode("signin")}>Sign in</button></>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Private by design. Your thoughts stay yours.
        </p>
      </div>
    </main>
  );
}
