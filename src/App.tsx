import CreateTaskForm from "./client/components/CreateTaskForm";
import MetricsPanel from "./client/components/MetricsPanel";
import TaskList from "./client/components/TaskList";

export default function App() {
  return (
    <div
      style={{
        maxWidth: 680,
        margin: "40px auto",
        padding: "0 16px",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ marginBottom: 32 }}>Task Manager</h1>

      <MetricsPanel />

      <hr style={{ margin: "24px 0", borderColor: "#e2e8f0" }} />

      <h2 style={{ marginBottom: 16 }}>Nova Tarefa</h2>
      <CreateTaskForm />

      <hr style={{ margin: "24px 0", borderColor: "#e2e8f0" }} />

      <h2 style={{ marginBottom: 16 }}>Tarefas</h2>
      <TaskList />
    </div>
  );
}
