import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Initialize the red pill counter (run once)
export const initCounter = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const existing = await ctx.db.query("red_pill_counter").first();
    if (!existing) {
      await ctx.db.insert("red_pill_counter", {
        totalSlots: 25,
        claimedSlots: 0,
        closed: false,
      });
    }
    return null;
  },
});

// Get the current red pill status
export const getRedPillStatus = query({
  args: {},
  returns: v.object({
    totalSlots: v.number(),
    claimedSlots: v.number(),
    closed: v.boolean(),
  }),
  handler: async (ctx) => {
    const counter = await ctx.db.query("red_pill_counter").first();
    if (!counter) {
      return { totalSlots: 25, claimedSlots: 0, closed: false };
    }
    return {
      totalSlots: counter.totalSlots,
      claimedSlots: counter.claimedSlots,
      closed: counter.closed,
    };
  },
});

// Record a blue pill choice
export const chooseBluePill = mutation({
  args: { sessionId: v.string() },
  returns: v.object({ success: v.boolean(), reward: v.number() }),
  handler: async (ctx, args) => {
    // Check if session already chose
    const existing = await ctx.db
      .query("singularity_visitors")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (existing) {
      return { success: false, reward: 0 };
    }

    await ctx.db.insert("singularity_visitors", {
      sessionId: args.sessionId,
      choice: "blue",
      timestamp: Date.now(),
      rewardAmount: 500,
    });

    return { success: true, reward: 500 };
  },
});

// Record a red pill choice
export const chooseRedPill = mutation({
  args: { sessionId: v.string() },
  returns: v.object({ success: v.boolean(), slotsRemaining: v.number() }),
  handler: async (ctx, args) => {
    // Check if session already chose
    const existing = await ctx.db
      .query("singularity_visitors")
      .withIndex("by_sessionId", (q) => q.eq("sessionId", args.sessionId))
      .first();

    if (existing) {
      return { success: false, slotsRemaining: 0 };
    }

    const counter = await ctx.db.query("red_pill_counter").first();
    if (!counter || counter.closed) {
      return { success: false, slotsRemaining: 0 };
    }

    await ctx.db.insert("singularity_visitors", {
      sessionId: args.sessionId,
      choice: "red",
      timestamp: Date.now(),
      rewardAmount: 10000,
    });

    return {
      success: true,
      slotsRemaining: counter.totalSlots - counter.claimedSlots,
    };
  },
});

// Submit email for red pill path
export const submitRedPillEmail = mutation({
  args: { email: v.string(), sessionId: v.string() },
  returns: v.object({
    success: v.boolean(),
    message: v.string(),
    entryNumber: v.optional(v.number()),
  }),
  handler: async (ctx, args) => {
    // Check counter
    const counter = await ctx.db.query("red_pill_counter").first();
    if (!counter) {
      // Init counter
      await ctx.db.insert("red_pill_counter", {
        totalSlots: 25,
        claimedSlots: 0,
        closed: false,
      });
      return await submitEntry(ctx, args, 0);
    }

    if (counter.closed) {
      return {
        success: false,
        message: "The path has been sealed.",
        entryNumber: undefined,
      };
    }

    // Check if email already submitted
    const existingEmail = await ctx.db
      .query("red_pill_entries")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existingEmail) {
      return {
        success: false,
        message: "This email has already entered the rabbit hole.",
        entryNumber: existingEmail.entryNumber,
      };
    }

    return await submitEntry(ctx, args, counter.claimedSlots);
  },
});

async function submitEntry(
  ctx: { db: any },
  args: { email: string; sessionId: string },
  currentClaimed: number,
) {
  const entryNumber = currentClaimed + 1;

  await ctx.db.insert("red_pill_entries", {
    email: args.email,
    sessionId: args.sessionId,
    entryNumber,
    stage1Complete: false,
    stage2Complete: false,
    verified: false,
    timestamp: Date.now(),
  });

  // Update counter
  const counter = await ctx.db.query("red_pill_counter").first();
  if (counter) {
    await ctx.db.patch(counter._id, {
      claimedSlots: entryNumber,
      closed: entryNumber >= 25,
    });
  }

  return {
    success: true,
    message: `You are entry #${entryNumber} of 25.`,
    entryNumber,
  };
}

// Get stats (for admin/internal use)
export const getStats = query({
  args: {},
  returns: v.object({
    totalVisitors: v.number(),
    blueCount: v.number(),
    redCount: v.number(),
    emailsCollected: v.number(),
    slotsRemaining: v.number(),
  }),
  handler: async (ctx) => {
    const allVisitors = await ctx.db.query("singularity_visitors").collect();
    const blueCount = allVisitors.filter((v) => v.choice === "blue").length;
    const redCount = allVisitors.filter((v) => v.choice === "red").length;
    const entries = await ctx.db.query("red_pill_entries").collect();
    const counter = await ctx.db.query("red_pill_counter").first();

    return {
      totalVisitors: allVisitors.length,
      blueCount,
      redCount,
      emailsCollected: entries.length,
      slotsRemaining: counter
        ? counter.totalSlots - counter.claimedSlots
        : 25,
    };
  },
});
