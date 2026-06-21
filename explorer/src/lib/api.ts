const API_BASE = "https://moonlit-sockeye-532.convex.site";

export interface NetworkStatus {
  network: string;
  currency: string;
  maxSupply: number;
  circulatingSupply: number;
  totalNodes: number;
  onlineNodes: number;
  totalPeers: number;
  totalShards: number;
  shardRedundancy: number;
  totalSpheres: number;
  latestSphereHash: string | null;
  latestSphereTimestamp: number | null;
  status: string;
}

export interface Node {
  address: string;
  online: boolean;
  peersConnected: number;
  shardsHeld: number;
  uptime: number;
  lastSync: number;
}

export interface Transaction {
  sphereHash: string;
  type: "send" | "receive" | "reward";
  amount: number;
  fromAddress: string;
  toAddress: string;
  description?: string;
  status: "pending" | "confirmed" | "failed";
  timestamp: number;
}

export interface Wallet {
  address: string;
  balance: number;
  cipherFingerprint: string;
  nodeStatus: {
    online: boolean;
    peersConnected: number;
    shardsHeld: number;
    uptime: number;
    lastSync: number;
  };
  shardCount: number;
  createdAt: number;
}

export interface SearchResult {
  query: string;
  results: Array<{
    type: "transaction" | "wallet";
    data: any;
  }>;
  count: number;
}

async function fetchAPI<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "API error");
  return json.data ?? json;
}

export async function getNetworkStatus(): Promise<NetworkStatus> {
  return fetchAPI<NetworkStatus>("/api/network/status");
}

export async function getNodes(): Promise<Node[]> {
  return fetchAPI<Node[]>("/api/network/nodes");
}

export async function getLatestSphere(): Promise<Transaction | null> {
  return fetchAPI<Transaction | null>("/api/sphere/latest");
}

export async function getSphereByHash(hash: string): Promise<Transaction> {
  return fetchAPI<Transaction>(`/api/sphere/${encodeURIComponent(hash)}`);
}

export async function getWalletByAddress(address: string): Promise<Wallet> {
  return fetchAPI<Wallet>(`/api/wallet/${encodeURIComponent(address)}`);
}

export async function getTransactionsByAddress(address: string): Promise<Transaction[]> {
  return fetchAPI<Transaction[]>(`/api/tx/address/${encodeURIComponent(address)}`);
}

export async function getAllTransactions(limit = 100): Promise<Transaction[]> {
  return fetchAPI<Transaction[]>(`/api/explorer/transactions?limit=${limit}`);
}

export async function getAllWallets(): Promise<Wallet[]> {
  return fetchAPI<Wallet[]>("/api/explorer/wallets");
}

export async function searchExplorer(query: string): Promise<SearchResult> {
  const res = await fetch(`${API_BASE}/api/explorer/search?q=${encodeURIComponent(query)}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "Search error");
  return json as SearchResult;
}

export function formatAddress(addr: string, len = 8): string {
  if (addr.length <= len * 2 + 3) return addr;
  return `${addr.slice(0, len)}...${addr.slice(-len)}`;
}

export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString();
}

export function timeAgo(ts: number): string {
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
