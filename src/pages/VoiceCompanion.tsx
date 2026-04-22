import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mic, Square, Sparkles } from "lucide-react";
import { toast } from "sonner";

type Turn = { role: "you" | "clarity"; text: string; ts: number };

const RESPONSES = [
  "I hear you. Take a breath. What feels heaviest right now?",
  "That makes sense. Can you name one thread underneath this?",
  "Mm. You don't have to fix it yet. Just notice.",
  "Stay with that for a moment. What does your body say?",
  "That sounds tiring. What's one small thing that would help?",
];

export default function VoiceCompanion() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const firstName = profile?.display_name?.split(" ")[0] ?? "friend";

  const [turns, setTurns] = useState<Turn[]>([
    { role: "clarity", text: `Hi ${firstName}. I'm here. Take your time — speak when you're ready.`, ts: Date.now() },
  ]);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const recRef = useRef<any>(null);
  const speechSupported = typeof window !== "undefined" &&
    ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const speak = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95; u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  };

  const respond = (userText: string) => {
    const reply = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];
    setTimeout(() => {
      setTurns(t => [...t, { role: "clarity", text: reply, ts: Date.now() }]);
      speak(reply);
    }, 800);
  };

  const startListen = () => {
    if (!speechSupported) { toast.error("Voice not supported in this browser. Try Chrome."); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = navigator.language || "en-US";
    let finalText = "";
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t + " ";
        else interim += t;
      }
      setInterim(interim);
    };
    rec.onend = () => {
      setListening(false);
      const text = (finalText + interim).trim();
      setInterim("");
      if (text.length >= 3) {
        setTurns(t => [...t, { role: "you", text, ts: Date.now() }]);
        respond(text);
      }
    };
    rec.onerror = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  };
  const stopListen = () => recRef.current?.stop?.();

  useEffect(() => () => { recRef.current?.stop?.(); window.speechSynthesis?.cancel?.(); }, []);

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8 min-h-screen flex flex-col">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Voice mode</p>
          <p className="serif text-base mt-0.5">Clarity</p>
        </div>
        <div className="w-10" />
      </div>

      {/* Orb */}
      <div className="flex flex-col items-center justify-center py-6">
        <div className="relative w-44 h-44 grid place-items-center">
          <span className={`absolute inset-0 rounded-full bg-gradient-clarity ${listening ? "animate-breathe" : "opacity-80"}`} />
          {listening && <span className="absolute -inset-4 rounded-full border border-primary/30 animate-breathe" />}
          {listening && <span className="absolute -inset-10 rounded-full border border-primary/15 animate-breathe" style={{ animationDelay: "0.4s" }} />}
          <div className="relative w-20 h-20 rounded-full bg-background/30 backdrop-blur-xl grid place-items-center text-primary-foreground">
            <Sparkles className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Transcript */}
      <div className="flex-1 overflow-y-auto rounded-3xl bg-card border border-border/60 p-4 space-y-3">
        {turns.map((t, i) => (
          <div key={i} className={`flex ${t.role === "you" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug ${
              t.role === "you" ? "bg-primary text-primary-foreground" : "bg-surface-elevated text-foreground"
            }`}>
              {t.text}
            </div>
          </div>
        ))}
        {interim && (
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug bg-primary/30 text-foreground italic">
              {interim}
            </div>
          </div>
        )}
      </div>

      <Button
        onClick={listening ? stopListen : startListen}
        size="lg"
        className="mt-4 w-full rounded-full"
      >
        {listening ? <><Square className="w-4 h-4" fill="currentColor" /> Tap to stop</> : <><Mic className="w-4 h-4" /> Tap to speak</>}
      </Button>
    </div>
  );
}
