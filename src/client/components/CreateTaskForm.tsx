import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/client/trpc";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function CreateTaskForm() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [userId, setUserId] = useState("");

  const { data: users } = trpc.users.list.useQuery();

  const createMutation = trpc.tasks.create.useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: getQueryKey(trpc.tasks.list),
      });
      setTitle("");
      setDescription("");
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !userId) return;

    createMutation.mutate({
      title: title.trim(),
      description: description.trim() || undefined,
      userId,
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
      <div style={{ marginBottom: 8 }}>
        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
          style={{ width: "100%", padding: "6px 8px", boxSizing: "border-box" }}
        >
          <option value="">Selecione um usuário</option>
          {users?.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name} ({user.email})
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: 8 }}>
        <input
          type="text"
          placeholder="Título da tarefa"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ width: "100%", padding: "6px 8px", boxSizing: "border-box" }}
        />
      </div>

      <div style={{ marginBottom: 8 }}>
        <textarea
          placeholder="Descrição (opcional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          style={{ width: "100%", padding: "6px 8px", boxSizing: "border-box" }}
        />
      </div>

      <button
        type="submit"
        disabled={createMutation.isPending || !userId}
        style={{ padding: "6px 16px", cursor: "pointer" }}
      >
        {createMutation.isPending ? "Criando..." : "Criar tarefa"}
      </button>

      {createMutation.error && (
        <p style={{ color: "red", marginTop: 8 }}>
          {createMutation.error.message}
        </p>
      )}
    </form>
  );
}
