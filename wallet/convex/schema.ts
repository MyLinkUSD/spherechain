import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,

  // Wallets linked to user accounts
  wallets: defineTable({
    userId: v.id("users"),
    address: v.string(),
    cipherFingerprint: v.string(),
    sentence: v.string(),
    cipherText: v.string(),
    balance: v.number(),
    shardAssignments: v.array(
      v.object({
        shardId: v.string(),
        category: v.string(),
        priority: v.number(),
      })
    ),
    nodeStatus: v.object({
      online: v.boolean(),
      uptime: v.number(),
      peersConnected: v.number(),
      shardsHeld: v.number(),
      lastSync: v.number(),
    }),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_address", ["address"]),

  // Transaction history
  transactions: defineTable({
    walletId: v.id("wallets"),
    type: v.union(v.literal("send"), v.literal("receive"), v.literal("reward")),
    amount: v.number(),
    fromAddress: v.string(),
    toAddress: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("failed")
    ),
    sphereHash: v.string(),
    timestamp: v.number(),
  })
    .index("by_walletId", ["walletId"])
    .index("by_sphereHash", ["sphereHash"]),

  // Circles (social groups)
  circles: defineTable({
    walletId: v.id("wallets"),
    name: v.string(),
    color: v.string(),
    members: v.array(
      v.object({
        name: v.string(),
        address: v.string(),
      })
    ),
    createdAt: v.number(),
  }).index("by_walletId", ["walletId"]),

  // Contacts
  contacts: defineTable({
    walletId: v.id("wallets"),
    name: v.string(),
    address: v.string(),
    circleId: v.optional(v.id("circles")),
    addedAt: v.number(),
  }).index("by_walletId", ["walletId"]),

  // API Keys for external access
  apiKeys: defineTable({
    userId: v.id("users"),
    key: v.string(),
    name: v.string(),
    permissions: v.array(v.string()),
    rateLimit: v.number(), // requests per minute
    requestCount: v.number(),
    lastReset: v.number(),
    active: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_key", ["key"])
    .index("by_userId", ["userId"]),
});

export default schema;
