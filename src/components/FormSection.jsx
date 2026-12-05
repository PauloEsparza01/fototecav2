import { SERIF } from "../data/constants";

export default function FormSection({ title, hint, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: 4, marginBottom: 12, paddingBottom: 6, borderBottom: "1px solid #ebeeff" }}>
        <span style={{ fontFamily: SERIF, fontSize: 18, color: "#1c146d", fontWeight: 600, marginRight: 10 }}>{title}</span>
        {hint && <span style={{ fontSize: 12, color: "#7a7590" }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}