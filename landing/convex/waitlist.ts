import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const join = mutation({
  args: { email: v.string() },
  returns: v.object({ success: v.boolean(), message: v.string() }),
  handler: async (ctx, { email }) => {
    // Check if already on waitlist
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", email.toLowerCase().trim()))
      .first();

    if (existing) {
      return { success: true, message: "You're already on the list!" };
    }

    await ctx.db.insert("waitlist", {
      email: email.toLowerCase().trim(),
      joinedAt: Date.now(),
    });

    return { success: true, message: "Welcome to the future." };
  },
});

export const count = query({
  args: {},
  returns: v.number(),
  handler: async (ctx) => {
    const entries = await ctx.db.query("waitlist").collect();
    return entries.length;
  },
});
