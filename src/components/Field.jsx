export default function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 12, color: "#7a7590", letterSpacing: ".05em", textTransform: "uppercase", display: "block", marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  );
}