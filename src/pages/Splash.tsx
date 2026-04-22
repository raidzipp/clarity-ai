import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/LogoMark";

export default function Splash() {
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();
  const [holdShown, setHoldShown] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setHoldShown(false), 1400);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (loading || holdShown) return;
    if (!user) { navigate("/welcome"); return; }
    if (profile && !profile.onboarded) { navigate("/onboarding"); return; }
    if (profile?.onboarded) navigate("/");
  }, [loading, holdShown, user, profile, navigate]);

  return (
    <div className="min-h-screen grid place-items-center px-6 text-center">
      <div>
        <div className="relative w-24 h-24 mx-auto">
          <LogoMark className="w-24 h-24 animate-breathe" />
        </div>
        <h1 className="serif text-5xl mt-6">Clarity</h1>
        <p className="text-muted-foreground text-sm mt-3 max-w-xs mx-auto text-pretty">
          A calm companion for the overthinking mind.
        </p>
        <Button onClick={() => navigate("/welcome")} variant="ghost" className="mt-10 text-xs text-muted-foreground">
          Skip intro →
        </Button>
      </div>
    </div>
  );
}
