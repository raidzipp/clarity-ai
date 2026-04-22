import { useEffect, useRef, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react";
import { TRACKS } from "./AudioLibrary";

export default function AudioPlayer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const track = TRACKS.find(t => t.id === id) ?? TRACKS[0];
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (playing) {
      intervalRef.current = window.setInterval(() => {
        setElapsed(e => {
          if (e + 1 >= track.duration_seconds) { setPlaying(false); return track.duration_seconds; }
          return e + 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, track.duration_seconds]);

  const pct = (elapsed / track.duration_seconds) * 100;
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="mx-auto max-w-md px-5 pt-4 pb-8 min-h-screen flex flex-col">
      <button onClick={() => navigate(-1)} aria-label="Back" className="w-10 h-10 -ml-2 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-surface-elevated transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="flex-1 flex flex-col items-center justify-center text-center">
        {/* Breathing visual */}
        <div className="relative w-56 h-56 grid place-items-center">
          <span
            className={`absolute inset-0 rounded-full ${playing ? "animate-breathe" : ""}`}
            style={{ background: `radial-gradient(circle at center, ${track.color} 0%, transparent 70%)`, opacity: 0.6 }}
          />
          <span
            className={`absolute inset-8 rounded-full border ${playing ? "animate-breathe" : ""}`}
            style={{ borderColor: track.color, opacity: 0.4, animationDelay: "0.6s" }}
          />
          <div className="relative w-32 h-32 rounded-full grid place-items-center" style={{ background: `${track.color}` }}>
            <span className="serif text-2xl text-primary-foreground">
              {playing ? "Inhale" : "Ready"}
            </span>
          </div>
        </div>

        <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground mt-8">{track.subtitle}</p>
        <h1 className="serif text-3xl mt-1.5 text-balance">{track.title}</h1>
        <p className="text-sm text-muted-foreground mt-3 max-w-xs text-pretty">{track.description}</p>
      </div>

      {/* Progress */}
      <div className="w-full">
        <div className="h-1.5 rounded-full bg-surface-elevated overflow-hidden">
          <div className="h-full transition-all" style={{ width: `${pct}%`, background: track.color }} />
        </div>
        <div className="flex justify-between mt-2 text-[11px] text-muted-foreground tabular-nums">
          <span>{fmt(elapsed)}</span>
          <span>{fmt(track.duration_seconds)}</span>
        </div>

        {/* Controls */}
        <div className="mt-5 flex items-center justify-center gap-5">
          <button
            onClick={() => setElapsed(0)}
            aria-label="Restart"
            className="w-12 h-12 rounded-full grid place-items-center bg-surface-elevated text-foreground hover:bg-surface-glow transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={() => setPlaying(p => !p)}
            aria-label={playing ? "Pause" : "Play"}
            className="w-16 h-16 rounded-full grid place-items-center bg-gradient-clarity text-primary-foreground shadow-glow active:scale-95 transition-transform"
          >
            {playing ? <Pause className="w-6 h-6" fill="currentColor" /> : <Play className="w-6 h-6 ml-0.5" fill="currentColor" />}
          </button>
          <Link
            to="/library"
            className="w-12 h-12 rounded-full grid place-items-center bg-surface-elevated text-foreground hover:bg-surface-glow transition-colors text-xs"
          >
            ···
          </Link>
        </div>
      </div>
    </div>
  );
}
