import React, { useEffect, useRef, useState, useCallback } from "react";
import { GameEngine } from "./game/engine";
import { ChoiceOption } from "./game/types";
import { AudioManager } from "./game/audio";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [activeChoice, setActiveChoice] = useState<{
    text?: string;
    options: ChoiceOption[];
  } | null>(null);

  // Initialize engine on mount
  useEffect(() => {
    if (!canvasRef.current) return;

    // Check URL parameters for level if requested
    const params = new URLSearchParams(window.location.search);
    const initialLevel = params.get("level") || "school";

    const soundPref = localStorage.getItem("tm_sound") !== "false";
    const motionPref = localStorage.getItem("tm_reduced_motion") === "true";

    const engine = new GameEngine(canvasRef.current, initialLevel);
    engineRef.current = engine;
    engine.settings.soundEnabled = soundPref;
    engine.settings.reducedMotion = motionPref;

    engine.onStateChange = (newState) => {
      if (newState === "CHOICE" && engine.activeChoice) {
        setActiveChoice({
          text: engine.activeChoice.event.text,
          options: engine.activeChoice.options
        });
      } else {
        setActiveChoice(null);
      }
    };

    engine.start();

    return () => {
      engine.stop();
    };
  }, []);

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!engineRef.current) return;
      const eng = engineRef.current;

      // In Choice state, allow keyboard selection
      if (eng.state === "CHOICE" && eng.activeChoice) {
        if (e.code === "Digit1" || e.code === "KeyA" || e.code === "ArrowLeft") {
          e.preventDefault();
          if (eng.activeChoice.options[0]) {
            eng.selectChoice(eng.activeChoice.options[0]);
            return;
          }
        }
        if (e.code === "Digit2" || e.code === "KeyD" || e.code === "ArrowRight") {
          e.preventDefault();
          if (eng.activeChoice.options[1]) {
            eng.selectChoice(eng.activeChoice.options[1]);
            return;
          }
        }
      }

      if (e.code === "Space" || e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        eng.keys.jump = true;
        eng.keys.hold = true;

        if (eng.state === "TITLE") {
          AudioManager.unlock();
          eng.startGame();
        } else if (eng.state === "ENDING" && eng.endingStep >= 4) {
          eng.skipToLevel("school");
        }
      }

      if (e.code === "KeyS" || e.code === "ArrowDown") {
        e.preventDefault();
        eng.keys.duck = true;
      }

      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        eng.keys.left = true;
      }

      if (e.code === "KeyD" || e.code === "ArrowRight") {
        eng.keys.right = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (!engineRef.current) return;
      const eng = engineRef.current;

      if (e.code === "Space" || e.code === "KeyW" || e.code === "ArrowUp") {
        eng.keys.jump = false;
        eng.keys.hold = false;
      }

      if (e.code === "KeyS" || e.code === "ArrowDown") {
        eng.keys.duck = false;
      }

      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        eng.keys.left = false;
      }

      if (e.code === "KeyD" || e.code === "ArrowRight") {
        eng.keys.right = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Touch control callbacks
  const handleTouchDuckStart = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (engineRef.current) engineRef.current.keys.duck = true;
  }, []);

  const handleTouchDuckEnd = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (engineRef.current) engineRef.current.keys.duck = false;
  }, []);

  const handleTouchActionStart = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!engineRef.current) return;
    AudioManager.unlock();
    const eng = engineRef.current;

    if (eng.state === "TITLE") {
      eng.startGame();
      return;
    }
    if (eng.state === "ENDING" && eng.endingStep >= 4) {
      eng.skipToLevel("school");
      return;
    }

    eng.keys.jump = true;
    eng.keys.hold = true;
  }, []);

  const handleTouchActionEnd = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!engineRef.current) return;
    engineRef.current.keys.jump = false;
    engineRef.current.keys.hold = false;
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-neutral-100 p-2 sm:p-4 select-none">
      {/* Game Stage Shell */}
      <main
        id="game-shell"
        className="relative w-full max-w-[960px] aspect-[960/540] bg-black rounded-lg overflow-hidden shadow-2xl border border-neutral-800/80"
        onClick={() => {
          if (engineRef.current && engineRef.current.state === "TITLE") {
            AudioManager.unlock();
            engineRef.current.startGame();
          }
        }}
      >
        {/* Logical Canvas (960 x 540) */}
        <canvas
          id="gameCanvas"
          ref={canvasRef}
          width={960}
          height={540}
          className="w-full h-full block"
          style={{ imageRendering: "pixelated" }}
        />

        {/* UI Overlay Layer (Choice dialogs & Interactions) */}
        <div id="ui-layer" className="absolute inset-0 pointer-events-none flex flex-col justify-end">
          {activeChoice && (
            <div className="pointer-events-auto bg-neutral-950/95 border-t border-neutral-700/80 p-3 sm:p-5 flex flex-col items-center gap-3.5 backdrop-blur-lg shadow-2xl animate-fade-in">
              <div className="flex flex-col items-center gap-1 max-w-xl text-center">
                <span className="text-[10px] sm:text-xs font-mono tracking-widest text-rose-400 uppercase font-semibold">
                  A Moment of Choice
                </span>
                {activeChoice.text && (
                  <p className="font-serif text-sm sm:text-base md:text-lg text-neutral-100 font-medium">
                    {activeChoice.text}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl px-2">
                {activeChoice.options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    id={`choice-${opt.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      engineRef.current?.selectChoice(opt);
                    }}
                    className={`group p-3 sm:p-4 rounded-xl text-left transition-all border flex flex-col justify-between gap-1 shadow-md hover:scale-[1.02] active:scale-[0.98] ${
                      idx === 0
                        ? "bg-rose-950/40 hover:bg-rose-900/50 border-rose-800/60 text-rose-100 hover:border-rose-500"
                        : "bg-slate-900/50 hover:bg-slate-800/60 border-slate-700/70 text-slate-100 hover:border-slate-500"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs sm:text-sm tracking-wide">
                        {opt.label}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-neutral-400 group-hover:text-white">
                        [{idx + 1}]
                      </span>
                    </div>
                    {opt.actionText && (
                      <p className="text-[11px] sm:text-xs text-neutral-300 italic opacity-90 leading-snug">
                        {opt.actionText}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Mobile / Touch Layer */}
        <div
          id="touch-layer"
          className="absolute inset-0 pointer-events-none flex justify-between items-end p-3 sm:p-5"
        >
          {/* Left Side: Duck Button */}
          <button
            id="touch-duck-btn"
            onTouchStart={handleTouchDuckStart}
            onTouchEnd={handleTouchDuckEnd}
            onMouseDown={handleTouchDuckStart}
            onMouseUp={handleTouchDuckEnd}
            className="pointer-events-auto w-20 h-16 sm:w-24 sm:h-18 rounded-xl bg-neutral-900/50 hover:bg-neutral-900/80 border border-neutral-700/60 text-neutral-300 active:bg-rose-950/80 active:border-rose-500 active:scale-95 transition-all flex flex-col items-center justify-center backdrop-blur-sm select-none font-mono text-xs font-bold shadow-lg"
          >
            <span>DUCK</span>
            <span className="text-[10px] text-neutral-400 font-sans">S / ↓</span>
          </button>

          {/* Right Side: Jump / Hold Button */}
          <button
            id="touch-action-btn"
            onTouchStart={handleTouchActionStart}
            onTouchEnd={handleTouchActionEnd}
            onMouseDown={handleTouchActionStart}
            onMouseUp={handleTouchActionEnd}
            className="pointer-events-auto w-24 h-16 sm:w-28 sm:h-18 rounded-xl bg-neutral-900/50 hover:bg-neutral-900/80 border border-neutral-700/60 text-neutral-300 active:bg-sky-950/80 active:border-sky-500 active:scale-95 transition-all flex flex-col items-center justify-center backdrop-blur-sm select-none font-mono text-xs font-bold shadow-lg"
          >
            <span>JUMP / HOLD</span>
            <span className="text-[10px] text-neutral-400 font-sans">SPACE / W</span>
          </button>
        </div>
      </main>

      {/* Footer Instructions / Mechanical Legend */}
      <footer className="w-full max-w-[960px] py-2 px-3 text-center text-neutral-500 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 mt-2">
        <div className="flex items-center gap-3">
          <span><kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-neutral-400">Space</kbd> / <kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-neutral-400">W</kbd> Jump</span>
          <span><kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-neutral-400">S</kbd> Duck</span>
          <span><kbd className="px-1.5 py-0.5 bg-neutral-900 border border-neutral-800 rounded text-neutral-400">Hold Space</kbd> Connect / Hold Hand</span>
        </div>
        <div className="text-[11px] text-neutral-600">
          TOO MUCH · Narrative Platformer
        </div>
      </footer>
    </div>
  );
}
