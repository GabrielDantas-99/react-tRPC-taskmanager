import TaskItem from "./TaskItem";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/client/trpc";
import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

export default function TaskList() {
  const queryClient = useQueryClient();

  const { data: tasks, isLoading, error } = trpc.tasks.list.useQuery();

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

  if (isLoading) return <p>Carregando tarefas...</p>;
  if (error) return <p>Erro ao carregar tarefas: {error.message}</p>;
  if (!tasks?.length) return <p>Nenhuma tarefa encontrada.</p>;

  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onDelete={handleDelete} />
      ))}
    </ul>
  );
}
