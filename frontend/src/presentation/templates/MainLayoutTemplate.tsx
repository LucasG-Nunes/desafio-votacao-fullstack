import { Outlet } from "react-router-dom";

export function MainLayoutTemplate() {
  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <header
        style={{
          marginBottom: "40px",
          borderBottom: "1px solid #eee",
          paddingBottom: "20px",
        }}
      >
        <h1>Sistema de Votação Cooperativa</h1>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
