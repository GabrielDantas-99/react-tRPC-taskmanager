import { TASK_STATUS_COLOR, TASK_STATUS_LABEL } from "@/types";

import { trpc } from "@/client/trpc";
import { useMemo } from "react";

export default function MetricsPanel() {
  const { data, isLoading, error } = trpc.tasks.metrics.useQuery();

  const completionRate = useMemo(() => {
    if (!data?.totals?.completion_rate) return "0%";
    return `${data.totals.completion_rate}%`;
  }, [data?.totals?.completion_rate]);

  if (isLoading) return <p>Carregando métricas...</p>;
  if (error) return <p>Erro ao carregar métricas: {error.message}</p>;
  if (!data) return null;

  const { byStatus, byUser, totals } = data;

  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ marginBottom: 16 }}>Painel de Métricas</h2>

      <div
        style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}
      >
        <MetricCard label="Total de tarefas" value={totals?.total ?? 0} />
        <MetricCard label="Concluídas" value={totals?.done ?? 0} />
        <MetricCard label="Taxa de conclusão" value={completionRate} accent />
      </div>

      <div style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 8, fontSize: 14, color: "#64748b" }}>
          DISTRIBUIÇÃO POR STATUS
        </h3>
        {byStatus.length === 0 ? (
          <p style={{ color: "#94a3b8" }}>Sem dados</p>
        ) : (
          byStatus.map((row) => (
            <div key={row.status} style={{ marginBottom: 10 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 4,
                }}
              >
                <span style={{ fontSize: 13 }}>
                  {TASK_STATUS_LABEL[
                    row.status as keyof typeof TASK_STATUS_LABEL
                  ] ?? row.status}
                </span>
                <span style={{ fontSize: 13, color: "#64748b" }}>
                  {row.count} ({row.percentage}%)
                </span>
              </div>
              <div
                style={{ background: "#f1f5f9", borderRadius: 4, height: 8 }}
              >
                <div
                  style={{
                    width: `${row.percentage}%`,
                    background:
                      TASK_STATUS_COLOR[
                        row.status as keyof typeof TASK_STATUS_COLOR
                      ] ?? "#94a3b8",
                    borderRadius: 4,
                    height: "100%",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div>
        <h3 style={{ marginBottom: 8, fontSize: 14, color: "#64748b" }}>
          TAREFAS POR USUÁRIO
        </h3>
        {byUser.length === 0 ? (
          <p style={{ color: "#94a3b8" }}>Sem dados</p>
        ) : (
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
          >
            <thead>
              <tr
                style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left" }}
              >
                <th style={{ padding: "4px 8px" }}>Usuário</th>
                <th style={{ padding: "4px 8px", textAlign: "right" }}>
                  Tarefas
                </th>
              </tr>
            </thead>
            <tbody>
              {byUser.map((row) => (
                <tr
                  key={row.userId}
                  style={{ borderBottom: "1px solid #f1f5f9" }}
                >
                  <td style={{ padding: "6px 8px" }}>{row.userName}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  accent = false,
}: Readonly<{
  label: string;
  value: string | number;
  accent?: boolean;
}>) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 120,
        padding: "12px 16px",
        border: `1px solid ${accent ? "#22c55e" : "#e2e8f0"}`,
        borderRadius: 8,
        background: accent ? "#f0fdf4" : "#f8fafc",
      }}
    >
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
        {label}
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          color: accent ? "#16a34a" : "#0f172a",
        }}
      >
        {value}
      </div>
    </div>
  );
}
