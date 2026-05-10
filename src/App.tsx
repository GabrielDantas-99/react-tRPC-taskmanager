import CreateTaskForm from "./client/components/CreateTaskForm";
import TaskList from "./client/components/TaskList";

export default function App() {
  return (
    <div
      style={{
        maxWidth: 600,
        margin: "40px auto",
        padding: "0 16px",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ marginBottom: 24 }}>Task Manager</h1>
      <CreateTaskForm />
      <hr style={{ margin: "24px 0" }} />
      <TaskList />
    </div>
  );
}
