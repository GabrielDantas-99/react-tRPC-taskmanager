import { and, count, eq, sql } from "drizzle-orm";
import { publicProcedure, router } from "../trpc";
import { taskStatusEnum, tasks, users } from "@/db/schema";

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

  metrics: publicProcedure.query(async ({ ctx }) => {
    const byStatus = await ctx.db.execute(sql`
      SELECT
        status,
        COUNT(*)::int                                            AS count,
        ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1)     AS percentage
      FROM tasks
      GROUP BY status
      ORDER BY status
    `);

    const byUser = await ctx.db
      .select({
        userId: users.id,
        userName: users.name,
        total: count(tasks.id),
      })
      .from(users)
      .leftJoin(tasks, eq(tasks.userId, users.id))
      .groupBy(users.id, users.name)
      .orderBy(users.name);

    const totalsResult = await ctx.db.execute(sql`
      SELECT
        COUNT(*)::int                                                    AS total,
        COUNT(*) FILTER (WHERE status = 'done')::int                    AS done,
        ROUND(
          COUNT(*) FILTER (WHERE status = 'done') * 100.0
          / NULLIF(COUNT(*), 0),
        1)                                                               AS completion_rate
      FROM tasks
    `);
    const totals = totalsResult.rows[0];

    return {
      byStatus: byStatus.rows as Array<{
        status: string;
        count: number;
        percentage: number;
      }>,
      byUser,
      totals: totals as {
        total: number;
        done: number;
        completion_rate: number;
      },
    };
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
