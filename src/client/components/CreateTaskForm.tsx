import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/client/trpc";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const PLACEHOLDER_USER_ID = "00000000-0000-0000-0000-000000000001";

export default function CreateTaskForm() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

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
    if (!title.trim()) return;

    createMutation.mutate({
      title: title.trim(),
      description: description.trim() || undefined,
      userId: PLACEHOLDER_USER_ID,
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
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
        disabled={createMutation.isPending}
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
