import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  ArrowRightLeft,
  Wallet,
  Hash,
  AlertCircle,
} from "lucide-react";
import {
  searchExplorer,
  type SearchResult,
  formatAddress,
  timeAgo,
} from "../lib/api";

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function search() {
      if (!query) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const r = await searchExplorer(query);
        setResult(r);
      } catch (e: any) {
        setError(e.message || "Search failed");
      } finally {
        setLoading(false);
      }
    }
    search();
  }, [query]);

  if (!query) {
    return (
      <div className="text-center py-16">
        <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold">Search SphereChain</h3>
        <p className="text-muted-foreground text-sm mt-1">
          Enter a sphere hash or wallet address in the search bar above
        </p>
      </div>
    );
  }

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

  if (error) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold">Search Error</h3>
        <p className="text-muted-foreground text-sm mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Search Results</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {result?.count ?? 0} result{(result?.count ?? 0) !== 1 ? "s" : ""} for{" "}
          <span className="font-mono text-foreground">"{formatAddress(query, 16)}"</span>
        </p>
      </div>

      {result && result.count === 0 && (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <Search className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">
            No results found. Try searching for a full sphere hash or wallet address starting with{" "}
            <span className="font-mono">0xOrb</span>
          </p>
        </div>
      )}

      {result?.results.map((item, i) => (
        <div key={i} className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 transition-colors">
          {item.type === "transaction" && (
            <Link to={`/sphere/${encodeURIComponent(item.data.sphereHash)}`} className="block p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <ArrowRightLeft className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Sphere / Transaction</p>
                  <p className="text-sm font-mono font-medium text-primary">{item.data.sphereHash}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p className="capitalize">{item.data.type}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="font-semibold">{item.data.amount.toLocaleString()} LUSD</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="capitalize text-green-400">{item.data.status}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Time</p>
                  <p>{timeAgo(item.data.timestamp)}</p>
                </div>
              </div>
            </Link>
          )}

          {item.type === "wallet" && (
            <Link to={`/wallet/${encodeURIComponent(item.data.address)}`} className="block p-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-blue-500/10 p-2 rounded-lg">
                  <Wallet className="h-4 w-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Wallet</p>
                  <p className="text-sm font-mono font-medium text-primary">{item.data.address}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Balance</p>
                  <p className="font-semibold">{item.data.balance.toLocaleString()} LUSD</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Shards</p>
                  <p>{item.data.shardCount}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Node</p>
                  <p className={item.data.nodeStatus.online ? "text-green-400" : "text-red-400"}>
                    {item.data.nodeStatus.online ? "Online" : "Offline"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p>{timeAgo(item.data.createdAt)}</p>
                </div>
              </div>
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
