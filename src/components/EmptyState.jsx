import { SERIF } from "../data/constants";

export default function EmptyState({ title, text, action }) {
  return (
    <div style={{ textAlign: "center", padding: "40px 16px", border: "1.5px dashed #d9dcf2", borderRadius: 12, background: "#f7f8ff" }}>
      <div style={{ fontFamily: SERIF, fontSize: 20, color: "#1c146d", marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 13, color: "#7a7590", marginBottom: action ? 14 : 0 }}>{text}</div>
      {action}
    </div>
  );
}