import { useCallback, useMemo } from "react";

import TaskFilters from "./TaskFilters";
import TaskItem from "./TaskItem";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/client/trpc";
import { useQueryClient } from "@tanstack/react-query";
import { useTaskFilters } from "../hooks/useTaskFilters";

export default function TaskList() {
  const queryClient = useQueryClient();
  const { filters, setStatus, setUser, reset } = useTaskFilters();

  const {
    data: tasks,
    isLoading,
    error,
  } = trpc.tasks.list.useQuery({
    status: filters.status,
    userId: filters.userId,
  });

  const deleteMutation = trpc.tasks.delete.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getQueryKey(trpc.tasks.list),
      });
    },
  });

  const handleDelete = useCallback(
    (id: string) => {
      deleteMutation.mutate({ id });
    },
    [deleteMutation],
  );

  const sortedTasks = useMemo(() => tasks ?? [], [tasks]);

  return (
    <div>
      <TaskFilters
        filters={filters}
        setStatus={setStatus}
        setUser={setUser}
        reset={reset}
      />

      {isLoading && <p>Carregando tarefas...</p>}
      {error && <p>Erro ao carregar tarefas: {error.message}</p>}
      {!isLoading && !error && sortedTasks.length === 0 && (
        <p>Nenhuma tarefa encontrada.</p>
      )}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {sortedTasks.map((task) => (
          <TaskItem key={task.id} task={task} onDelete={handleDelete} />
        ))}
      </ul>
    </div>
  );
}
