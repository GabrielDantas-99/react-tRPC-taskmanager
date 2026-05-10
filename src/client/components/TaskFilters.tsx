import type { TaskStatus } from "@/db/schema";
import { trpc } from "@/client/trpc";
import { useTaskFilters } from "../hooks/useTaskFilters";

type TaskFiltersProps = ReturnType<typeof useTaskFilters>;

const STATUS_OPTIONS: { value: TaskStatus | ""; label: string }[] = [
  { value: "", label: "Todos os status" },
  { value: "todo", label: "A fazer" },
  { value: "in_progress", label: "Em progresso" },
  { value: "done", label: "Concluído" },
];

export default function TaskFilters({
  filters,
  setStatus,
  setUser,
  reset,
}: Readonly<TaskFiltersProps>) {
  const { data: users } = trpc.users.list.useQuery();

  const hasActiveFilter =
    filters.status !== undefined || filters.userId !== undefined;

  return (
    <div
      style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}
    >
      <select
        value={filters.status ?? ""}
        onChange={(e) => {
          const val = e.target.value as TaskStatus | "";
          setStatus(val === "" ? undefined : val);
        }}
        style={{ padding: "4px 8px" }}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={filters.userId ?? ""}
        onChange={(e) => {
          const val = e.target.value;
          setUser(val === "" ? undefined : val);
        }}
        style={{ padding: "4px 8px" }}
      >
        <option value="">Todos os usuários</option>
        {users?.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>

      {hasActiveFilter && (
        <button
          onClick={reset}
          style={{ padding: "4px 12px", cursor: "pointer" }}
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
