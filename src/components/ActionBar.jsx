export default function ActionBar({ note, children }) {
  return (
    <div style={{ position: "sticky", bottom: -22, margin: "8px -22px -22px", padding: "12px 22px", background: "rgba(255,255,255,.96)", backdropFilter: "blur(4px)", borderTop: "1px solid #ebeeff", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", zIndex: 5 }}>
      {children}
      {note && <span style={{ fontSize: 12, color: "#7a7590" }}>{note}</span>}
    </div>
  );
}