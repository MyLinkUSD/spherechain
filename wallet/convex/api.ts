import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// ─── API Key Helpers ─────────────────────────────────────────────

export const validateApiKey = internalMutation({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    const apiKey = await ctx.db
      .query("apiKeys")
      .withIndex("by_key", (q) => q.eq("key", key))
      .first();
    if (!apiKey || !apiKey.active) return null;

    // Simple rate limiting: reset count every minute
    const now = Date.now();
    if (now - apiKey.lastReset > 60_000) {
      await ctx.db.patch(apiKey._id, { requestCount: 1, lastReset: now });
      return apiKey;
    }
    if (apiKey.requestCount >= apiKey.rateLimit) return null; // rate limited
    await ctx.db.patch(apiKey._id, { requestCount: apiKey.requestCount + 1 });
    return apiKey;
  },
});

// ─── Wallet Queries ──────────────────────────────────────────────

export const getWalletByAddress = query({
  args: { address: v.string() },
  handler: async (ctx, { address }) => {
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (q) => q.eq("address", address))
      .first();
    if (!wallet) return null;
    // Public view — never expose sentence or cipherText
    return {
      address: wallet.address,
      balance: wallet.balance,
      cipherFingerprint: wallet.cipherFingerprint,
      nodeStatus: wallet.nodeStatus,
      shardCount: wallet.shardAssignments.length,
      createdAt: wallet.createdAt,
    };
  },
});

export const getShardsByAddress = query({
  args: { address: v.string() },
  handler: async (ctx, { address }) => {
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (q) => q.eq("address", address))
      .first();
    if (!wallet) return null;
    return {
      address: wallet.address,
      shards: wallet.shardAssignments.map((s) => ({
        shardId: s.shardId,
        category: s.category,
        priority: s.priority,
      })),
      redundancy: 7,
      totalShards: wallet.shardAssignments.length,
    };
  },
});

// ─── Transaction Queries ─────────────────────────────────────────

export const getTransactionBySphereHash = query({
  args: { sphereHash: v.string() },
  handler: async (ctx, { sphereHash }) => {
    const tx = await ctx.db
      .query("transactions")
      .withIndex("by_sphereHash", (q) => q.eq("sphereHash", sphereHash))
      .first();
    if (!tx) return null;
    return {
      sphereHash: tx.sphereHash,
      type: tx.type,
      amount: tx.amount,
      fromAddress: tx.fromAddress,
      toAddress: tx.toAddress,
      description: tx.description,
      status: tx.status,
      timestamp: tx.timestamp,
    };
  },
});

export const getTransactionsByAddress = query({
  args: { address: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, { address, limit }) => {
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (q) => q.eq("address", address))
      .first();
    if (!wallet) return [];
    const txs = await ctx.db
      .query("transactions")
      .withIndex("by_walletId", (q) => q.eq("walletId", wallet._id))
      .collect();
    const sorted = txs.sort((a, b) => b.timestamp - a.timestamp);
    return sorted.slice(0, limit ?? 50).map((tx) => ({
      sphereHash: tx.sphereHash,
      type: tx.type,
      amount: tx.amount,
      fromAddress: tx.fromAddress,
      toAddress: tx.toAddress,
      description: tx.description,
      status: tx.status,
      timestamp: tx.timestamp,
    }));
  },
});

export const getPendingTransactions = query({
  args: { address: v.string() },
  handler: async (ctx, { address }) => {
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (q) => q.eq("address", address))
      .first();
    if (!wallet) return [];
    const txs = await ctx.db
      .query("transactions")
      .withIndex("by_walletId", (q) => q.eq("walletId", wallet._id))
      .collect();
    return txs
      .filter((tx) => tx.status === "pending")
      .sort((a, b) => b.timestamp - a.timestamp)
      .map((tx) => ({
        sphereHash: tx.sphereHash,
        type: tx.type,
        amount: tx.amount,
        fromAddress: tx.fromAddress,
        toAddress: tx.toAddress,
        status: tx.status,
        timestamp: tx.timestamp,
      }));
  },
});

// ─── Circle Queries ──────────────────────────────────────────────

export const getCirclesByAddress = query({
  args: { address: v.string() },
  handler: async (ctx, { address }) => {
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (q) => q.eq("address", address))
      .first();
    if (!wallet) return [];
    const circles = await ctx.db
      .query("circles")
      .withIndex("by_walletId", (q) => q.eq("walletId", wallet._id))
      .collect();
    return circles.map((c) => ({
      id: c._id,
      name: c.name,
      color: c.color,
      memberCount: c.members.length,
      members: c.members,
      createdAt: c.createdAt,
    }));
  },
});

// ─── Contact Queries ─────────────────────────────────────────────

export const getContactsByAddress = query({
  args: { address: v.string() },
  handler: async (ctx, { address }) => {
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (q) => q.eq("address", address))
      .first();
    if (!wallet) return [];
    const contacts = await ctx.db
      .query("contacts")
      .withIndex("by_walletId", (q) => q.eq("walletId", wallet._id))
      .collect();
    return contacts.map((c) => ({
      id: c._id,
      name: c.name,
      address: c.address,
      addedAt: c.addedAt,
    }));
  },
});

// ─── Network Queries ─────────────────────────────────────────────

