import { publicProcedure, router } from "../trpc";

import { TRPCError } from "@trpc/server";
import { users } from "@/db/schema";
import { z } from "zod";

export const usersRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.select().from(users).orderBy(users.createdAt);
  }),

  create: publicProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100),
        email: z.string().email(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [user] = await ctx.db.insert(users).values(input).returning();

      if (!user) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      return user;
    }),
});
