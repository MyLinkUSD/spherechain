import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Server,
  Coins,
  ArrowRightLeft,
  HardDrive,
  Users,
  Zap,
  Clock,
  Shield,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import {
  getNetworkStatus,
  getNodes,
  getAllTransactions,
  type NetworkStatus,
  type Node,
  type Transaction,
  timeAgo,
  formatAddress,
} from "../lib/api";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color = "text-primary",
}: {
  icon: any;
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold mt-1.5 tracking-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </div>
        <div className={`${color} bg-current/10 p-2.5 rounded-lg`}>
          <Icon className="h-5 w-5" style={{ color: "currentColor" }} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [status, setStatus] = useState<NetworkStatus | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, n, t] = await Promise.all([
          getNetworkStatus(),
          getNodes(),
          getAllTransactions(10),
        ]);
        setStatus(s);
        setNodes(n);
        setTransactions(t);
      } catch (e) {
        console.error("Failed to load dashboard:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="relative h-16 w-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-500 to-red-700 animate-sphere" />
            <div className="absolute inset-[4px] rounded-full bg-background" />
            <div className="absolute inset-[8px] rounded-full bg-gradient-to-br from-red-500/40 to-red-700/40" />
          </div>
          <p className="text-muted-foreground text-sm">Loading SphereChain data...</p>
        </div>
      </div>
    );
  }

  if (!status) {
    return <p className="text-center text-muted-foreground py-12">Failed to load network data.</p>;
  }

  return (
    <div className="space-y-6">
      {/* Network banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-card to-card border border-red-900/30 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse-glow" style={{ color: "#22c55e" }} />
          <span className="text-sm font-medium text-green-400">Network Operational</span>
        </div>
        <h2 className="text-2xl font-bold mt-2">OrbiSphere SphereChain</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Real-time explorer for the SphereChain network — spheres, nodes, wallets & shards
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={ArrowRightLeft}
          label="Total Spheres"
          value={status.totalSpheres.toLocaleString()}
          sub="Confirmed transactions"
        />
        <StatCard
          icon={Server}
          label="Active Nodes"
          value={`${status.onlineNodes} / ${status.totalNodes}`}
          sub={`${status.totalPeers} peer connections`}
          color="text-green-400"
        />
        <StatCard
          icon={HardDrive}
          label="Total Shards"
          value={status.totalShards.toLocaleString()}
          sub={`${status.shardRedundancy}x redundancy`}
          color="text-blue-400"
        />
        <StatCard
          icon={Coins}
          label="Circulating Supply"
          value={`${status.circulatingSupply.toLocaleString()}`}
          sub={`of ${(status.maxSupply / 1e9).toFixed(0)}B max · LinkUSD`}
          color="text-amber-400"
        />
      </div>

      {/* Two columns: Recent Spheres + Active Nodes */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Spheres */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h3 className="font-semibold">Recent Spheres</h3>
            </div>
            <Link
              to="/transactions"
              className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
            >
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {transactions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No spheres yet</p>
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
                      ) : tx.type === "send" ? (
                        <ArrowRightLeft className="h-4 w-4" />
                      ) : (
                        <Coins className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-mono text-foreground truncate">
                        {tx.sphereHash}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {tx.fromAddress === "OrbiSphere Network"
                          ? "Network Reward"
                          : `${formatAddress(tx.fromAddress)} → ${formatAddress(tx.toAddress)}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-sm font-semibold text-foreground">
                      {tx.amount.toLocaleString()} <span className="text-xs text-muted-foreground">LUSD</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{timeAgo(tx.timestamp)}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Active Nodes */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-green-400" />
              <h3 className="font-semibold">Active Nodes</h3>
            </div>
            <Link
              to="/nodes"
              className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
            >
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {nodes.map((node) => (
              <Link
                key={node.address}
                to={`/wallet/${encodeURIComponent(node.address)}`}
                className="block px-5 py-4 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      node.online ? "bg-green-500" : "bg-red-500"
                    }`}
                  />
                  <p className="text-sm font-mono truncate">{formatAddress(node.address, 10)}</p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">Peers</p>
                    <p className="font-medium">{node.peersConnected}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Shards</p>
                    <p className="font-medium">{node.shardsHeld}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Sync</p>
                    <p className="font-medium">{timeAgo(node.lastSync)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Network details bar */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">Network Details</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">Network</p>
            <p className="font-medium">{status.network}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Native Currency</p>
            <p className="font-medium">{status.currency}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Latest Sphere</p>
            <p className="font-mono text-xs mt-0.5">
              {status.latestSphereHash ? (
                <Link to={`/sphere/${encodeURIComponent(status.latestSphereHash)}`} className="text-primary hover:underline">
                  {formatAddress(status.latestSphereHash, 12)}
                </Link>
              ) : (
                "—"
              )}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Last Activity</p>
            <p className="font-medium flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {status.latestSphereTimestamp ? timeAgo(status.latestSphereTimestamp) : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
