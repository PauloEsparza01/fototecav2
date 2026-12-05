import { INP } from "../data/constants";
import { parseKw } from "../lib/utils";
import Icon from "./Icon";

export default function KwEditor({ value, onChange, sugerencias = [], placeholder }) {
  const list = parseKw(value);
  const lower = list.map(k => k.toLowerCase());
  const libres = sugerencias.filter(s => !lower.includes(s.toLowerCase())).slice(0, 8);
  const quitar = i => onChange(list.filter((_, j) => j !== i).join(", "));
  const agregar = k => onChange([...list, k].join(", "));
  return (
    <div>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={INP} />
      {list.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {list.map((k, i) => (
            <span key={k + i} style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#ebeeff", color: "#1c146d", fontSize: 12, padding: "3px 6px 3px 10px", borderRadius: 14 }}>
              {k}
              <button type="button" className="btn" onClick={() => quitar(i)} aria-label={`Quitar ${k}`} style={{ background: "transparent", padding: 2, display: "flex", borderRadius: "50%" }}>
                <Icon name="close" size={11} color="#7a7590" />
              </button>
            </span>
          ))}
        </div>
      )}
      {libres.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 8 }}>
          <span style={{ fontSize: 11, color: "#7a7590" }}>Usadas con frecuencia:</span>
          {libres.map(s => (
            <button key={s} type="button" className="btn" onClick={() => agregar(s)} style={{ background: "white", border: "1px dashed #679cbc", color: "#679cbc", fontSize: 11, padding: "2px 9px", borderRadius: 14, display: "inline-flex", alignItems: "center", gap: 3 }}>
              <Icon name="plus" size={10} color="#679cbc" />{s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}