import { appRouter } from "@/server/router";
import { createContext } from "@/server/context";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import express from "express";

const app = express();

app.use(express.json());

app.use(
  "/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext,
  }),
);

app.listen(3001, () => {
  console.log("Server is running on http://localhost:3001");
});