export const getNetworkStatus = query({
  args: {},
  handler: async (ctx) => {
    const allWallets = await ctx.db.query("wallets").collect();
    const allTxs = await ctx.db.query("transactions").collect();

    const onlineNodes = allWallets.filter((w) => w.nodeStatus.online).length;
    const totalPeers = allWallets.reduce(
      (sum, w) => sum + w.nodeStatus.peersConnected,
      0
    );
    const totalShards = allWallets.reduce(
      (sum, w) => sum + w.shardAssignments.length,
      0
    );
    const totalSupply = allWallets.reduce((sum, w) => sum + w.balance, 0);
    const confirmedTxs = allTxs.filter((t) => t.status === "confirmed").length;
    const latestTx = allTxs.sort((a, b) => b.timestamp - a.timestamp)[0];

    return {
      network: "OrbiSphere SphereChain",
      currency: "LinkUSD",
      maxSupply: 1_000_000_000,
      circulatingSupply: totalSupply,
      totalNodes: allWallets.length,
      onlineNodes,
      totalPeers,
      totalShards,
      shardRedundancy: 7,
      totalSpheres: confirmedTxs,
      latestSphereHash: latestTx?.sphereHash ?? null,
      latestSphereTimestamp: latestTx?.timestamp ?? null,
      status: "operational",
    };
  },
});

export const getActiveNodes = query({
  args: {},
  handler: async (ctx) => {
    const allWallets = await ctx.db.query("wallets").collect();
    return allWallets.map((w) => ({
      address: w.address,
      online: w.nodeStatus.online,
      peersConnected: w.nodeStatus.peersConnected,
      shardsHeld: w.nodeStatus.shardsHeld,
      uptime: w.nodeStatus.uptime,
      lastSync: w.nodeStatus.lastSync,
    }));
  },
});

export const getLatestSphere = query({
  args: {},
  handler: async (ctx) => {
    const allTxs = await ctx.db.query("transactions").collect();
    const latest = allTxs.sort((a, b) => b.timestamp - a.timestamp)[0];
    if (!latest) return null;
    return {
      sphereHash: latest.sphereHash,
      type: latest.type,
      amount: latest.amount,
      fromAddress: latest.fromAddress,
      toAddress: latest.toAddress,
      status: latest.status,
      timestamp: latest.timestamp,
    };
  },
});

// ─── Explorer Queries ────────────────────────────────────────────

export const getAllTransactions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    const allTxs = await ctx.db.query("transactions").collect();
    const sorted = allTxs.sort((a, b) => b.timestamp - a.timestamp);
    return sorted.slice(0, limit ?? 100).map((tx) => ({
      sphereHash: tx.sphereHash,
      type: tx.type,
      amount: tx.amount,
      fromAddress: tx.fromAddress,
      toAddress: tx.toAddress,
      description: tx.description,
      status: tx.status,
      timestamp: tx.timestamp,
    }));
  },
});

export const getAllWallets = query({
  args: {},
  handler: async (ctx) => {
    const allWallets = await ctx.db.query("wallets").collect();
    return allWallets.map((w) => ({
      address: w.address,
      balance: w.balance,
      cipherFingerprint: w.cipherFingerprint,
      nodeStatus: w.nodeStatus,
      shardCount: w.shardAssignments.length,
      createdAt: w.createdAt,
    }));
  },
});

export const searchExplorer = query({
  args: { query: v.string() },
  handler: async (ctx, { query: q }) => {
    const results: {
      type: string;
      data: any;
    }[] = [];

    // Search transactions by sphere hash
    const tx = await ctx.db
      .query("transactions")
      .withIndex("by_sphereHash", (idx) => idx.eq("sphereHash", q))
      .first();
    if (tx) {
      results.push({
        type: "transaction",
        data: {
          sphereHash: tx.sphereHash,
          type: tx.type,
          amount: tx.amount,
          fromAddress: tx.fromAddress,
          toAddress: tx.toAddress,
          description: tx.description,
          status: tx.status,
          timestamp: tx.timestamp,
        },
      });
    }

    // Search wallets by address
    const wallet = await ctx.db
      .query("wallets")
      .withIndex("by_address", (idx) => idx.eq("address", q))
      .first();
    if (wallet) {
      results.push({
        type: "wallet",
        data: {
          address: wallet.address,
          balance: wallet.balance,
          cipherFingerprint: wallet.cipherFingerprint,
          nodeStatus: wallet.nodeStatus,
          shardCount: wallet.shardAssignments.length,
          createdAt: wallet.createdAt,
        },
      });
    }

    return { query: q, results, count: results.length };
  },
});

// ─── API Key Management ──────────────────────────────────────────

export const generateApiKey = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    // Generate a random API key
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let key = "orb_";
    for (let i = 0; i < 48; i++) {
      key += chars[Math.floor(Math.random() * chars.length)];
    }

    const keyId = await ctx.db.insert("apiKeys", {
      userId: "placeholder" as any, // Will be set properly with auth
      key,
      name,
      permissions: ["read", "write"],
      rateLimit: 60,
      requestCount: 0,
      lastReset: Date.now(),
      active: true,
      createdAt: Date.now(),
    });

    return { id: keyId, key, name };
  },
});
