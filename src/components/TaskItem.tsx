import React, { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import {
  TASK_STATUS_COLOR,
  TASK_STATUS_LABEL,
  type SerializedTask,
} from "@/types";
import { trpc } from "@/client/trpc";
import type { TaskStatus } from "@/db/schema";

interface TaskItemProps {
  task: SerializedTask;
  onDelete: (id: string) => void;
}

const NEXT_STATUS: Partial<Record<TaskStatus, TaskStatus>> = {
  todo: "in_progress",
  in_progress: "done",
};

const NEXT_STATUS_LABEL: Partial<Record<TaskStatus, string>> = {
  todo: "Iniciar",
  in_progress: "Concluir",
};

const TaskItem = React.memo(function TaskItem({
  task,
  onDelete,
}: TaskItemProps) {
  const queryClient = useQueryClient();

  const updateMutation = trpc.tasks.update.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getQueryKey(trpc.tasks.list),
      });
      queryClient.invalidateQueries({
        queryKey: getQueryKey(trpc.tasks.metrics),
      });
    },
  });

  const handleAdvanceStatus = useCallback(() => {
    const next = NEXT_STATUS[task.status];
    if (!next) return;
    updateMutation.mutate({ id: task.id, status: next });
  }, [task.id, task.status, updateMutation]);

  const nextLabel = NEXT_STATUS_LABEL[task.status];

  return (
    <li style={{ borderBottom: "1px solid #eee", padding: "10px 0" }}>
      <strong style={{ color: task.status === "done" ? "#94a3b8" : "#0f172a" }}>
        {task.title}
      </strong>
      {task.description && (
        <p style={{ margin: "4px 0", color: "#475569", fontSize: 14 }}>
          {task.description}
        </p>
      )}
      <div
        style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: 999,
            background: TASK_STATUS_COLOR[task.status] + "22",
            color: TASK_STATUS_COLOR[task.status],
            border: `1px solid ${TASK_STATUS_COLOR[task.status]}44`,
          }}
        >
          {TASK_STATUS_LABEL[task.status]}
        </span>

        {nextLabel && (
          <button
            onClick={handleAdvanceStatus}
            disabled={updateMutation.isPending}
            style={{
              fontSize: 11,
              padding: "2px 10px",
              borderRadius: 999,
              border: "1px solid #22c55e",
              background: "#f0fdf4",
              color: "#16a34a",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            {updateMutation.isPending ? "..." : nextLabel}
          </button>
        )}

        <button
          onClick={() => onDelete(task.id)}
          disabled={updateMutation.isPending}
          style={{
            fontSize: 11,
            color: "#ef4444",
            cursor: "pointer",
            background: "none",
            border: "none",
            padding: 0,
            marginLeft: "auto",
          }}
        >
          Deletar
        </button>
      </div>
    </li>
  );
});

export default TaskItem;
