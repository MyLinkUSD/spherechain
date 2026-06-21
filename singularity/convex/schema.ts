import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const schema = defineSchema({
  ...authTables,

  // Track every visitor's choice
  singularity_visitors: defineTable({
    sessionId: v.string(),
    choice: v.union(v.literal("red"), v.literal("blue")),
    timestamp: v.number(),
    rewardAmount: v.number(),
  }).index("by_sessionId", ["sessionId"]),

  // Red pill email submissions + verification
  red_pill_entries: defineTable({
    email: v.string(),
    sessionId: v.string(),
    entryNumber: v.number(), // 1-25
    stage1Complete: v.boolean(),
    stage2Complete: v.boolean(),
    stage1Answer: v.optional(v.string()),
    stage2Answer: v.optional(v.string()),
    verified: v.boolean(),
    timestamp: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_entryNumber", ["entryNumber"]),

  // Counter for red pill slots (single document)
  red_pill_counter: defineTable({
    totalSlots: v.number(), // 25
    claimedSlots: v.number(), // 0-25
    closed: v.boolean(),
  }),
});

export default schema;
