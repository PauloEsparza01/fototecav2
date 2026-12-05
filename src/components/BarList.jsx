export default function BarList({ title, items, unit = "" }) {
  const max = Math.max(...items.map(i => i.n), 1);
  return (
    <div style={{ background: "white", border: "1px solid #ebeeff", borderRadius: 12, padding: 18 }}>
      <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 18, color: "#1c146d", fontWeight: 600, marginBottom: 12 }}>{title}</div>
      {items.length === 0 ? <div style={{ fontSize: 12, color: "#7a7590" }}>Sin datos todavía</div> : items.map(it => (
        <div key={it.key ?? it.label} style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4a4560", marginBottom: 4, gap: 10 }}>
            <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{it.label}</span>
            <span style={{ fontWeight: 600, color: "#1c146d", flexShrink: 0 }}>{it.n}{unit}</span>
          </div>
          <div style={{ height: 8, background: "#ebeeff", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ width: `${it.n === 0 ? 0 : Math.max(3, (it.n / max) * 100)}%`, height: "100%", background: "linear-gradient(90deg,#1c146d,#679cbc)", borderRadius: 4, transition: "width .5s ease" }} />
          </div>
        </div>
      ))}
    </div>
  );
}