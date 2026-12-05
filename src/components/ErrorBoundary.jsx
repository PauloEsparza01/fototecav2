import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        padding: 30, background: "#f7f8ff", fontFamily: "system-ui,sans-serif",
      }}>
        <div style={{
          maxWidth: 480, background: "white", borderRadius: 16, padding: 32,
          boxShadow: "0 20px 60px rgba(28,20,109,.15)", textAlign: "center",
          border: "1px solid #ebeeff",
        }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>⚠️</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond',serif", color: "#1c146d", fontSize: 24, marginBottom: 8 }}>
            Algo se rompió
          </h2>
          <p style={{ fontSize: 13, color: "#7a7590", marginBottom: 20, lineHeight: 1.6 }}>
            Ocurrió un error inesperado. Puedes recargar la página o intentar de nuevo.
          </p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              onClick={() => this.setState({ error: null })}
              style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#ebeeff", color: "#1c146d", cursor: "pointer", fontWeight: 600, fontSize: 13 }}
            >
              Intentar de nuevo
            </button>
            <button
              onClick={() => window.location.reload()}
              style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#1c146d", color: "white", cursor: "pointer", fontWeight: 600, fontSize: 13 }}
            >
              Recargar
            </button>
          </div>
          {process.env.NODE_ENV !== "production" && this.state.error && (
            <pre style={{ marginTop: 16, fontSize: 10, textAlign: "left", background: "#f7f8ff", padding: 10, borderRadius: 8, overflow: "auto", maxHeight: 200, color: "#c11720" }}>
              {String(this.state.error?.stack || this.state.error)}
            </pre>
          )}
        </div>
      </div>
    );
  }
}