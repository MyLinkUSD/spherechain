import { useMutation } from "convex/react";
import { type FormEvent, useState } from "react";
import { api } from "../../convex/_generated/api";
import { MatrixRain } from "@/components/MatrixRain";

export function LandingPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const joinWaitlist = useMutation(api.waitlist.join);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus({ type: "loading" });
    try {
      const result = await joinWaitlist({ email: email.trim() });
      setStatus({ type: "success", message: result.message });
      setEmail("");
    } catch {
      setStatus({ type: "error", message: "Something went wrong. Try again." });
    }
  }

  return (
    <div className="relative min-h-screen text-white overflow-x-hidden">
      <MatrixRain />

      {/* Content overlay */}
      <div className="relative z-10">
        {/* ═══ HERO ═══ */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 py-20">
          {/* OrbiSphere logo / circle */}
          <div className="mb-8 relative">
            <div className="w-24 h-24 rounded-full border-2 border-red-500/60 flex items-center justify-center relative">
              <div className="w-16 h-16 rounded-full border border-red-400/40 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-red-600/30 border border-red-500/50" />
              </div>
              {/* Overlapping circle hint */}
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-red-500/20" />
            </div>
          </div>

          <p className="text-red-400 text-sm font-mono tracking-[0.3em] uppercase mb-6">
            LinkUSD × OrbiSphere SphereChain
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-center leading-[1.1] mb-6 max-w-5xl">
            <span className="text-white">Join the future</span>
            <br />
            <span className="text-red-500">or get left behind.</span>
          </h1>

          <p className="text-gray-300 text-lg md:text-xl max-w-3xl text-center leading-relaxed mb-4 font-medium">
            LinkUSD is proud to announce{" "}
            <span className="text-red-400">OrbiSphere SphereChain's</span> decision
            to make us its base currency.
          </p>

          <p className="text-gray-400 text-base md:text-lg max-w-2xl text-center leading-relaxed mb-10">
            The first SphereChain network where your wallet{" "}
            <span className="text-red-400">is</span> the network. Every user is
            a node. Every node has real stake. Stop letting your money make
            everyone else rich.
          </p>

          {/* CTA */}
          <a
            href="#waitlist"
            className="group inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-8 py-4 rounded-full text-lg transition-all duration-300 hover:shadow-[0_0_30px_rgba(220,38,38,0.4)]"
          >
            Join the Network
            <svg
              className="w-5 h-5 transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </a>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <svg
              className="w-6 h-6 text-red-500/50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 14l-7 7m0 0l-7-7"
              />
            </svg>
          </div>
        </section>

        {/* ═══ THE PROBLEM ═══ */}
        <section className="py-20 md:py-32 px-4">
          <div className="max-w-4xl mx-auto">
            <p className="text-red-500 text-sm font-mono tracking-[0.2em] uppercase mb-4">
              The Problem
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-12">
              Your money makes{" "}
              <span className="text-red-500">everyone else</span> rich.
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Traditional */}
              <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur-sm">
                <div className="text-gray-500 text-sm font-mono uppercase tracking-wider mb-4">
                  Traditional Finance
                </div>
                <ul className="space-y-4 text-gray-400">
                  <li className="flex items-start gap-3">
                    <span className="text-red-500/60 mt-1">✕</span>
                    <span>Banks profit from your deposits</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-500/60 mt-1">✕</span>
                    <span>Crypto miners hoard the power</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-500/60 mt-1">✕</span>
                    <span>Validators need massive stake to participate</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-500/60 mt-1">✕</span>
                    <span>You're a user, never an owner</span>
                  </li>
                </ul>
              </div>

              {/* OrbiSphere */}
              <div className="bg-red-950/20 border border-red-500/20 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
                <div className="text-red-400 text-sm font-mono uppercase tracking-wider mb-4">
                  OrbiSphere SphereChain
                </div>
                <ul className="space-y-4 text-gray-300">
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">◉</span>
                    <span>Your wallet is a node — you ARE the network</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">◉</span>
                    <span>Every user mines, just by participating</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">◉</span>
                    <span>No special hardware, no massive stake required</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-red-400 mt-1">◉</span>
                    <span>Your circles. Your chain. Your stake.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ HOW IT WORKS ═══ */}
        <section className="py-20 md:py-32 px-4">
          <div className="max-w-4xl mx-auto">
            <p className="text-red-500 text-sm font-mono tracking-[0.2em] uppercase mb-4">
              How It Works
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-16">
              One sentence.{" "}
              <span className="text-red-500">Infinite power.</span>
            </h2>

            <div className="space-y-0">
              {/* Step 1 */}
              <div className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 font-mono font-bold shrink-0">
                    01
                  </div>
                  <div className="w-px flex-1 bg-gradient-to-b from-red-500/40 to-red-500/0 mt-2" />
                </div>
                <div className="pb-16">
                  <h3 className="text-xl font-semibold mb-2">
                    Download the wallet
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    Get the OrbiSphere wallet app. The moment you download it, you
                    become an active node on the SphereChain network.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 font-mono font-bold shrink-0">
                    02
                  </div>
                  <div className="w-px flex-1 bg-gradient-to-b from-red-500/40 to-red-500/0 mt-2" />
                </div>
                <div className="pb-16">
                  <h3 className="text-xl font-semibold mb-2">
                    Speak your cipher
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    Type the first sentence that comes to mind. That sentence
                    becomes your identity, your shard assignment, your
                    authentication key, and your recovery phrase — all at once.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 font-mono font-bold shrink-0">
                    03
                  </div>
                  <div className="w-px flex-1 bg-gradient-to-b from-red-500/40 to-red-500/0 mt-2" />
                </div>
                <div className="pb-16">
                  <h3 className="text-xl font-semibold mb-2">
                    Build your circles
                  </h3>
                  <p className="text-gray-400 leading-relaxed">
                    Connect with family, friends, and colleagues — through
                    contact import or manual connection. Your social circles
                    become your chain. The more connected you are, the stronger
                    the mesh.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex gap-6 md:gap-10">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-400 font-mono font-bold shrink-0">
                    04
                  </div>
                </div>
                <div className="pb-4">
                  <h3 className="text-xl font-semibold mb-2">Earn by being</h3>
                  <p className="text-gray-400 leading-relaxed">
                    Your wallet-node participates in consensus and earns mining
                    rewards. No special hardware. No massive stake. Just you,
                    being part of the network.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ FEATURES ═══ */}
        <section className="py-20 md:py-32 px-4">
          <div className="max-w-5xl mx-auto">
            <p className="text-red-500 text-sm font-mono tracking-[0.2em] uppercase mb-4 text-center">
              Built Different
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-16 text-center">
              Not a blockchain.{" "}
              <span className="text-red-500">A SphereChain.</span>
            </h2>

            <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
              {/* Feature 1 */}
              <div className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur-sm transition-all duration-300 hover:border-red-500/30 hover:bg-red-950/10">
                <div className="w-12 h-12 rounded-full bg-red-600/15 border border-red-500/30 flex items-center justify-center mb-5">
                  <svg
                    className="w-6 h-6 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">Wallet = Node</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Every wallet is a lightweight node. Download the app, become
                  the network. No separate mining rigs. No validator hardware.
                  Just you.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur-sm transition-all duration-300 hover:border-red-500/30 hover:bg-red-950/10">
                <div className="w-12 h-12 rounded-full bg-red-600/15 border border-red-500/30 flex items-center justify-center mb-5">
                  <svg
                    className="w-6 h-6 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">7× Redundancy</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Every shard is replicated across seven nodes. If one goes
                  down, six remain. The network is practically unstoppable.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur-sm transition-all duration-300 hover:border-red-500/30 hover:bg-red-950/10">
                <div className="w-12 h-12 rounded-full bg-red-600/15 border border-red-500/30 flex items-center justify-center mb-5">
                  <svg
                    className="w-6 h-6 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Circle-Based Trust
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Your social circles — family, friends, colleagues — form the
                  chain mesh. Like chain mail, the overlapping circles create an
                  unbreakable fabric of trust.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 md:p-8 backdrop-blur-sm transition-all duration-300 hover:border-red-500/30 hover:bg-red-950/10">
                <div className="w-12 h-12 rounded-full bg-red-600/15 border border-red-500/30 flex items-center justify-center mb-5">
                  <svg
                    className="w-6 h-6 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  One Sentence Recovery
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Forget 24 random words. Your cipher is a sentence you created
                  — one you'll actually remember. Your words, your identity,
                  your key back in.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ WAITLIST ═══ */}
        <section id="waitlist" className="py-20 md:py-32 px-4">
          <div className="max-w-xl mx-auto text-center">
            <p className="text-red-500 text-sm font-mono tracking-[0.2em] uppercase mb-4">
              Early Access
            </p>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to own your piece
              <br />
              <span className="text-red-500">of the network?</span>
            </h2>
            <p className="text-gray-400 mb-10">
              Join the waitlist. Be among the first to run an OrbiSphere node.
            </p>

            {status.type === "success" ? (
              <div className="bg-red-950/30 border border-red-500/30 rounded-2xl p-8 backdrop-blur-sm">
                <div className="w-16 h-16 rounded-full bg-red-600/20 border border-red-500/40 flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-red-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <p className="text-xl font-semibold text-white mb-2">
                  {status.message}
                </p>
                <p className="text-gray-400 text-sm">
                  We'll be in touch when the network goes live.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              >
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-white/[0.06] border border-white/[0.1] rounded-full px-6 py-3.5 text-white placeholder:text-gray-500 outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/30 transition-all"
                />
                <button
                  type="submit"
                  disabled={status.type === "loading"}
                  className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold px-8 py-3.5 rounded-full transition-all duration-300 hover:shadow-[0_0_30px_rgba(220,38,38,0.4)] whitespace-nowrap"
                >
                  {status.type === "loading" ? "Joining..." : "Join Waitlist"}
                </button>
              </form>
            )}

            {status.type === "error" && (
              <p className="text-red-400 text-sm mt-3">{status.message}</p>
            )}
          </div>
        </section>

        {/* ═══ FOOTER ═══ */}
        <footer className="border-t border-white/[0.06] py-8 px-4">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full border border-red-500/50 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-red-600/50" />
              </div>
              <span className="text-sm text-gray-500 font-mono">
                LinkUSD × OrbiSphere
              </span>
            </div>
            <p className="text-xs text-gray-600">
              © {new Date().getFullYear()} LinkUSD &amp; OrbiSphere SphereChain. All
              rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
