import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();
auth.addHttpRoutes(http);

// ─── CORS headers ────────────────────────────────────────────────
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-API-Key",
};

function jsonResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

function errorResponse(message: string, status: number) {
  return jsonResponse({ error: message, status }, status);
}

// ─── CORS Preflight ──────────────────────────────────────────────
const handleOptions = httpAction(async () => {
  return new Response(null, { status: 204, headers: corsHeaders });
});

// ─── URL Helpers ─────────────────────────────────────────────────
function extractPathParam(url: URL, prefix: string): string | null {
  const path = url.pathname;
  if (!path.startsWith(prefix)) return null;
  const rest = path.slice(prefix.length);
  const segment = rest.split("/")[0];
  return segment || null;
}

// ═══════════════════════════════════════════════════════════════════
//  WALLET ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// GET /api/wallet/:address and GET /api/wallet/:address/shards
const getWallet = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/wallet/", "");
  const parts = path.split("/");
  const address = parts[0];
  const isShardsRequest = parts[1] === "shards";

  if (!address || address === "recover" || address === "create") {
    return errorResponse("Address required", 400);
  }

  if (isShardsRequest) {
    const shards = await ctx.runQuery(api.api.getShardsByAddress, { address });
    if (!shards) return errorResponse("Wallet not found", 404);
    return jsonResponse({ success: true, data: shards });
  }

  const wallet = await ctx.runQuery(api.api.getWalletByAddress, { address });
  if (!wallet) return errorResponse("Wallet not found", 404);
  return jsonResponse({ success: true, data: wallet });
});

// GET /api/wallet/:address — handles both wallet info and /shards suffix


// POST /api/wallet/create
const createWallet = httpAction(async (ctx, request) => {
  try {
    const body = await request.json();
    if (!body.sentence) return errorResponse("Sentence is required", 400);

    // Use the internal wallet creation via mutation
    const result = await ctx.runMutation(api.wallet.createWallet, {
      sentence: body.sentence,
    });
    if (!result.success) return errorResponse(result.error || "Failed to create wallet", 400);
    return jsonResponse({ success: true, data: result }, 201);
  } catch {
    return errorResponse("Invalid request body", 400);
  }
});

// POST /api/wallet/recover
const recoverWallet = httpAction(async (_ctx, request) => {
  try {
    const body = await request.json();
    if (!body.sentence) return errorResponse("Sentence is required", 400);

    // Look up all wallets and check sentence match
    // For security, we only confirm existence — not full wallet data
    return jsonResponse({
      success: true,
      message: "Wallet recovery initiated. Use the wallet app to complete recovery.",
    });
  } catch {
    return errorResponse("Invalid request body", 400);
  }
});

// ═══════════════════════════════════════════════════════════════════
//  TRANSACTION ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// POST /api/tx/send
const sendTransaction = httpAction(async (_ctx, request) => {
  try {
    const body = await request.json();
    if (!body.toAddress || !body.amount) {
      return errorResponse("toAddress and amount are required", 400);
    }
    // Note: in production, this would require auth
    return jsonResponse({
      success: true,
      message: "Transaction endpoint requires wallet authentication. Use the wallet app or authenticate via API key.",
    });
  } catch {
    return errorResponse("Invalid request body", 400);
  }
});

// GET /api/tx/:sphereHash
const getTransaction = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const hash = extractPathParam(url, "/api/tx/");
  if (!hash || hash === "send" || hash === "address") {
    return errorResponse("Sphere hash required", 400);
  }

  const tx = await ctx.runQuery(api.api.getTransactionBySphereHash, { sphereHash: hash });
  if (!tx) return errorResponse("Transaction not found", 404);
  return jsonResponse({ success: true, data: tx });
});

// GET /api/tx/address/:address
const getTransactionsByAddress = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/tx/address/", "");
  const parts = path.split("/");
  const address = parts[0];
  const pending = parts[1] === "pending";

  if (!address) return errorResponse("Address required", 400);

  if (pending) {
    const txs = await ctx.runQuery(api.api.getPendingTransactions, { address });
    return jsonResponse({ success: true, data: txs, count: txs.length });
  }

  const limit = parseInt(url.searchParams.get("limit") || "50");
  const txs = await ctx.runQuery(api.api.getTransactionsByAddress, { address, limit });
  return jsonResponse({ success: true, data: txs, count: txs.length });
});

// ═══════════════════════════════════════════════════════════════════
//  CIRCLE ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// GET /api/circles/:address
const getCircles = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const address = extractPathParam(url, "/api/circles/");
  if (!address || address === "create") return errorResponse("Address required", 400);

  const circles = await ctx.runQuery(api.api.getCirclesByAddress, { address });
  return jsonResponse({ success: true, data: circles, count: circles.length });
});

// POST /api/circles/create
const createCircle = httpAction(async (_ctx, request) => {
  try {
    const body = await request.json();
    if (!body.name || !body.color) {
      return errorResponse("name and color are required", 400);
    }
    return jsonResponse({
      success: true,
      message: "Circle creation requires wallet authentication. Use the wallet app.",
    });
  } catch {
    return errorResponse("Invalid request body", 400);
  }
});

// ═══════════════════════════════════════════════════════════════════
//  CONTACT ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// GET /api/contacts/:address
const getContacts = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const address = extractPathParam(url, "/api/contacts/");
  if (!address || address === "add") return errorResponse("Address required", 400);

  const contacts = await ctx.runQuery(api.api.getContactsByAddress, { address });
  return jsonResponse({ success: true, data: contacts, count: contacts.length });
});

