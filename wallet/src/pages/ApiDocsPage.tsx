import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Globe,
  Send,
  Wallet,
  Users,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Play,
  Copy,
  Check,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";

const API_BASE = import.meta.env.VITE_CONVEX_SITE_URL || "";

interface Endpoint {
  method: "GET" | "POST" | "DELETE";
  path: string;
  description: string;
  params?: { name: string; type: string; required: boolean; description: string }[];
  body?: { name: string; type: string; required: boolean; description: string }[];
  exampleResponse: string;
  requiresAuth?: boolean;
}

interface EndpointGroup {
  name: string;
  icon: React.ReactNode;
  description: string;
  endpoints: Endpoint[];
}

const endpointGroups: EndpointGroup[] = [
  {
    name: "Network",
    icon: <Globe className="w-5 h-5" />,
    description: "SphereChain network status and statistics",
    endpoints: [
      {
        method: "GET",
        path: "/api/network/status",
        description: "Get current network status including node count, supply, and sphere statistics",
        exampleResponse: `{
  "success": true,
  "data": {
    "network": "OrbiSphere SphereChain",
    "currency": "LinkUSD",
    "maxSupply": 1000000000,
    "circulatingSupply": 2000,
    "totalNodes": 2,
    "onlineNodes": 2,
    "totalPeers": 29,
    "totalShards": 26,
    "shardRedundancy": 7,
    "totalSpheres": 2,
    "status": "operational"
  }
}`,
      },
      {
        method: "GET",
        path: "/api/network/nodes",
        description: "List all active nodes on the network with their peer and shard stats",
        exampleResponse: `{
  "success": true,
  "data": [
    {
      "address": "0xOrb542f...",
      "online": true,
      "peersConnected": 24,
      "shardsHeld": 13,
      "uptime": 0,
      "lastSync": 1780650336985
    }
  ],
  "count": 2
}`,
      },
    ],
  },
  {
    name: "Wallet",
    icon: <Wallet className="w-5 h-5" />,
    description: "Wallet creation, lookup, and shard information",
    endpoints: [
      {
        method: "GET",
        path: "/api/wallet/{address}",
        description: "Get wallet information by address. Returns balance, node status, and cipher fingerprint.",
        params: [
          { name: "address", type: "string", required: true, description: "Wallet address (starts with 0xOrb)" },
        ],
        exampleResponse: `{
  "success": true,
  "data": {
    "address": "0xOrb542f3c2c693a7...",
    "balance": 1000,
    "cipherFingerprint": "6153747fbc91b1b6...",
    "nodeStatus": {
      "online": true,
      "peersConnected": 24,
      "shardsHeld": 13
    },
    "shardCount": 13,
    "createdAt": 1780650336985
  }
}`,
      },
      {
        method: "GET",
        path: "/api/wallet/{address}/shards",
        description: "Get shard assignments for a wallet node. Shows categories, priorities, and redundancy.",
        params: [
          { name: "address", type: "string", required: true, description: "Wallet address" },
        ],
        exampleResponse: `{
  "success": true,
  "data": {
    "address": "0xOrb542f...",
    "shards": [
      {
        "shardId": "shard-mq0p8hcp-0",
        "category": "consensus_votes",
        "priority": 7
      }
    ],
    "redundancy": 7,
    "totalShards": 13
  }
}`,
      },
      {
        method: "POST",
        path: "/api/wallet/create",
        description: "Create a new wallet. Generates cipher from sentence, assigns shards, activates node.",
        body: [
          { name: "sentence", type: "string", required: true, description: "Recovery sentence (minimum 7 words)" },
        ],
        requiresAuth: true,
        exampleResponse: `{
  "success": true,
  "data": {
    "address": "0xOrb...",
    "cipherText": "ФHΣ ΨΔPHER...",
    "fingerprint": "7a7ffe7e91d69088..."
  }
}`,
      },
      {
        method: "POST",
        path: "/api/wallet/recover",
        description: "Initiate wallet recovery using the original sentence.",
        body: [
          { name: "sentence", type: "string", required: true, description: "Original recovery sentence" },
        ],
        requiresAuth: true,
        exampleResponse: `{
  "success": true,
  "message": "Wallet recovery initiated."
}`,
      },
    ],
  },
  {
    name: "Transactions",
    icon: <Send className="w-5 h-5" />,
    description: "Send LinkUSD, query transaction history and sphere data",
    endpoints: [
      {
        method: "GET",
        path: "/api/tx/address/{address}",
        description: "Get transaction history for a wallet address. Supports pagination via limit param.",
        params: [
          { name: "address", type: "string", required: true, description: "Wallet address" },
          { name: "limit", type: "number", required: false, description: "Max results (default 50)" },
        ],
        exampleResponse: `{
  "success": true,
  "data": [
    {
      "sphereHash": "sphere-mq0p8hcp-genesis",
      "type": "reward",
      "amount": 1000,
      "fromAddress": "OrbiSphere Network",
      "toAddress": "0xOrb542f...",
      "description": "Welcome to OrbiSphere",
      "status": "confirmed",
      "timestamp": 1780650336985
    }
  ],
  "count": 1
}`,
      },
      {
        method: "GET",
        path: "/api/tx/address/{address}/pending",
        description: "Get pending (unconfirmed) transactions for a wallet.",
        params: [
          { name: "address", type: "string", required: true, description: "Wallet address" },
        ],
        exampleResponse: `{
  "success": true,
  "data": [],
  "count": 0
}`,
      },
      {
        method: "GET",
        path: "/api/tx/{sphereHash}",
        description: "Look up a specific transaction by its sphere hash.",
        params: [
          { name: "sphereHash", type: "string", required: true, description: "Sphere hash identifier" },
        ],
        exampleResponse: `{
  "success": true,
  "data": {
    "sphereHash": "sphere-mq0p8hcp-genesis",
    "type": "reward",
    "amount": 1000,
    "status": "confirmed"
  }
}`,
      },
      {
        method: "POST",
        path: "/api/tx/send",
        description: "Send LinkUSD to another address. Requires wallet authentication.",
        body: [
          { name: "toAddress", type: "string", required: true, description: "Recipient wallet address" },
          { name: "amount", type: "number", required: true, description: "Amount in LinkUSD" },
          { name: "description", type: "string", required: false, description: "Transaction note" },
        ],
        requiresAuth: true,
        exampleResponse: `{
  "success": true,
  "message": "Transaction requires wallet authentication."
}`,
      },
    ],
  },
  {
    name: "Spheres",
    icon: <Globe className="w-5 h-5" />,
    description: "Query sphere (block) data on the SphereChain",
    endpoints: [
      {
        method: "GET",
        path: "/api/sphere/latest",
        description: "Get the most recent sphere on the chain.",
        exampleResponse: `{
  "success": true,
  "data": {
    "sphereHash": "sphere-mq0p8hcp-genesis",
    "type": "reward",
    "amount": 1000,
    "status": "confirmed",
    "timestamp": 1780650336985
  }
}`,
      },
      {
        method: "GET",
        path: "/api/sphere/{hash}",
        description: "Get sphere details by hash.",
        params: [
          { name: "hash", type: "string", required: true, description: "Sphere hash" },
        ],
        exampleResponse: `{
  "success": true,
  "data": {
    "sphereHash": "sphere-mq0p8hcp-genesis",
    "type": "reward",
    "amount": 1000,
    "fromAddress": "OrbiSphere Network",
    "toAddress": "0xOrb542f...",
    "status": "confirmed"
  }
}`,
      },
    ],
  },
  {
    name: "Circles",
    icon: <Users className="w-5 h-5" />,
    description: "Social circle management — the mesh that forms the SphereChain",
    endpoints: [
      {
        method: "GET",
        path: "/api/circles/{address}",
        description: "Get all circles for a wallet address.",
        params: [
          { name: "address", type: "string", required: true, description: "Wallet address" },
        ],
        exampleResponse: `{
  "success": true,
  "data": [
    {
      "id": "k17dd67y...",
      "name": "Inner Circle",
      "color": "#ef4444",
      "memberCount": 0,
      "members": [],
      "createdAt": 1780650336985
    }
  ],
  "count": 1
}`,
      },
      {
        method: "POST",
        path: "/api/circles/create",
        description: "Create a new circle. Requires wallet authentication.",
        body: [
          { name: "name", type: "string", required: true, description: "Circle name" },
          { name: "color", type: "string", required: true, description: "Hex color code" },
        ],
        requiresAuth: true,
        exampleResponse: `{
  "success": true,
  "message": "Circle creation requires wallet authentication."
}`,
      },
    ],
  },
  {
    name: "Contacts",
    icon: <BookOpen className="w-5 h-5" />,
    description: "Manage wallet contacts and address book",
    endpoints: [
      {
        method: "GET",
        path: "/api/contacts/{address}",
        description: "Get contacts for a wallet address.",
        params: [
          { name: "address", type: "string", required: true, description: "Wallet address" },
        ],
        exampleResponse: `{
  "success": true,
  "data": [
    {
      "id": "k17...",
      "name": "Alice",
      "address": "0xOrb...",
      "addedAt": 1780650336985
    }
  ],
  "count": 1
}`,
      },
    ],
  },
];

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    POST: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    DELETE: "bg-red-500/20 text-red-400 border-red-500/30",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${colors[method]}`}>
      {method}
    </span>
  );
}

function EndpointCard({ endpoint, baseUrl }: { endpoint: Endpoint; baseUrl: string }) {
  const [expanded, setExpanded] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const isCallable = endpoint.method === "GET" && !endpoint.path.includes("{");

  const tryIt = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}${endpoint.path}`);
      const data = await res.json();
      setResponse(JSON.stringify(data, null, 2));
    } catch (e: any) {
      setResponse(`Error: ${e.message}`);
    }
    setLoading(false);
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(`${baseUrl}${endpoint.path}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-white/5 rounded-lg overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors text-left"
      >
        {expanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
        <MethodBadge method={endpoint.method} />
        <code className="text-sm font-mono text-white/80 flex-1">{endpoint.path}</code>
        {endpoint.requiresAuth && (
          <span className="text-xs text-yellow-500/80 border border-yellow-500/30 px-2 py-0.5 rounded">AUTH</span>
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-white/5 pt-4">
          <p className="text-sm text-muted-foreground">{endpoint.description}</p>

          {endpoint.params && endpoint.params.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">Parameters</h4>
              <div className="space-y-1">
                {endpoint.params.map((p) => (
                  <div key={p.name} className="flex items-center gap-2 text-sm">
                    <code className="text-red-400 font-mono">{p.name}</code>
                    <span className="text-white/40">{p.type}</span>
                    {p.required && <span className="text-red-500 text-xs">required</span>}
                    <span className="text-white/50">— {p.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {endpoint.body && endpoint.body.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-2">Request Body</h4>
              <div className="space-y-1">
                {endpoint.body.map((p) => (
                  <div key={p.name} className="flex items-center gap-2 text-sm">
                    <code className="text-blue-400 font-mono">{p.name}</code>
                    <span className="text-white/40">{p.type}</span>
                    {p.required && <span className="text-red-500 text-xs">required</span>}
                    <span className="text-white/50">— {p.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                {response ? "Live Response" : "Example Response"}
              </h4>
              <div className="flex gap-2">
                <button onClick={copyUrl} className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1">
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy URL"}
                </button>
                {isCallable && (
                  <Button size="sm" variant="outline" onClick={tryIt} disabled={loading} className="h-6 text-xs gap-1">
                    <Play className="w-3 h-3" />
                    {loading ? "Loading..." : "Try it"}
                  </Button>
                )}
              </div>
            </div>
            <pre className="bg-black/60 border border-white/5 rounded-lg p-3 text-xs font-mono text-green-400 overflow-x-auto max-h-64 overflow-y-auto">
              {response || endpoint.exampleResponse}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ApiDocsPage() {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(["Network"]));

  const toggleGroup = (name: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-white/5 bg-black/40">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-6">
            <Link to="/dashboard" className="text-white/40 hover:text-white/70 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">◉</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold">OrbiSphere API</h1>
              <p className="text-sm text-muted-foreground">SphereChain REST API Documentation</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-2">
              <span className="text-white/40">Base URL</span>
              <code className="ml-2 text-red-400 font-mono">{API_BASE}</code>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-2">
              <span className="text-white/40">Format</span>
              <code className="ml-2 text-emerald-400 font-mono">JSON</code>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-2">
              <span className="text-white/40">Auth</span>
              <code className="ml-2 text-yellow-400 font-mono">X-API-Key header</code>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Quick overview */}
        <Card className="bg-white/[0.02] border-white/5">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-red-400">18</div>
                <div className="text-xs text-muted-foreground">Endpoints</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-400">6</div>
                <div className="text-xs text-muted-foreground">Categories</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-400">REST</div>
                <div className="text-xs text-muted-foreground">Architecture</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-400">CORS</div>
                <div className="text-xs text-muted-foreground">Enabled</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Endpoint Groups */}
        {endpointGroups.map((group) => (
          <Card key={group.name} className="bg-white/[0.02] border-white/5 overflow-hidden">
            <CardHeader
              className="cursor-pointer hover:bg-white/[0.02] transition-colors"
              onClick={() => toggleGroup(group.name)}
            >
              <CardTitle className="flex items-center gap-3 text-lg">
                {openGroups.has(group.name) ? <ChevronDown className="w-5 h-5 text-red-400" /> : <ChevronRight className="w-5 h-5 text-red-400" />}
                <span className="text-red-400">{group.icon}</span>
                {group.name}
                <span className="text-xs text-muted-foreground font-normal ml-auto">
                  {group.endpoints.length} endpoint{group.endpoints.length > 1 ? "s" : ""}
                </span>
              </CardTitle>
              <p className="text-sm text-muted-foreground ml-12">{group.description}</p>
            </CardHeader>

            {openGroups.has(group.name) && (
              <CardContent className="space-y-2 pt-0">
                {group.endpoints.map((endpoint) => (
                  <EndpointCard key={endpoint.path} endpoint={endpoint} baseUrl={API_BASE} />
                ))}
              </CardContent>
            )}
          </Card>
        ))}

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground py-8">
          <p>OrbiSphere SphereChain API • Powered by LinkUSD</p>
          <p className="text-xs mt-1">Not blockchain. SphereChain.</p>
        </div>
      </div>
    </div>
  );
}
