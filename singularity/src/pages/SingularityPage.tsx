import { useMutation } from "convex/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../convex/_generated/api";
import { BluePillResult } from "../components/singularity/BluePillResult";
import { RedPillExperience } from "../components/singularity/RedPillExperience";
import { Sphere } from "../components/singularity/Sphere";
import { TypewriterText } from "../components/singularity/TypewriterText";

type Phase =
  | "void" // Black screen, nothing
  | "sphere-appear" // Sphere fades in
  | "inscription" // Text types out
  | "choice" // Input appears
  | "blue-transition" // Shifting to blue
  | "blue-result" // Blue pill result
  | "red-transition" // Shifting to red
  | "red-experience"; // Full red pill experience

export function SingularityPage() {
  const [phase, setPhase] = useState<Phase>("void");
  const [inputValue, setInputValue] = useState("");
  const [inscriptionDone, setInscriptionDone] = useState(false);
  const [spherePhase, setSpherePhase] = useState<
    "idle" | "blue" | "red" | "hidden"
  >("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  const sessionId = useMemo(() => {
    const stored = sessionStorage.getItem("singularity_session");
    if (stored) return stored;
    const id = crypto.randomUUID();
    sessionStorage.setItem("singularity_session", id);
    return id;
  }, []);

  const chooseBluePill = useMutation(api.singularity.chooseBluePill);
  const chooseRedPill = useMutation(api.singularity.chooseRedPill);
  const initCounter = useMutation(api.singularity.initCounter);

  // Init counter on first load
  useEffect(() => {
    initCounter();
  }, [initCounter]);

  // Phase progression
  useEffect(() => {
    // Start with void, then show sphere
    const t1 = setTimeout(() => setPhase("sphere-appear"), 1500);
    const t2 = setTimeout(() => setPhase("inscription"), 3500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const handleInscriptionComplete = useCallback(() => {
    setInscriptionDone(true);
    setTimeout(() => {
      setPhase("choice");
      setTimeout(() => inputRef.current?.focus(), 500);
    }, 1000);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const answer = inputValue.trim().toLowerCase();

      if (answer === "blue") {
        setPhase("blue-transition");
        setSpherePhase("blue");
        await chooseBluePill({ sessionId });
        setTimeout(() => {
          setSpherePhase("hidden");
          setPhase("blue-result");
        }, 2000);
      } else if (answer === "red") {
        setPhase("red-transition");
        setSpherePhase("red");
        await chooseRedPill({ sessionId });
        setTimeout(() => {
          setSpherePhase("hidden");
          setPhase("red-experience");
        }, 1500);
      }
    },
    [inputValue, chooseBluePill, chooseRedPill, sessionId],
  );

  // Red pill full experience
  if (phase === "red-experience") {
    return <RedPillExperience sessionId={sessionId} />;
  }

  // Blue pill result
  if (phase === "blue-result") {
    return <BluePillResult />;
  }

  return (
    <div className="fixed inset-0 bg-black overflow-hidden select-none">
      {/* Subtle background particles */}
      <div className="absolute inset-0 overflow-hidden opacity-30">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 2 + 1,
              height: Math.random() * 2 + 1,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: "rgba(139, 92, 246, 0.4)",
              animation: `float ${8 + Math.random() * 12}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Center content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        {/* The Sphere */}
        <div
          className={`transition-all duration-[2000ms] ${
            phase === "void"
              ? "opacity-0 scale-75"
              : phase === "blue-transition"
                ? "opacity-80 scale-110"
                : phase === "red-transition"
                  ? "opacity-90 scale-95"
                  : "opacity-100 scale-100"
          }`}
        >
          <Sphere phase={spherePhase} size={280} />
        </div>

        {/* Inscription */}
        <div
          className={`mt-10 max-w-xl text-center transition-opacity duration-1000 ${
            phase === "blue-transition" || phase === "red-transition"
              ? "opacity-0"
              : "opacity-100"
          }`}
        >
          {(phase === "inscription" || phase === "choice") && (
            <p className="text-lg md:text-xl text-violet-200/80 font-light leading-relaxed tracking-wide italic">
              <TypewriterText
                text="If you've made it this far, your rabbit hole is just beginning. Red or blue — choose."
                speed={45}
                onComplete={handleInscriptionComplete}
                cursorColor="rgba(139, 92, 246, 0.6)"
              />
            </p>
          )}
        </div>

        {/* Choice input */}
        {phase === "choice" && inscriptionDone && (
          <form
            onSubmit={handleSubmit}
            className="mt-12 animate-in fade-in duration-1000"
          >
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-48 bg-transparent border-b border-violet-800/40 text-violet-100 text-center text-lg py-3 font-mono tracking-[0.3em] placeholder:text-violet-900/40 focus:outline-none focus:border-violet-500/60 transition-colors"
                placeholder="..."
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            {inputValue.trim().toLowerCase() !== "red" &&
              inputValue.trim().toLowerCase() !== "blue" &&
              inputValue.length > 0 && (
                <p className="text-violet-900/50 text-xs text-center mt-3 font-mono">
                  red or blue
                </p>
              )}
          </form>
        )}
      </div>

      {/* CSS for floating particles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.3; }
          25% { transform: translateY(-20px) translateX(10px); opacity: 0.6; }
          50% { transform: translateY(-10px) translateX(-5px); opacity: 0.4; }
          75% { transform: translateY(-30px) translateX(15px); opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
