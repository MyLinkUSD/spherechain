import { useQuery } from "convex/react";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Copy,
  Globe,
  HardDrive,
  Shield,
  Wifi,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "../../convex/_generated/api";

function truncateAddress(addr: string) {
  if (addr.length <= 16) return addr;
  return addr.slice(0, 10) + "..." + addr.slice(-6);
}

function formatTime(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString();
}

export function DashboardPage() {
  const wallet = useQuery(api.wallet.getWallet);
  const transactions = useQuery(api.wallet.getTransactions);
  const sha256 = useQuery(api.wallet.getSha256Decoy);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  if (wallet === undefined) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!wallet) {
    navigate("/onboarding");
    return null;
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Balance Hero */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-red-950/40 via-red-900/20 to-transparent border border-red-500/10 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4" />
        <div className="relative">
          <p className="text-red-300/50 text-sm font-mono uppercase tracking-wider mb-1">
            Total Balance
          </p>
          <h1 className="text-4xl md:text-5xl font-light text-red-50 tracking-tight">
            {wallet.balance.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
            <span className="text-xl text-red-400/50 ml-2">LinkUSD</span>
          </h1>

          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs font-mono text-red-400/50 hover:text-red-300/70 transition-colors"
            >
              {truncateAddress(wallet.address)}
              <Copy className="w-3 h-3" />
            </button>
            {copied && (
              <span className="text-xs text-green-400 animate-in fade-in duration-200">
                Copied!
              </span>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={() => navigate("/send")}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              <ArrowUpRight className="w-4 h-4 mr-1.5" />
              Send
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/receive")}
              className="border-red-500/20 text-red-200 hover:bg-red-500/10 hover:text-red-100"
            >
              <ArrowDownLeft className="w-4 h-4 mr-1.5" />
              Receive
            </Button>
          </div>
        </div>
      </div>

      {/* Node Status + Security Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 border-red-500/8">
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Node
              </span>
            </div>
            <p className="text-2xl font-light text-foreground">Online</p>
            <p className="text-xs text-muted-foreground mt-1">
              {wallet.nodeStatus.uptime}h uptime
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-red-500/8">
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 mb-2">
              <Wifi className="w-3.5 h-3.5 text-red-400/60" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Peers
              </span>
            </div>
            <p className="text-2xl font-light text-foreground">
              {wallet.nodeStatus.peersConnected}
            </p>
            <p className="text-xs text-muted-foreground mt-1">connected nodes</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-red-500/8">
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 mb-2">
              <HardDrive className="w-3.5 h-3.5 text-red-400/60" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Shards
              </span>
            </div>
            <p className="text-2xl font-light text-foreground">
              {wallet.nodeStatus.shardsHeld}
            </p>
            <p className="text-xs text-muted-foreground mt-1">assigned • 7× redundancy</p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-red-500/8">
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-3.5 h-3.5 text-red-400/60" />
              <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                Cipher
              </span>
            </div>
            <p className="text-2xl font-light text-foreground font-mono text-sm">
              {wallet.cipherFingerprint.slice(0, 8)}...
            </p>
            <p className="text-xs text-muted-foreground mt-1">fingerprint active</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Transactions */}
        <Card className="lg:col-span-2 bg-card/50 border-red-500/8">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="w-4 h-4 text-red-400/60" />
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {transactions && transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.slice(0, 8).map((tx) => (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          tx.type === "receive" || tx.type === "reward"
                            ? "bg-green-500/10"
                            : "bg-red-500/10"
                        }`}
                      >
                        {tx.type === "send" ? (
                          <ArrowUpRight className="w-4 h-4 text-red-400" />
                        ) : (
                          <ArrowDownLeft className="w-4 h-4 text-green-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {tx.description || (tx.type === "send" ? "Sent" : "Received")}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {tx.type === "send"
                            ? `→ ${truncateAddress(tx.toAddress)}`
                            : `← ${truncateAddress(tx.fromAddress)}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-mono font-medium ${
                          tx.type === "send"
                            ? "text-red-400"
                            : "text-green-400"
                        }`}
                      >
                        {tx.type === "send" ? "-" : "+"}
                        {tx.amount.toLocaleString()} LinkUSD
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(tx.timestamp)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Globe className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No transactions yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* SHA-256 Red Herring Panel */}
        <Card className="bg-card/50 border-red-500/8">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="w-4 h-4 text-green-400/60" />
              Security Layer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                  Algorithm
                </p>
                <p className="text-sm font-mono text-green-400/70">
                  {sha256?.algorithm || "SHA-256"}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                  Key Derivation
                </p>
                <p className="text-sm font-mono text-green-400/70">
                  {sha256?.keyDerivation || "PBKDF2-HMAC-SHA256"}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                  Iterations
                </p>
                <p className="text-sm font-mono text-green-400/70">
                  {sha256?.iterations?.toLocaleString() || "600,000"}
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1.5">
                  Status
                </p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-sm font-mono text-green-400/70">
                    ACTIVE
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-border/30">
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">
                  Hash Chain
                </p>
                <div className="space-y-1">
                  {(sha256?.hashes || []).slice(0, 4).map((h, i) => (
                    <p
                      key={i}
                      className="text-[9px] font-mono text-green-500/25 break-all leading-tight"
                    >
                      {h}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
