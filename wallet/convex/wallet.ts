import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ─── Cipher Engine ───────────────────────────────────────────────
const FOREIGN_SYMBOLS: Record<string, string> = {
  A: "Ξ", B: "B", C: "Ψ", D: "D", E: "Σ", F: "F",
  G: "Ω", H: "H", I: "Δ", J: "Ж", K: "K", L: "Λ",
  M: "𓂀", N: "N", O: "Φ", P: "P", Q: "Ш", R: "R",
  S: "Ț", T: "T", U: "Ф", V: "V", W: "Ю", X: "X",
  Y: "Θ", Z: "Z",
};

function spiralReorder(alpha: string[]): string[] {
  const result: string[] = [];
  const mid = Math.floor(alpha.length / 2);
  let left = mid;
  let right = mid + 1;
  let fromLeft = true;
  while (result.length < alpha.length) {
    if (fromLeft && left >= 0) { result.push(alpha[left]); left--; }
    else if (!fromLeft && right < alpha.length) { result.push(alpha[right]); right++; }
    else if (left >= 0) { result.push(alpha[left]); left--; }
    else if (right < alpha.length) { result.push(alpha[right]); right++; }
    fromLeft = !fromLeft;
  }
  return result;
}

function generateCipher(sentence: string) {
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const spiraled = spiralReorder(alpha);
  const subMap: Record<string, string> = {};
  for (let i = 0; i < spiraled.length; i++) {
    const letter = spiraled[i];
    subMap[letter] = i % 2 === 0 ? (FOREIGN_SYMBOLS[letter] || letter) : letter;
  }
  const upper = sentence.toUpperCase();
  let cipher = "";
  for (const ch of upper) { cipher += subMap[ch] ?? ch; }

  const freq: Record<string, number> = {};
  for (const ch of upper) { if (/[A-Z]/.test(ch)) freq[ch] = (freq[ch] || 0) + 1; }

  const shardCategories = [
    "consensus_votes", "circle_membership", "reputation_scores",
    "challenge_responses", "data_anchors", "transaction_proofs",
    "cipher_verification", "node_registry", "shard_metadata",
    "temporal_logs", "identity_proofs", "reward_distribution", "governance_votes",
  ];
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  const shardAssignments = sorted
    .slice(0, Math.min(sorted.length, shardCategories.length))
    .map(([, count], i) => ({
      shardId: `shard-${Date.now().toString(36)}-${i}`,
      category: shardCategories[i],
      priority: count,
    }));

  let hash = 0;
  for (const ch of cipher + sentence) { hash = ((hash << 5) - hash + ch.charCodeAt(0)) | 0; }
  const fingerprint =
    Math.abs(hash).toString(16).padStart(8, "0") +
    Math.abs(hash * 31).toString(16).padStart(8, "0") +
    Math.abs(hash * 997).toString(16).padStart(8, "0") +
    Math.abs(hash * 7919).toString(16).padStart(8, "0");

  return { cipherText: cipher, fingerprint, shardAssignments };
}

function generateAddress(): string {
  const chars = "0123456789abcdef";
  let addr = "0xOrb";
  for (let i = 0; i < 36; i++) addr += chars[Math.floor(Math.random() * chars.length)];
  return addr;
}

// ─── Helper: get wallet for current user ─────────────────────────
async function getMyWallet(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) return { userId: null, wallet: null };
  const wallet = await ctx.db
    .query("wallets")
    .withIndex("by_userId", (q: any) => q.eq("userId", userId))
    .first();
  return { userId, wallet };
}

// ─── Queries ─────────────────────────────────────────────────────

export const getWallet = query({
  args: {},
  handler: async (ctx) => {
    const { wallet } = await getMyWallet(ctx);
    return wallet;
  },
});

export const getTransactions = query({
  args: {},
  handler: async (ctx) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return [];
    const txs = await ctx.db
      .query("transactions")
      .withIndex("by_walletId", (q: any) => q.eq("walletId", wallet._id))
      .collect();
    return txs.sort((a: any, b: any) => b.timestamp - a.timestamp);
  },
});

export const getCircles = query({
  args: {},
  handler: async (ctx) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return [];
    return await ctx.db
      .query("circles")
      .withIndex("by_walletId", (q: any) => q.eq("walletId", wallet._id))
      .collect();
  },
});

export const getContacts = query({
  args: {},
  handler: async (ctx) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return [];
    return await ctx.db
      .query("contacts")
      .withIndex("by_walletId", (q: any) => q.eq("walletId", wallet._id))
      .collect();
  },
});

// ─── Mutations ───────────────────────────────────────────────────

