import * as schema from "./schema";

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

const pool = new Pool({
  connectionString:
    "postgresql://postgres:postgres@localhost:5432/task_manager",
  max: 10,
});

export const db = drizzle(pool, { schema });

export type Database = typeof db;
