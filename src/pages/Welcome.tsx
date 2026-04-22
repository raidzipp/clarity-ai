import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Ear, Sparkles, Footprints } from "lucide-react";

const SLIDES = [
  {
    icon: Ear,
    title: "Listen, without judgment",
    body: "Clarity is here for the late-night spirals and the quiet ones too. Speak or write, however feels lighter.",
    color: "hsl(var(--emotion-calm))",
  },
  {
    icon: Sparkles,
    title: "Untangle the loop",
    body: "Your thoughts get turned into clean threads — what's underneath, what matters, what's noise.",
    color: "hsl(var(--primary))",
  },
  {
    icon: Footprints,
    title: "One small step",
    body: "Every reflection ends with a tiny doable action. Small wins compound. You don't have to fix everything tonight.",
    color: "hsl(var(--emotion-clarity))",
  },
];

export default function Welcome() {
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0);
  const slide = SLIDES[idx];
  const Icon = slide.icon;
  const last = idx === SLIDES.length - 1;

  return (
    <div className="min-h-screen flex flex-col px-6 pt-12 pb-8 max-w-md mx-auto">
      {/* Skip */}
      <div className="flex justify-end">
        <button onClick={() => navigate("/auth")} className="text-xs text-muted-foreground hover:text-foreground">Skip</button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center" key={idx}>
        <div
          className="w-28 h-28 rounded-3xl grid place-items-center animate-float-up shadow-card"
          style={{ background: `linear-gradient(135deg, ${slide.color} 0%, hsl(var(--primary-glow)) 100%)` }}
        >
          <Icon className="w-12 h-12 text-primary-foreground" strokeWidth={1.5} />
        </div>
        <h1 className="serif text-3xl mt-8 text-balance animate-float-up">{slide.title}</h1>
        <p className="text-muted-foreground mt-4 max-w-xs text-pretty animate-float-up">{slide.body}</p>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {SLIDES.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${i === idx ? "w-8 bg-primary" : "w-1.5 bg-border"}`}
          />
        ))}
      </div>

      <div className="space-y-2.5">
        <Button
          size="lg"
          className="w-full rounded-full"
          onClick={() => last ? navigate("/auth") : setIdx(i => i + 1)}
        >
          {last ? "Get started" : "Continue"}
        </Button>
        {!last && (
          <Button variant="ghost" className="w-full rounded-full" onClick={() => navigate("/auth")}>
            I have an account
          </Button>
        )}
      </div>
    </div>
  );
}
