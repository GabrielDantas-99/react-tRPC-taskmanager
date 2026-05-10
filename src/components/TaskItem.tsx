import React from "react";
import type { Task } from "@/db/schema";

type SerializedDates<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K];
};

type SerializedTask = SerializedDates<Task>;

interface TaskItemProps {
  task: SerializedTask;
  onDelete: (id: string) => void;
}

const statusLabel: Record<Task["status"], string> = {
  todo: "A fazer",
  in_progress: "Em progresso",
  done: "Concluído",
};

const TaskItem = React.memo(function TaskItem({
  task,
  onDelete,
}: TaskItemProps) {
  return (
    <li style={{ borderBottom: "1px solid #eee", padding: "8px 0" }}>
      <strong>{task.title}</strong>
      {task.description && (
        <p style={{ margin: "4px 0" }}>{task.description}</p>
      )}
      <span style={{ fontSize: 12, color: "#666" }}>
        {statusLabel[task.status]}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        style={{
          marginLeft: 12,
          fontSize: 12,
          color: "red",
          cursor: "pointer",
        }}
      >
        Deletar
      </button>
    </li>
  );
});

export default TaskItem;
