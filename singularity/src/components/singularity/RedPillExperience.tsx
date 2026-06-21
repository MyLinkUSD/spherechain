import { useMutation } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { MatrixRain } from "./MatrixRain";

interface RedPillExperienceProps {
  sessionId: string;
}

export function RedPillExperience({ sessionId }: RedPillExperienceProps) {
  const [phase, setPhase] = useState<
    "flash" | "rain" | "message" | "email" | "sent"
  >("flash");
  const [showArrow, setShowArrow] = useState(false);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    entryNumber?: number;
  } | null>(null);
  const [titleText, setTitleText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const submitEmail = useMutation(api.singularity.submitRedPillEmail);

  // Phase transitions
  useEffect(() => {
    // Brief white/red flash
    const t1 = setTimeout(() => setPhase("rain"), 200);
    const t2 = setTimeout(() => setPhase("message"), 2500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Typewriter for title
  useEffect(() => {
    if (phase !== "message") return;

    const fullText = "let me show you something...";
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setTitleText(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(interval);
        setTimeout(() => {
          setShowArrow(true);
          setTimeout(() => {
            setPhase("email");
            setTimeout(() => inputRef.current?.focus(), 300);
          }, 1200);
        }, 800);
      }
    }, 70);

    return () => clearInterval(interval);
  }, [phase]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.trim() || sending) return;

      setSending(true);
      try {
        const res = await submitEmail({ email: email.trim(), sessionId });
        setResult(res);
        setPhase("sent");
      } catch {
        setResult({
          success: false,
          message: "Something went wrong. Try again.",
        });
      } finally {
        setSending(false);
      }
    },
    [email, sending, submitEmail, sessionId],
  );

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Red flash */}
      {phase === "flash" && (
        <div className="absolute inset-0 bg-red-600 animate-pulse z-50" />
      )}

      {/* Matrix rain background */}
      {phase !== "flash" && <MatrixRain color="red" opacity={0.6} />}

      {/* Content overlay */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6">
        {/* Title: "let me show you something..." */}
        {(phase === "message" || phase === "email" || phase === "sent") && (
          <div
            className={`transition-all duration-1000 ${phase === "email" || phase === "sent" ? "translate-y-[-80px]" : ""}`}
          >
            <h1 className="text-2xl md:text-4xl font-light text-red-100 tracking-wider text-center font-mono">
              {titleText}
              {phase === "message" && titleText.length < 28 && (
                <span className="inline-block w-[2px] h-[1em] ml-1 bg-red-400 animate-pulse align-middle" />
              )}
            </h1>
          </div>
        )}

        {/* Arrow */}
        {showArrow && phase !== "sent" && (
          <div
            className={`transition-all duration-700 mt-8 ${phase === "email" ? "translate-y-[-60px]" : ""}`}
          >
            <svg
              width="24"
              height="60"
              viewBox="0 0 24 60"
              className="text-red-500/60 animate-bounce"
            >
              <path
                d="M12 0 L12 50 M4 42 L12 54 L20 42"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
              />
            </svg>
          </div>
        )}

        {/* Email input */}
        {phase === "email" && (
          <form
            onSubmit={handleSubmit}
            className="mt-4 w-full max-w-md animate-in fade-in duration-700"
          >
            <div className="relative">
              <input
                ref={inputRef}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your email"
                disabled={sending}
                className="w-full bg-transparent border-b-2 border-red-800/50 text-red-100 text-center text-xl py-4 px-4 font-mono tracking-wider placeholder:text-red-900/50 focus:outline-none focus:border-red-500 transition-colors disabled:opacity-50"
                autoComplete="email"
              />
              {email && (
                <button
                  type="submit"
                  disabled={sending}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 hover:text-red-300 transition-colors disabled:opacity-50"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
          </form>
        )}

        {/* Sent confirmation */}
        {phase === "sent" && result && (
          <div className="mt-4 text-center animate-in fade-in duration-1000 max-w-lg">
            {result.success ? (
              <>
                <div className="border border-red-800/30 rounded-xl bg-red-950/20 backdrop-blur-sm p-8 mb-6">
                  <p className="text-red-400/50 text-xs uppercase tracking-[0.4em] mb-4">
                    Entry #{result.entryNumber} of 25
                  </p>
                  <p className="text-red-100 text-lg font-light mb-6 leading-relaxed">
                    Check your inbox.
                  </p>
                  <p className="text-red-300/40 text-sm font-mono italic">
                    "Can you figure it out?"
                  </p>
                </div>
                <p className="text-red-900/60 text-xs tracking-widest uppercase">
                  The rabbit hole awaits
                </p>
              </>
            ) : (
              <div className="border border-red-800/30 rounded-xl bg-red-950/20 backdrop-blur-sm p-8">
                <p className="text-red-300 text-lg font-light">
                  {result.message}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
