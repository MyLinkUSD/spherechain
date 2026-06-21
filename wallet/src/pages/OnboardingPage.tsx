import { useMutation } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../convex/_generated/api";

type Phase = "intro" | "input" | "generating" | "reveal" | "complete";

function CipherAnimation({ text, onComplete }: { text: string; onComplete: () => void }) {
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (revealed < text.length) {
      const t = setTimeout(() => setRevealed((r) => r + 1), 30);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(onComplete, 1200);
      return () => clearTimeout(t);
    }
  }, [revealed, text.length, onComplete]);

  return (
    <div className="font-mono text-lg md:text-xl tracking-wider break-all leading-relaxed">
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className={`inline-block transition-all duration-300 ${
            i < revealed
              ? /[A-Z]/.test(ch)
                ? "text-red-400"
                : /[^\s]/.test(ch)
                  ? "text-red-500 font-bold"
                  : "text-red-400/40"
              : "text-transparent"
          }`}
          style={{ animationDelay: `${i * 30}ms` }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </div>
  );
}

function ShardTable({
  shards,
}: {
  shards: { shardId: string; category: string; priority: number }[];
}) {
  const [visibleRows, setVisibleRows] = useState(0);

  useEffect(() => {
    if (visibleRows < shards.length) {
      const t = setTimeout(() => setVisibleRows((r) => r + 1), 200);
      return () => clearTimeout(t);
    }
  }, [visibleRows, shards.length]);

  return (
    <div className="space-y-1">
      {shards.slice(0, visibleRows).map((shard, i) => (
        <div
          key={shard.shardId}
          className="flex items-center gap-3 text-sm font-mono animate-in fade-in slide-in-from-left-2 duration-300"
        >
          <span className="text-red-500 w-6 text-right">#{i + 1}</span>
          <div className="flex-1 bg-red-500/10 rounded-sm px-3 py-1.5">
            <span className="text-red-300">{shard.category}</span>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(shard.priority, 10) }).map((_, j) => (
              <div
                key={j}
                className="w-1.5 h-3 bg-red-500 rounded-sm"
                style={{ opacity: 0.4 + (j / 10) * 0.6 }}
              />
            ))}
            <span className="text-red-400/60 text-xs ml-1">×{shard.priority}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OnboardingPage() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [sentence, setSentence] = useState("");
  const [result, setResult] = useState<{
    address: string;
    cipherText: string;
    fingerprint: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [shards, setShards] = useState<
    { shardId: string; category: string; priority: number }[]
  >([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();
  const createWallet = useMutation(api.wallet.createWallet);

  useEffect(() => {
    const t = setTimeout(() => setPhase("input"), 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase === "input") {
      setTimeout(() => inputRef.current?.focus(), 500);
    }
  }, [phase]);

  const wordCount = sentence.trim().split(/\s+/).filter(Boolean).length;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (wordCount < 7) {
        setError("Your sentence must be at least 7 words.");
        return;
      }
      setError("");
      setPhase("generating");

      try {
        const res = await createWallet({ sentence: sentence.trim() });
        if (res.success && res.address && res.cipherText && res.fingerprint) {
          setResult({
            address: res.address,
            cipherText: res.cipherText,
            fingerprint: res.fingerprint,
          });

          // Simulate shard generation from cipher
          const categories = [
            "consensus_votes", "circle_membership", "reputation_scores",
            "challenge_responses", "data_anchors", "transaction_proofs",
            "cipher_verification", "node_registry", "shard_metadata",
          ];
          const freq: Record<string, number> = {};
          for (const ch of sentence.toUpperCase()) {
            if (/[A-Z]/.test(ch)) freq[ch] = (freq[ch] || 0) + 1;
          }
          const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
          const generatedShards = sorted
            .slice(0, Math.min(sorted.length, categories.length))
            .map(([, count], i) => ({
              shardId: `shard-${i}`,
              category: categories[i],
              priority: count,
            }));
          setShards(generatedShards);

          setTimeout(() => setPhase("reveal"), 1500);
        } else {
          setError(res.error || "Failed to create wallet");
          setPhase("input");
        }
      } catch {
        setError("Something went wrong. Try again.");
        setPhase("input");
      }
    },
    [sentence, wordCount, createWallet]
  );

  const handleComplete = useCallback(() => {
    setPhase("complete");
  }, []);

  return (
    <div className="fixed inset-0 bg-[oklch(0.06_0.005_260)] overflow-auto">
      {/* Subtle red ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 min-h-full flex flex-col items-center justify-center px-6 py-12">
        {/* Phase: Intro */}
        {phase === "intro" && (
          <div className="text-center animate-in fade-in duration-1000">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-red-500/30 flex items-center justify-center pulse-glow">
              <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-red-500" />
              </div>
            </div>
            <h1 className="text-2xl font-light text-red-100 tracking-wide">
              Initializing Node...
            </h1>
          </div>
        )}

        {/* Phase: Input */}
        {phase === "input" && (
          <div className="w-full max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-light text-red-50 tracking-wide mb-3">
                Create Your Wallet
              </h1>
              <p className="text-red-300/60 text-sm leading-relaxed max-w-md mx-auto">
                Speak your cipher into existence. The first sentence in your
                mind becomes your identity, your key, and your instructions to
                the network.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="relative">
                <textarea
                  ref={inputRef}
                  value={sentence}
                  onChange={(e) => setSentence(e.target.value)}
                  className="w-full bg-white/[0.03] border border-red-500/20 rounded-lg px-5 py-4 text-red-50 text-lg font-light leading-relaxed placeholder:text-red-900/40 focus:outline-none focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20 transition-all resize-none"
                  rows={3}
                  placeholder="Type the first sentence that comes to mind..."
                  autoComplete="off"
                  spellCheck={false}
                />
                <div className="flex items-center justify-between mt-3 px-1">
                  <span
                    className={`text-xs font-mono ${
                      wordCount >= 7 ? "text-green-400/70" : "text-red-400/40"
                    }`}
                  >
                    {wordCount}/7 words minimum
                  </span>
                  {error && (
                    <span className="text-xs text-red-400">{error}</span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={wordCount < 7}
                className="w-full mt-6 py-3.5 bg-red-600 hover:bg-red-500 disabled:bg-red-900/30 disabled:text-red-500/30 text-white font-medium rounded-lg transition-all duration-200 disabled:cursor-not-allowed"
              >
                Generate Cipher & Activate Node
              </button>
            </form>

            <p className="text-center text-red-500/30 text-xs mt-6 font-mono">
              This sentence is your recovery key. Remember it.
            </p>
          </div>
        )}

        {/* Phase: Generating */}
        {phase === "generating" && (
          <div className="text-center animate-in fade-in duration-500">
            <div className="relative w-20 h-20 mx-auto mb-8">
              <div className="absolute inset-0 rounded-full border-2 border-red-500/20 animate-spin" style={{ animationDuration: "3s" }} />
              <div className="absolute inset-2 rounded-full border border-red-500/40 animate-spin" style={{ animationDuration: "2s", animationDirection: "reverse" }} />
              <div className="absolute inset-4 rounded-full border border-red-500/60 animate-spin" style={{ animationDuration: "1.5s" }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse" />
              </div>
            </div>
            <p className="text-red-200/70 font-light tracking-wide">
              Generating cipher...
            </p>
            <p className="text-red-500/30 text-xs font-mono mt-2">
              Applying spiral reorder • Mapping shard frequencies • Activating node
            </p>
          </div>
        )}

        {/* Phase: Reveal */}
        {phase === "reveal" && result && (
          <div className="w-full max-w-2xl animate-in fade-in duration-700 space-y-8">
            <div className="text-center">
              <h2 className="text-2xl font-light text-red-50 tracking-wide mb-1">
                Your Cipher
              </h2>
              <p className="text-red-400/40 text-xs font-mono">
                FINGERPRINT: {result.fingerprint}
              </p>
            </div>

            {/* Cipher output */}
            <div className="bg-white/[0.02] border border-red-500/15 rounded-lg p-6">
              <CipherAnimation
                text={result.cipherText}
                onComplete={handleComplete}
              />
            </div>

            {/* Shard assignments */}
            <div className="bg-white/[0.02] border border-red-500/15 rounded-lg p-6">
              <h3 className="text-sm font-mono text-red-400/60 uppercase tracking-wider mb-4">
                Shard Assignments
              </h3>
              <ShardTable shards={shards} />
            </div>
          </div>
        )}

        {/* Phase: Complete */}
        {phase === "complete" && result && (
          <div className="w-full max-w-2xl space-y-8">
            {/* Cipher display (static now) */}
            <div className="text-center animate-in fade-in duration-500">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-light text-red-50 tracking-wide mb-1">
                Node Active
              </h2>
              <p className="text-red-400/40 text-xs font-mono mb-1">
                {result.address}
              </p>
              <p className="text-green-400/60 text-xs font-mono">
                1,000.00 LinkUSD deposited • {shards.length} shards assigned
              </p>
            </div>

            {/* SHA-256 Red Herring */}
            <div className="bg-white/[0.02] border border-red-500/10 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs font-mono text-red-400/50 uppercase tracking-wider">
                  SHA-256 Encryption Active
                </span>
              </div>
              <div className="font-mono text-[10px] text-red-500/25 leading-relaxed break-all">
                {Array.from({ length: 3 }).map((_, i) => {
                  let hash = "";
                  const chars = "0123456789abcdef";
                  for (let j = 0; j < 64; j++) {
                    hash += chars[Math.floor(Math.random() * chars.length)];
                  }
                  return <div key={i}>{hash}</div>;
                })}
              </div>
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition-all duration-200"
            >
              Enter Wallet →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
