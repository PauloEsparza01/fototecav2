import { storageUrl, fmtDate } from "../lib/utils";
import Icon from "./Icon";

export default function ColCard({ col, onClick }) {
  const cover = storageUrl(col.portada_url);
  return (
    <div className="card-hover img-zoom" onClick={() => onClick(col)} style={{ background: "white", borderRadius: 12, overflow: "hidden", cursor: "pointer", border: "1px solid rgba(28,20,109,.08)" }}>
      <div style={{ position: "relative", paddingTop: "62%", overflow: "hidden" }}>
        {cover ? <img src={cover} alt={col.titulo} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} onContextMenu={e => e.preventDefault()} />
          : <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#1c146d,#679cbc)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="photo" size={40} color="rgba(255,255,255,.3)" /></div>}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(10,8,35,.7) 0%,transparent 55%)" }} />
        {col.tipo && <span className="poster-badge" style={{ position: "absolute", top: 12, left: 12 }}>{col.tipo}</span>}
        <span style={{ position: "absolute", bottom: 12, right: 12, background: "rgba(255,255,255,.15)", backdropFilter: "blur(8px)", color: "white", fontSize: 11, padding: "4px 10px", borderRadius: 20, fontWeight: 500 }}>
          <Icon name="photo" size={11} color="white" /> {col.fotos_reales || col.total_fotos || 0} fotos
        </span>
      </div>
      <div style={{ padding: "16px 18px 18px" }}>
        <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 19, fontWeight: 600, color: "#1c146d", marginBottom: 4, lineHeight: 1.25 }}>{col.titulo}</h3>
        <div style={{ display: "flex", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
          {col.lugar && <span style={{ fontSize: 12, color: "#7a7590" }}>{col.lugar}</span>}
          {col.anio && <><span style={{ fontSize: 12, color: "#7a7590" }}>·</span><span style={{ fontSize: 12, color: "#7a7590" }}>{col.anio}</span></>}
          {col.autor && <><span style={{ fontSize: 12, color: "#7a7590" }}>·</span><span style={{ fontSize: 12, color: "#916c3f" }}>{col.autor}</span></>}
        </div>
        <p style={{ fontSize: 13, color: "#7a7590", lineHeight: 1.55, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{col.descripcion}</p>
        <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", fontSize: 11, color: "#7a7590" }}>
          {col.edificio && <span>🏛 {col.edificio}</span>}
          {col.creado_en && <span>📅 {fmtDate(col.creado_en)}</span>}
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" }}>
          {col.tipo && <span className="tag" style={{ background: "#ebeeff", color: "#1c146d" }}>{col.tipo}</span>}
          {col.derechos && <span className="tag" style={{ background: "rgba(145,108,63,.1)", color: "#916c3f" }}>{col.derechos}</span>}
        </div>
      </div>
    </div>
  );
}