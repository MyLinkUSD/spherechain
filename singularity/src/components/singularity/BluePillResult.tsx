import { useEffect, useState } from "react";

export function BluePillResult() {
  const [visible, setVisible] = useState(false);
  const [showReward, setShowReward] = useState(false);

  useEffect(() => {
    setTimeout(() => setVisible(true), 300);
    setTimeout(() => setShowReward(true), 1200);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      {/* Subtle blue ambient glow */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(59, 130, 246, 0.3) 0%, transparent 70%)",
        }}
      />

      <div
        className={`relative z-10 text-center transition-all duration-1000 max-w-md mx-auto px-6 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      >
        <div className="text-5xl mb-4">💊</div>
        <h1 className="text-2xl md:text-3xl font-light text-blue-200 mb-2 tracking-wide">
          You chose comfort.
        </h1>
        <p className="text-blue-300/60 text-base font-light mb-8">
          The safe path. The known path.
        </p>

        <div
          className={`transition-all duration-1000 ${showReward ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
        >
          <div className="border border-blue-500/20 rounded-2xl bg-blue-950/20 backdrop-blur-sm p-6">
            <p className="text-blue-400/50 text-xs uppercase tracking-[0.3em] mb-2">
              Your Reward
            </p>
            <p className="text-4xl font-light text-blue-100 mb-1">
              500<span className="text-xl text-blue-300/70 ml-2">LinkUSD</span>
            </p>
            <p className="text-blue-400/40 text-xs mt-3">
              Deposited to your answer sphere
            </p>
          </div>

          <p className="text-blue-500/30 text-sm mt-8 font-light italic">
            Welcome to SphereChain.
          </p>
        </div>
      </div>
    </div>
  );
}
