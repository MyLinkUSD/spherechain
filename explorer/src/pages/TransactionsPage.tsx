import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRightLeft,
  TrendingUp,
  Coins,
  CheckCircle,
  Clock,
  XCircle,
  Filter,
} from "lucide-react";
import {
  getAllTransactions,
  type Transaction,
  timeAgo,
  formatAddress,
  formatTimestamp,
} from "../lib/api";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    async function load() {
      try {
        const txs = await getAllTransactions(100);
        setTransactions(txs);
      } catch (e) {
        console.error("Failed to load transactions:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = filter === "all" ? transactions : transactions.filter((t) => t.type === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="relative h-12 w-12 mx-auto">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-500 to-red-700 animate-sphere" />
          <div className="absolute inset-[3px] rounded-full bg-background" />
          <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-red-500/40 to-red-700/40" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Spheres</h2>
          <p className="text-muted-foreground text-sm mt-1">
            All confirmed transactions on the SphereChain
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-card border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="all">All Types</option>
            <option value="reward">Rewards</option>
            <option value="send">Sends</option>
            <option value="receive">Receives</option>
          </select>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {/* Table header */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-accent/30 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <div className="col-span-1">Status</div>
          <div className="col-span-3">Sphere Hash</div>
          <div className="col-span-1">Type</div>
          <div className="col-span-3">From → To</div>
          <div className="col-span-2 text-right">Amount</div>
          <div className="col-span-2 text-right">Time</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-border">
          {filtered.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-12">No spheres found</p>
          ) : (
            filtered.map((tx) => (
              <Link
                key={tx.sphereHash}
                to={`/sphere/${encodeURIComponent(tx.sphereHash)}`}
                className="block md:grid md:grid-cols-12 md:gap-4 px-5 py-4 hover:bg-accent/50 transition-colors"
              >
                {/* Mobile layout */}
                <div className="md:hidden space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <StatusIcon status={tx.status} />
                      <TypeBadge type={tx.type} />
                    </div>
                    <span className="font-semibold">
                      {tx.amount.toLocaleString()} <span className="text-xs text-muted-foreground">LUSD</span>
                    </span>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground truncate">{tx.sphereHash}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {tx.fromAddress === "OrbiSphere Network"
                        ? "Network"
                        : formatAddress(tx.fromAddress, 6)}{" "}
                      → {formatAddress(tx.toAddress, 6)}
                    </span>
                    <span>{timeAgo(tx.timestamp)}</span>
                  </div>
                </div>

                {/* Desktop layout */}
                <div className="hidden md:flex col-span-1 items-center">
                  <StatusIcon status={tx.status} />
                </div>
                <div className="hidden md:flex col-span-3 items-center">
                  <span className="font-mono text-sm truncate text-primary">{tx.sphereHash}</span>
                </div>
                <div className="hidden md:flex col-span-1 items-center">
                  <TypeBadge type={tx.type} />
                </div>
                <div className="hidden md:flex col-span-3 items-center text-sm text-muted-foreground truncate">
                  <span title={tx.fromAddress}>
                    {tx.fromAddress === "OrbiSphere Network" ? "Network" : formatAddress(tx.fromAddress, 6)}
                  </span>
                  <span className="mx-1.5">→</span>
                  <span title={tx.toAddress}>{formatAddress(tx.toAddress, 6)}</span>
                </div>
                <div className="hidden md:flex col-span-2 items-center justify-end font-semibold text-sm">
                  {tx.amount.toLocaleString()} <span className="text-xs text-muted-foreground ml-1">LUSD</span>
                </div>
                <div className="hidden md:flex col-span-2 items-center justify-end text-sm text-muted-foreground" title={formatTimestamp(tx.timestamp)}>
                  {timeAgo(tx.timestamp)}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Showing {filtered.length} of {transactions.length} spheres
      </p>
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "confirmed")
    return <CheckCircle className="h-4 w-4 text-green-400" />;
  if (status === "pending")
    return <Clock className="h-4 w-4 text-amber-400" />;
  return <XCircle className="h-4 w-4 text-red-400" />;
}

function TypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    reward: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    send: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    receive: "bg-green-500/10 text-green-400 border-green-500/20",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border ${styles[type] || "bg-muted text-muted-foreground"}`}>
      {type}
    </span>
  );
}
