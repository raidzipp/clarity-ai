import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ClarityCard, ClarityResult } from "@/components/ClarityCard";
import { ArrowLeft, Send, Mic, Type, Square } from "lucide-react";
import { toast } from "sonner";

const PROMPTS = [
  "What's loudest in your head right now?",
  "If your mind had a tab open, what is it?",
  "What's been replaying today?",
  "Name the feeling. Don't fix it yet.",
];

type Mode = "voice" | "text";

export default function ClearMyMind() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { refreshProfile } = useAuth();
  const initialMode: Mode = (params.get("mode") as Mode) === "text" ? "text" : "voice";
  const [mode, setMode] = useState<Mode>(initialMode);

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClarityResult | null>(null);
  const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);

  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);
  const speechSupported = typeof window !== "undefined" &&
    ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const startListen = () => {
    if (!speechSupported) {
      toast.error("Voice input isn't supported in this browser. Try Chrome.");
      setMode("text");
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = navigator.language || "en-US";
    let finalText = text;
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t + " ";
        else interim += t;
      }
      setText((finalText + interim).trimStart());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  };

  const stopListen = () => {
    recRef.current?.stop?.();
    setListening(false);
  };

  useEffect(() => {
    return () => { recRef.current?.stop?.(); };
  }, []);

  const submit = async () => {
    if (listening) stopListen();
    const trimmed = text.trim();
    if (trimmed.length < 3) { toast.error("Share a bit more so I can help."); return; }
    if (trimmed.length > 5000) { toast.error("Try keeping it under 5000 characters."); return; }
    setLoading(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("clarity-engine", {
        body: { rawInput: trimmed, mode: "thought_dump" },
      });
      if (error) {
        const ctx: any = error.context;
        const status = ctx?.status;
        if (status === 429) toast.error("Lots of requests right now. Try again in a moment.");
        else if (status === 402) toast.error("AI credits exhausted. Add credits in workspace settings.");
        else toast.error(error.message || "Something went wrong");
        return;
      }
      if ((data as any)?.error) { toast.error((data as any).error); return; }
      setResult(data as ClarityResult);
      // Refresh profile so the dashboard clarity score reflects the new session
      refreshProfile();
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="mx-auto max-w-md px-5 pt-5 pb-10 min-h-screen">
        <button onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 mb-5">
          <ArrowLeft className="w-4 h-4" /> Home
        </button>
        <ClarityCard result={result} originalInput={text} />
        <div className="mt-7 flex flex-col gap-2.5">
          <Button onClick={() => navigate("/")} size="lg" className="rounded-full">Back to home</Button>
          <Button variant="ghost" onClick={() => { setResult(null); setText(""); }} className="rounded-full">Another thought</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-5 pt-5 pb-10 min-h-screen flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <button onClick={() => navigate("/")} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        {/* Mode toggle */}
        <div className="inline-flex glass rounded-full p-1 text-xs">
          <button
            onClick={() => { setMode("voice"); }}
            className={`px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 transition-all ${mode === "voice" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            <Mic className="w-3.5 h-3.5" /> Voice
          </button>
          <button
            onClick={() => { if (listening) stopListen(); setMode("text"); }}
            className={`px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 transition-all ${mode === "text" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            <Type className="w-3.5 h-3.5" /> Text
          </button>
        </div>
        <div className="w-10" />
      </div>

      <div className="animate-float-up mt-2">
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Clear my mind</p>
        <h1 className="serif text-3xl mt-1.5 text-balance leading-tight">{prompt}</h1>
      </div>

      {mode === "voice" ? (
        <div className="flex-1 flex flex-col items-center justify-center mt-8 animate-float-up" style={{ animationDelay: "0.05s" }}>
          {/* Voice orb */}
          <button
            onClick={listening ? stopListen : startListen}
            aria-label={listening ? "Stop listening" : "Start speaking"}
            className="relative w-44 h-44 rounded-full grid place-items-center transition-transform active:scale-95"
          >
            <span className={`absolute inset-0 rounded-full bg-gradient-clarity ${listening ? "animate-breathe" : "opacity-90"}`} />
            {listening && <span className="absolute -inset-4 rounded-full border border-primary/40 animate-breathe" />}
            {listening && <span className="absolute -inset-10 rounded-full border border-primary/15 animate-breathe" style={{ animationDelay: "0.4s" }} />}
            <span className="relative w-20 h-20 rounded-full bg-background/20 backdrop-blur-xl grid place-items-center text-primary-foreground">
              {listening ? <Square className="w-7 h-7" fill="currentColor" /> : <Mic className="w-9 h-9" />}
            </span>
          </button>
          <p className="text-sm text-muted-foreground mt-6 text-center max-w-xs text-pretty">
            {listening ? "Listening… speak naturally. Tap to stop." : "Tap to speak. I'll capture every word."}
          </p>

          {text && (
            <div className="mt-6 w-full glass rounded-2xl p-4 max-h-40 overflow-y-auto">
              <p className="text-sm leading-relaxed text-pretty whitespace-pre-wrap">{text}</p>
            </div>
          )}

          <div className="mt-6 w-full flex gap-2">
            <Button variant="ghost" onClick={() => setMode("text")} className="flex-1 rounded-full">
              <Type className="w-4 h-4" /> Edit text
            </Button>
            <Button onClick={submit} disabled={loading || text.trim().length < 3} size="lg" className="flex-1 rounded-full">
              {loading ? "Finding clarity…" : <>Find clarity <Send className="w-4 h-4" /></>}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="glass rounded-3xl p-4 mt-6 shadow-card animate-float-up flex-1 flex flex-col" style={{ animationDelay: "0.05s" }}>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start anywhere. I'll listen."
              maxLength={5000}
              className="bg-transparent border-0 focus-visible:ring-0 resize-none text-base leading-relaxed p-2 flex-1 min-h-[200px]"
              disabled={loading}
              autoFocus
            />
            <div className="flex items-center justify-between mt-1 px-1.5">
              <button
                type="button"
                onClick={() => setMode("voice")}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <Mic className="w-3.5 h-3.5" /> Speak instead
              </button>
              <span className="text-[11px] text-muted-foreground tabular-nums">{text.length}/5000</span>
            </div>
          </div>

          <Button onClick={submit} disabled={loading || text.trim().length < 3} size="lg" className="mt-5 w-full rounded-full">
            {loading ? (
              <>
                <span className="w-2 h-2 rounded-full bg-primary-foreground animate-breathe mr-1" />
                Finding clarity…
              </>
            ) : (
              <>Find clarity <Send className="w-4 h-4" /></>
            )}
          </Button>
        </>
      )}

      {loading && (
        <div className="mt-6 glass rounded-2xl p-5 animate-float-up">
          <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Reading between your lines…</div>
          <div className="space-y-2">
            <div className="h-2.5 rounded-full bg-surface-elevated overflow-hidden"><div className="h-full w-full animate-shimmer" /></div>
            <div className="h-2.5 rounded-full bg-surface-elevated overflow-hidden w-4/5"><div className="h-full w-full animate-shimmer" /></div>
            <div className="h-2.5 rounded-full bg-surface-elevated overflow-hidden w-3/5"><div className="h-full w-full animate-shimmer" /></div>
          </div>
        </div>
      )}
    </div>
  );
}
