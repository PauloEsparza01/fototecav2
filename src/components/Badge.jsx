export default function Badge({ children, color = "#1c146d" }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: color + "1a", color, fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 10, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}