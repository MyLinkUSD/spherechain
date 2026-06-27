import { MatrixRain } from "@/components/MatrixRain";

const TOC = [
  { num: "01", title: "Introduction" },
  { num: "02", title: "The SphereChain Architecture" },
  { num: "03", title: "Cipher-Sphere Cryptography" },
  { num: "04", title: "Sharding & Data Distribution" },
  { num: "05", title: "Consensus Mechanisms" },
  { num: "06", title: "LinkUSD Tokenomics" },
  { num: "07", title: "Social Graph Integration" },
  { num: "08", title: "Security Model" },
  { num: "09", title: "The Singularity" },
  { num: "10", title: "API & Developer Platform" },
  { num: "11", title: "Network Architecture" },
  { num: "12", title: "Roadmap" },
  { num: "13", title: "Conclusion" },
];

const STATS = [
  { value: "1B", label: "Max Supply (LUSD)" },
  { value: "7×", label: "Shard Redundancy" },
  { value: "18", label: "Decimal Precision" },
  { value: "0.1%", label: "Founder Allocation" },
];

export function WhitepaperPage() {
  return (
    <div className="relative min-h-screen text-white overflow-x-hidden bg-black">
      <MatrixRain />

      <div className="relative z-10">
        {/* Nav bar */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/5">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <a href="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-full border border-red-500/60 flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-red-600/40 border border-red-500/50" />
              </div>
              <span className="text-sm font-mono text-gray-400 tracking-wider group-hover:text-white transition-colors">
                ORBISPHERE
              </span>
            </a>
            <a
              href="/OrbiSphere_Whitepaper_v1.pdf"
              download
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-300 hover:shadow-[0_0_20px_rgba(220,38,38,0.3)]"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download PDF
            </a>
          </div>
        </nav>

        {/* Hero */}
        <section className="pt-32 pb-16 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-red-400 text-xs font-mono tracking-[0.4em] uppercase mb-6">
              OrbiSphere Whitepaper · V1.0
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] mb-8">
              SphereChain:
              <br />
              <span className="text-red-500">A Cipher-Driven</span>
              <br />
              Mesh Network
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-12">
              A peer-to-peer value transfer system built on overlapping social
              circles, cipher-sphere cryptography, and distributed shard
              consensus.
            </p>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto border-t border-white/10 pt-10">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs font-mono text-gray-500 tracking-wider uppercase">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Abstract */}
        <section className="py-16 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 md:p-10">
              <h2 className="text-xs font-mono text-red-400 tracking-[0.3em] uppercase mb-6">
                Abstract
              </h2>
              <p className="text-gray-300 leading-relaxed text-base md:text-lg">
                OrbiSphere introduces a fundamentally new architecture for
                distributed ledger technology. Rather than chaining sequential
                blocks, SphereChain organizes transactions within overlapping
                social circles — a mesh topology inspired by chain mail — where
                intersections between circles form the consensus links that
                secure the network. Each wallet functions simultaneously as a
                lightweight node, meaning the network's capacity grows
                organically with every new user. A novel cipher-sphere
                cryptographic system generates unique node identities from
                natural language, encoding shard routing instructions within the
                cipher itself. With 7× shard redundancy, a 1 billion LinkUSD
                maximum supply, and security through cryptographic originality
                rather than algorithmic transparency, OrbiSphere represents a
                new paradigm in decentralized finance.
              </p>
            </div>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="py-16 px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-xs font-mono text-red-400 tracking-[0.3em] uppercase mb-10">
              Contents
            </h2>
            <div className="space-y-0">
              {TOC.map((item) => (
                <div
                  key={item.num}
                  className="flex items-baseline gap-4 py-3 border-b border-white/[0.04] group"
                >
                  <span className="text-red-500/60 font-mono text-sm w-8 shrink-0">
                    {item.num}
                  </span>
                  <span className="text-gray-300 group-hover:text-white transition-colors text-base md:text-lg">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Key Concepts */}
        <section className="py-16 px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-xs font-mono text-red-400 tracking-[0.3em] uppercase mb-12 text-center">
              Key Innovations
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: "🔴",
                  title: "Spheres, Not Blocks",
                  desc: "Transactions exist within overlapping social circles — a mesh topology inspired by chain mail where intersections create consensus.",
                },
                {
                  icon: "🔐",
                  title: "Cipher-Sphere Cryptography",
                  desc: "Natural language seeds generate unique node identities through a proprietary cipher engine. Your key sentence becomes your network fingerprint.",
                },
                {
                  icon: "🌐",
                  title: "Wallet = Node",
                  desc: "Every wallet is a network node. No separate mining infrastructure — the network scales directly with adoption.",
                },
                {
                  icon: "🥩",
                  title: "Proof of Steak",
                  desc: "A playful name for a serious concept — economic alignment through genuine network participation, not token lockups.",
                },
                {
                  icon: "🛡️",
                  title: "Security Through Originality",
                  desc: "You cannot hack what you cannot observe. The cipher engine's implementation is unique to each deployment.",
                },
                {
                  icon: "⚡",
                  title: "7× Shard Redundancy",
                  desc: "Data distributed across cipher-routed shards with 7× redundancy. No single node stores everything — yet nothing is ever lost.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="bg-white/[0.02] border border-white/[0.06] rounded-xl p-6 hover:border-red-500/20 transition-colors"
                >
                  <div className="text-2xl mb-3">{card.icon}</div>
                  <h3 className="text-white font-semibold text-lg mb-2">
                    {card.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Download CTA */}
        <section className="py-24 px-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <div className="w-20 h-20 rounded-full border-2 border-red-500/40 flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Read the full paper
              </h2>
              <p className="text-gray-400 text-lg mb-8">
                18 pages · 13 sections · V1.0 · June 2026
              </p>
            </div>
            <a
              href="/OrbiSphere_Whitepaper_v1.pdf"
              download
              className="group inline-flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white font-semibold px-10 py-4 rounded-full text-lg transition-all duration-300 hover:shadow-[0_0_30px_rgba(220,38,38,0.4)]"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download Whitepaper (PDF)
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.06] py-10 px-6">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <div className="font-mono">
              OrbiSphere Foundation · spherechain.space
            </div>
            <div className="flex gap-6">
              <a href="/" className="hover:text-white transition-colors">Home</a>
              <a href="https://wallet.spherechain.space" className="hover:text-white transition-colors">Wallet</a>
              <a href="https://explorer.spherechain.space" className="hover:text-white transition-colors">Explorer</a>
              <a href="https://api.spherechain.space" className="hover:text-white transition-colors">API</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
