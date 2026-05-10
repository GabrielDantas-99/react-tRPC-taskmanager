import { and, eq } from "drizzle-orm";
import { publicProcedure, router } from "../trpc";
import { taskStatusEnum, tasks } from "@/db/schema";

import { TRPCError } from "@trpc/server";
import { z } from "zod";

const taskStatusSchema = z.enum(taskStatusEnum.enumValues);

export const tasksRouter = router({
  list: publicProcedure
    .input(
      z
        .object({
          userId: z.string().uuid().optional(),
          status: taskStatusSchema.optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];

      if (input?.userId) conditions.push(eq(tasks.userId, input.userId));
      if (input?.status) conditions.push(eq(tasks.status, input.status));

      return ctx.db
        .select()
        .from(tasks)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(tasks.createdAt);
    }),

  create: publicProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        userId: z.string().uuid(),
        status: taskStatusSchema.optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [task] = await ctx.db.insert(tasks).values(input).returning();

      if (!task) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      return task;
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        title: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        status: taskStatusSchema.optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const [task] = await ctx.db
        .update(tasks)
        .set(data)
        .where(eq(tasks.id, id))
        .returning();

      if (!task)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: `Task ${id} not found`,
        });
      return task;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [task] = await ctx.db
        .delete(tasks)
        .where(eq(tasks.id, input.id))
        .returning();

      if (!task)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: `Task ${input.id} not found`,
        });
      return { success: true };
    }),
});
