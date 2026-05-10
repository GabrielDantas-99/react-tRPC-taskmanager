import { trpc } from "./client/trpc";

export default function App() {
  const { data: tasks, isLoading, error } = trpc.tasks.list.useQuery();

  if (isLoading) return <p>Carregando...</p>;
  if (error) return <p>Erro: {error.message}</p>;

  return (
    <div>
      <h1>Task Manager</h1>
      <p>{tasks?.length ?? 0} tarefa(s) no banco.</p>
    </div>
  );
}
