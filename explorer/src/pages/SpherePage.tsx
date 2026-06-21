import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowRightLeft,
  CheckCircle,
  Clock,
  XCircle,
  Copy,
  Check,
  ChevronLeft,
  Hash,
  Coins,
  ArrowRight,
  FileText,
} from "lucide-react";
import {
  getSphereByHash,
  type Transaction,
  formatTimestamp,
  timeAgo,
} from "../lib/api";

export default function SpherePage() {
  const { hash } = useParams<{ hash: string }>();
  const [sphere, setSphere] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!hash) return;
      try {
        const s = await getSphereByHash(hash);
        setSphere(s);
      } catch (e: any) {
        setError(e.message || "Sphere not found");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [hash]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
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

  if (error || !sphere) {
    return (
      <div className="text-center py-16">
        <Hash className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold">Sphere Not Found</h3>
        <p className="text-muted-foreground text-sm mt-1">{error || "No sphere with this hash"}</p>
        <Link to="/" className="text-primary text-sm mt-4 inline-block hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const statusColor =
    sphere.status === "confirmed" ? "text-green-400" : sphere.status === "pending" ? "text-amber-400" : "text-red-400";
  const StatusIcon = sphere.status === "confirmed" ? CheckCircle : sphere.status === "pending" ? Clock : XCircle;

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link to="/transactions" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="h-4 w-4" />
        All Spheres
      </Link>

      {/* Header */}
      <div className="bg-gradient-to-r from-red-950/30 via-card to-card border border-red-900/20 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <Hash className="h-5 w-5 text-primary" />
          <span className="text-sm text-muted-foreground">Sphere Details</span>
          <span className={`ml-auto flex items-center gap-1.5 text-sm font-medium ${statusColor}`}>
            <StatusIcon className="h-4 w-4" />
            {sphere.status.charAt(0).toUpperCase() + sphere.status.slice(1)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-lg font-mono font-bold break-all">{sphere.sphereHash}</p>
          <button
            onClick={() => copyText(sphere.sphereHash, "hash")}
            className="shrink-0 p-1.5 rounded-lg bg-accent hover:bg-accent/80 transition-colors"
          >
            {copied === "hash" ? (
              <Check className="h-4 w-4 text-green-400" />
            ) : (
              <Copy className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </div>
      </div>

      {/* Details card */}
      <div className="bg-card border border-border rounded-xl divide-y divide-border">
        {/* Type */}
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted-foreground">Type</span>
          <span
            className={`text-sm font-medium px-3 py-1 rounded-full border ${
              sphere.type === "reward"
                ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                : sphere.type === "send"
                ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                : "bg-green-500/10 text-green-400 border-green-500/20"
            }`}
          >
            {sphere.type.charAt(0).toUpperCase() + sphere.type.slice(1)}
          </span>
        </div>

        {/* Amount */}
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <Coins className="h-4 w-4" />
            Amount
          </span>
          <span className="text-lg font-bold">
            {sphere.amount.toLocaleString()} <span className="text-sm text-muted-foreground">LinkUSD</span>
          </span>
        </div>

        {/* From */}
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted-foreground">From</span>
          <div className="flex items-center gap-2">
            {sphere.fromAddress === "OrbiSphere Network" ? (
              <span className="text-sm font-medium text-amber-400">OrbiSphere Network</span>
            ) : (
              <Link
                to={`/wallet/${encodeURIComponent(sphere.fromAddress)}`}
                className="text-sm font-mono text-primary hover:underline"
              >
                {sphere.fromAddress}
              </Link>
            )}
            {sphere.fromAddress !== "OrbiSphere Network" && (
              <button
                onClick={() => copyText(sphere.fromAddress, "from")}
                className="p-1 rounded hover:bg-accent transition-colors"
              >
                {copied === "from" ? (
                  <Check className="h-3.5 w-3.5 text-green-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center py-2">
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
        </div>

        {/* To */}
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted-foreground">To</span>
          <div className="flex items-center gap-2">
            <Link
              to={`/wallet/${encodeURIComponent(sphere.toAddress)}`}
              className="text-sm font-mono text-primary hover:underline break-all text-right"
            >
              {sphere.toAddress}
            </Link>
            <button
              onClick={() => copyText(sphere.toAddress, "to")}
              className="p-1 rounded hover:bg-accent transition-colors shrink-0"
            >
              {copied === "to" ? (
                <Check className="h-3.5 w-3.5 text-green-400" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Description */}
        {sphere.description && (
          <div className="flex items-center justify-between px-5 py-4">
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Description
            </span>
            <span className="text-sm">{sphere.description}</span>
          </div>
        )}

        {/* Timestamp */}
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted-foreground flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Timestamp
          </span>
          <div className="text-right">
            <p className="text-sm font-medium">{formatTimestamp(sphere.timestamp)}</p>
            <p className="text-xs text-muted-foreground">{timeAgo(sphere.timestamp)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
