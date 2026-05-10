import { CreateExpressContextOptions } from "@trpc/server/adapters/express";

export function createContext(_opts: CreateExpressContextOptions) {
  return {};
}

export type Context = Awaited<ReturnType<typeof createContext>>;
