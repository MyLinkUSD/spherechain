import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Wallet,
  Coins,
  HardDrive,
  Server,
  Signal,
  Clock,
  ArrowRightLeft,
  TrendingUp,
  CheckCircle,
  Copy,
  Check,
  Fingerprint,
  ChevronLeft,
} from "lucide-react";
import {
  getWalletByAddress,
  getTransactionsByAddress,
  type Wallet as WalletType,
  type Transaction,
  timeAgo,
  formatAddress,
  formatTimestamp,
} from "../lib/api";

export default function WalletPage() {
  const { address } = useParams<{ address: string }>();
  const [wallet, setWallet] = useState<WalletType | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      if (!address) return;
      try {
        const [w, txs] = await Promise.all([
          getWalletByAddress(address),
          getTransactionsByAddress(address),
        ]);
        setWallet(w);
        setTransactions(txs);
      } catch (e: any) {
        setError(e.message || "Wallet not found");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [address]);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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

  if (error || !wallet) {
    return (
      <div className="text-center py-16">
        <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold">Wallet Not Found</h3>
        <p className="text-muted-foreground text-sm mt-1">{error || "No wallet at this address"}</p>
        <Link to="/" className="text-primary text-sm mt-4 inline-block hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Wallet header */}
      <div className="bg-gradient-to-r from-red-950/30 via-card to-card border border-red-900/20 rounded-2xl p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Wallet Address</span>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-mono font-bold break-all">{address}</p>
              <button
                onClick={copyAddress}
                className="shrink-0 p-1.5 rounded-lg bg-accent hover:bg-accent/80 transition-colors"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-400" />
                ) : (
                  <Copy className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Balance</p>
            <p className="text-3xl font-bold">
              {wallet.balance.toLocaleString()} <span className="text-base text-muted-foreground">LUSD</span>
            </p>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Server className="h-3.5 w-3.5" />
            Node Status
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className={`h-2 w-2 rounded-full ${
                wallet.nodeStatus.online ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span className={`font-medium ${wallet.nodeStatus.online ? "text-green-400" : "text-red-400"}`}>
              {wallet.nodeStatus.online ? "Online" : "Offline"}
            </span>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Signal className="h-3.5 w-3.5" />
            Peers Connected
          </div>
          <p className="text-xl font-bold">{wallet.nodeStatus.peersConnected}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <HardDrive className="h-3.5 w-3.5" />
            Shards Held
          </div>
          <p className="text-xl font-bold">{wallet.shardCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Clock className="h-3.5 w-3.5" />
            Created
          </div>
          <p className="text-sm font-medium">{timeAgo(wallet.createdAt)}</p>
        </div>
      </div>

      {/* Cipher fingerprint */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Fingerprint className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Cipher Fingerprint</span>
        </div>
        <p className="font-mono text-xs text-muted-foreground break-all bg-accent/50 rounded-lg p-3">
          {wallet.cipherFingerprint}
        </p>
      </div>

      {/* Transactions */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
          <ArrowRightLeft className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">Transaction History</h3>
          <span className="text-xs text-muted-foreground ml-auto">{transactions.length} spheres</span>
        </div>
        <div className="divide-y divide-border">
          {transactions.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No transactions yet</p>
          ) : (
            transactions.map((tx) => (
              <Link
                key={tx.sphereHash}
                to={`/sphere/${encodeURIComponent(tx.sphereHash)}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-lg shrink-0 ${
                      tx.type === "reward"
                        ? "bg-amber-500/10 text-amber-400"
                        : tx.type === "send"
                        ? "bg-blue-500/10 text-blue-400"
                        : "bg-green-500/10 text-green-400"
                    }`}
                  >
                    {tx.type === "reward" ? (
                      <TrendingUp className="h-4 w-4" />
                    ) : (
                      <ArrowRightLeft className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-mono truncate text-primary">{tx.sphereHash}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <CheckCircle className="h-3 w-3 text-green-400 shrink-0" />
                      <p className="text-xs text-muted-foreground">
                        {tx.description || `${tx.type} — ${formatAddress(tx.fromAddress, 6)} → ${formatAddress(tx.toAddress, 6)}`}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <p className={`text-sm font-semibold ${tx.type === "send" ? "text-red-400" : "text-green-400"}`}>
                    {tx.type === "send" ? "-" : "+"}{tx.amount.toLocaleString()} <span className="text-xs text-muted-foreground">LUSD</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{timeAgo(tx.timestamp)}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