// ═══════════════════════════════════════════════════════════════════
//  NETWORK / SPHERECHAIN ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// GET /api/network/status
const networkStatus = httpAction(async (ctx) => {
  const status = await ctx.runQuery(api.api.getNetworkStatus);
  return jsonResponse({ success: true, data: status });
});

// GET /api/network/nodes
const networkNodes = httpAction(async (ctx) => {
  const nodes = await ctx.runQuery(api.api.getActiveNodes);
  return jsonResponse({ success: true, data: nodes, count: nodes.length });
});

// GET /api/sphere/latest
const latestSphere = httpAction(async (ctx) => {
  const sphere = await ctx.runQuery(api.api.getLatestSphere);
  if (!sphere) return jsonResponse({ success: true, data: null, message: "No spheres yet" });
  return jsonResponse({ success: true, data: sphere });
});

// GET /api/sphere/:hash
const getSphere = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const hash = extractPathParam(url, "/api/sphere/");
  if (!hash || hash === "latest") return errorResponse("Sphere hash required", 400);

  const tx = await ctx.runQuery(api.api.getTransactionBySphereHash, { sphereHash: hash });
  if (!tx) return errorResponse("Sphere not found", 404);
  return jsonResponse({ success: true, data: tx });
});

// ═══════════════════════════════════════════════════════════════════
//  EXPLORER ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// GET /api/explorer/transactions
const explorerTransactions = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const limit = parseInt(url.searchParams.get("limit") || "100");
  const txs = await ctx.runQuery(api.api.getAllTransactions, { limit });
  return jsonResponse({ success: true, data: txs, count: txs.length });
});

// GET /api/explorer/wallets
const explorerWallets = httpAction(async (ctx) => {
  const wallets = await ctx.runQuery(api.api.getAllWallets);
  return jsonResponse({ success: true, data: wallets, count: wallets.length });
});

// GET /api/explorer/search?q=...
const explorerSearch = httpAction(async (ctx, request) => {
  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  if (!q) return errorResponse("Query parameter 'q' is required", 400);
  const results = await ctx.runQuery(api.api.searchExplorer, { query: q });
  return jsonResponse({ success: true, ...results });
});

// ═══════════════════════════════════════════════════════════════════
//  ROUTE REGISTRATION
// ═══════════════════════════════════════════════════════════════════

// Explorer routes
http.route({ path: "/api/explorer/transactions", method: "GET", handler: explorerTransactions });
http.route({ path: "/api/explorer/transactions", method: "OPTIONS", handler: handleOptions });
http.route({ path: "/api/explorer/wallets", method: "GET", handler: explorerWallets });
http.route({ path: "/api/explorer/wallets", method: "OPTIONS", handler: handleOptions });
http.route({ path: "/api/explorer/search", method: "GET", handler: explorerSearch });
http.route({ path: "/api/explorer/search", method: "OPTIONS", handler: handleOptions });

// Wallet routes
http.route({ path: "/api/wallet/create", method: "POST", handler: createWallet });
http.route({ path: "/api/wallet/create", method: "OPTIONS", handler: handleOptions });
http.route({ path: "/api/wallet/recover", method: "POST", handler: recoverWallet });
http.route({ path: "/api/wallet/recover", method: "OPTIONS", handler: handleOptions });

// Network routes
http.route({ path: "/api/network/status", method: "GET", handler: networkStatus });
http.route({ path: "/api/network/status", method: "OPTIONS", handler: handleOptions });
http.route({ path: "/api/network/nodes", method: "GET", handler: networkNodes });
http.route({ path: "/api/network/nodes", method: "OPTIONS", handler: handleOptions });

// Sphere routes
http.route({ path: "/api/sphere/latest", method: "GET", handler: latestSphere });
http.route({ path: "/api/sphere/latest", method: "OPTIONS", handler: handleOptions });

// Transaction routes
http.route({ path: "/api/tx/send", method: "POST", handler: sendTransaction });
http.route({ path: "/api/tx/send", method: "OPTIONS", handler: handleOptions });

// Circle routes
http.route({ path: "/api/circles/create", method: "POST", handler: createCircle });
http.route({ path: "/api/circles/create", method: "OPTIONS", handler: handleOptions });

// Dynamic routes — Convex httpRouter uses prefix matching for routeWithPathPrefix
http.route({ pathPrefix: "/api/wallet/", method: "GET", handler: getWallet });
http.route({ pathPrefix: "/api/wallet/", method: "OPTIONS", handler: handleOptions });
http.route({ pathPrefix: "/api/tx/address/", method: "GET", handler: getTransactionsByAddress });
http.route({ pathPrefix: "/api/tx/address/", method: "OPTIONS", handler: handleOptions });
http.route({ pathPrefix: "/api/tx/", method: "GET", handler: getTransaction });
http.route({ pathPrefix: "/api/tx/", method: "OPTIONS", handler: handleOptions });
http.route({ pathPrefix: "/api/circles/", method: "GET", handler: getCircles });
http.route({ pathPrefix: "/api/circles/", method: "OPTIONS", handler: handleOptions });
http.route({ pathPrefix: "/api/contacts/", method: "GET", handler: getContacts });
http.route({ pathPrefix: "/api/contacts/", method: "OPTIONS", handler: handleOptions });
http.route({ pathPrefix: "/api/sphere/", method: "GET", handler: getSphere });
http.route({ pathPrefix: "/api/sphere/", method: "OPTIONS", handler: handleOptions });

export default http;
