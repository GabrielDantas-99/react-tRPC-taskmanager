import "dotenv/config";

import { appRouter } from "./src/server/router/index";
import { createContext } from "./src/server/context";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import express from "express";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use(
  "/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext,
  }),
);

app.listen(3001, "127.0.0.1", () => {
  console.log("Server running on http://127.0.0.1:3001");
});
