import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Server,
  Wifi,
  HardDrive,
  Clock,
  Signal,
  Activity,
} from "lucide-react";
import {
  getNodes,
  getNetworkStatus,
  type Node,
  type NetworkStatus,
  timeAgo,
  formatAddress,
} from "../lib/api";

export default function NodesPage() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [status, setStatus] = useState<NetworkStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [n, s] = await Promise.all([getNodes(), getNetworkStatus()]);
        setNodes(n);
        setStatus(s);
      } catch (e) {
        console.error("Failed to load nodes:", e);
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
        <div className="relative h-12 w-12 mx-auto">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-500 to-red-700 animate-sphere" />
          <div className="absolute inset-[3px] rounded-full bg-background" />
          <div className="absolute inset-[6px] rounded-full bg-gradient-to-br from-red-500/40 to-red-700/40" />
        </div>
      </div>
    );
  }

  const onlineCount = nodes.filter((n) => n.online).length;
  const totalPeers = nodes.reduce((sum, n) => sum + n.peersConnected, 0);
  const totalShards = nodes.reduce((sum, n) => sum + n.shardsHeld, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Network Nodes</h2>
        <p className="text-muted-foreground text-sm mt-1">
          All nodes participating in the SphereChain consensus network
        </p>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Server className="h-3.5 w-3.5" />
            Total Nodes
          </div>
          <p className="text-xl font-bold">{nodes.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Activity className="h-3.5 w-3.5 text-green-400" />
            Online
          </div>
          <p className="text-xl font-bold text-green-400">{onlineCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <Wifi className="h-3.5 w-3.5 text-blue-400" />
            Total Peers
          </div>
          <p className="text-xl font-bold">{totalPeers}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <HardDrive className="h-3.5 w-3.5 text-amber-400" />
            Total Shards
          </div>
          <p className="text-xl font-bold">{totalShards}</p>
        </div>
      </div>

      {/* Node cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {nodes.map((node, index) => (
          <Link
            key={node.address}
            to={`/wallet/${encodeURIComponent(node.address)}`}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-all group"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="bg-accent p-2 rounded-lg group-hover:bg-primary/10 transition-colors">
                  <Server className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Node #{index + 1}</p>
                  <p className="text-sm font-mono truncate max-w-[180px]">
                    {formatAddress(node.address, 8)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${
                    node.online ? "bg-green-500 animate-pulse-glow" : "bg-red-500"
                  }`}
                  style={node.online ? { color: "#22c55e" } : {}}
                />
                <span className={`text-xs font-medium ${node.online ? "text-green-400" : "text-red-400"}`}>
                  {node.online ? "Online" : "Offline"}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-accent/50 rounded-lg p-3 text-center">
                <Signal className="h-3.5 w-3.5 text-blue-400 mx-auto mb-1" />
                <p className="text-lg font-bold">{node.peersConnected}</p>
                <p className="text-[10px] text-muted-foreground">Peers</p>
              </div>
              <div className="bg-accent/50 rounded-lg p-3 text-center">
                <HardDrive className="h-3.5 w-3.5 text-amber-400 mx-auto mb-1" />
                <p className="text-lg font-bold">{node.shardsHeld}</p>
                <p className="text-[10px] text-muted-foreground">Shards</p>
              </div>
              <div className="bg-accent/50 rounded-lg p-3 text-center">
                <Clock className="h-3.5 w-3.5 text-muted-foreground mx-auto mb-1" />
                <p className="text-xs font-medium mt-1">{timeAgo(node.lastSync)}</p>
                <p className="text-[10px] text-muted-foreground">Last Sync</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Shard redundancy note */}
      {status && (
        <div className="bg-card border border-border rounded-xl p-5 flex items-start gap-3">
          <HardDrive className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Shard Distribution</p>
            <p className="text-xs text-muted-foreground mt-1">
              The SphereChain distributes data across {status.totalShards} shards with{" "}
              {status.shardRedundancy}x redundancy. Each shard category (consensus votes,
              transaction proofs, cipher verification, etc.) is replicated across multiple nodes
              for resilience.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
