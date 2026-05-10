import type { Task, TaskStatus, User } from "@/db/schema";

import type { RouterOutputs } from "@/server/router/index";

export type SerializedModel<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K];
};

export type SerializedTask = SerializedModel<Task>;
export type SerializedUser = SerializedModel<User>;

export type TaskListOutput = RouterOutputs["tasks"]["list"];
export type TaskMetricsOutput = RouterOutputs["tasks"]["metrics"];
export type UserListOutput = RouterOutputs["users"]["list"];

export type CreateTaskInput = Omit<Task, "id" | "createdAt" | "updatedAt">;

export type UpdateTaskInput = Pick<Task, "id"> &
  Partial<Omit<Task, "id" | "userId" | "createdAt" | "updatedAt">>;

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "A fazer",
  in_progress: "Em progresso",
  done: "Concluído",
};

export const TASK_STATUS_COLOR: Record<TaskStatus, string> = {
  todo: "#94a3b8",
  in_progress: "#f59e0b",
  done: "#22c55e",
};

export { type RouterOutputs } from "@/server/router/index";