export const createWallet = mutation({
  args: { sentence: v.string() },
  returns: v.object({
    success: v.boolean(),
    address: v.optional(v.string()),
    cipherText: v.optional(v.string()),
    fingerprint: v.optional(v.string()),
    error: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { success: false, error: "Not authenticated" };

    const existing = await ctx.db
      .query("wallets")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (existing) return { success: false, error: "Wallet already exists" };

    const words = args.sentence.trim().split(/\s+/);
    if (words.length < 7) return { success: false, error: "Sentence must be at least 7 words" };

    const { cipherText, fingerprint, shardAssignments } = generateCipher(args.sentence);
    const address = generateAddress();

    const walletId = await ctx.db.insert("wallets", {
      userId,
      address,
      cipherFingerprint: fingerprint,
      sentence: args.sentence,
      cipherText,
      balance: 1000,
      shardAssignments,
      nodeStatus: {
        online: true,
        uptime: 0,
        peersConnected: Math.floor(Math.random() * 20) + 5,
        shardsHeld: shardAssignments.length,
        lastSync: Date.now(),
      },
      createdAt: Date.now(),
    });

    await ctx.db.insert("transactions", {
      walletId,
      type: "reward",
      amount: 1000,
      fromAddress: "OrbiSphere Network",
      toAddress: address,
      description: "Welcome to OrbiSphere — initial node reward",
      status: "confirmed",
      sphereHash: `sphere-${Date.now().toString(36)}-genesis`,
      timestamp: Date.now(),
    });

    await ctx.db.insert("circles", {
      walletId,
      name: "Inner Circle",
      color: "#ef4444",
      members: [],
      createdAt: Date.now(),
    });

    return { success: true, address, cipherText, fingerprint };
  },
});

export const sendLinkUSD = mutation({
  args: {
    toAddress: v.string(),
    amount: v.number(),
    description: v.optional(v.string()),
  },
  returns: v.object({ success: v.boolean(), error: v.optional(v.string()) }),
  handler: async (ctx, args) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return { success: false, error: "No wallet found" };
    if (args.amount <= 0) return { success: false, error: "Invalid amount" };
    if (args.amount > wallet.balance) return { success: false, error: "Insufficient balance" };

    await ctx.db.patch(wallet._id, { balance: wallet.balance - args.amount });

    await ctx.db.insert("transactions", {
      walletId: wallet._id,
      type: "send",
      amount: args.amount,
      fromAddress: wallet.address,
      toAddress: args.toAddress,
      description: args.description || "LinkUSD Transfer",
      status: "confirmed",
      sphereHash: `sphere-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
    });

    return { success: true };
  },
});

export const addContact = mutation({
  args: { name: v.string(), address: v.string() },
  returns: v.object({ success: v.boolean(), error: v.optional(v.string()) }),
  handler: async (ctx, args) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return { success: false, error: "No wallet found" };

    await ctx.db.insert("contacts", {
      walletId: wallet._id,
      name: args.name,
      address: args.address,
      addedAt: Date.now(),
    });
    return { success: true };
  },
});

export const createCircle = mutation({
  args: { name: v.string(), color: v.string() },
  returns: v.object({ success: v.boolean(), error: v.optional(v.string()) }),
  handler: async (ctx, args) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return { success: false, error: "No wallet found" };

    await ctx.db.insert("circles", {
      walletId: wallet._id,
      name: args.name,
      color: args.color,
      members: [],
      createdAt: Date.now(),
    });
    return { success: true };
  },
});

export const addMemberToCircle = mutation({
  args: { circleId: v.id("circles"), name: v.string(), address: v.string() },
  returns: v.object({ success: v.boolean(), error: v.optional(v.string()) }),
  handler: async (ctx, args) => {
    const circle = await ctx.db.get(args.circleId);
    if (!circle) return { success: false, error: "Circle not found" };
    await ctx.db.patch(args.circleId, {
      members: [...circle.members, { name: args.name, address: args.address }],
    });
    return { success: true };
  },
});

export const getSha256Decoy = query({
  args: {},
  handler: async (ctx) => {
    const { wallet } = await getMyWallet(ctx);
    if (!wallet) return null;

    const fakeHashes = [];
    const chars = "0123456789abcdef";
    for (let i = 0; i < 6; i++) {
      let hash = "";
      for (let j = 0; j < 64; j++) hash += chars[Math.floor(Math.random() * chars.length)];
      fakeHashes.push(hash);
    }
    return {
      algorithm: "SHA-256",
      keyDerivation: "PBKDF2-HMAC-SHA256",
      iterations: 600000,
      saltLength: 32,
      hashes: fakeHashes,
      status: "ACTIVE",
    };
  },
});
