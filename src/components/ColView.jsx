import { useState } from "react";
import { storageUrl, fmtDate } from "../lib/utils";
import Icon from "./Icon";
import Spinner from "./Spinner";

export default function ColView({ col, fotos, videos, loading, onFotoClick, onBack, filters }) {
  const colFotosAll = fotos.filter(f => f.coleccion_id === col.id);
  const colFotos = colFotosAll.filter(f => (
    (!filters.years.length || filters.years.includes(String(f.anio)))
    && (!filters.places.length || filters.places.some(p => f.lugar?.includes(p)))
    && (!filters.authors.length || filters.authors.includes(f.autor))
    && (!filters.buildings.length || filters.buildings.includes(f.edificio))
    && (!filters.types.length || filters.types.includes(col.tipo))
    && (!filters.rights.length || filters.rights.includes(f.derechos || col.derechos))
  ));
  const colVideos = (videos || []).filter(v => v.coleccion_id === col.id);
  const cover = storageUrl(col.portada_url);
  const [posterFoto, setPosterFoto] = useState(null);

  return (
    <div className="fade-in">
      {posterFoto && (
        <div style={{ position: "fixed", inset: 0, zIndex: 800, background: "rgba(0,0,0,.92)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setPosterFoto(null)}>
          <div style={{ maxWidth: "90vw", maxHeight: "90vh", position: "relative" }} onClick={e => e.stopPropagation()}>
            <img src={storageUrl(posterFoto.url_web || posterFoto.url_original)} alt={posterFoto.titulo} style={{ maxWidth: "100%", maxHeight: "85vh", objectFit: "contain", borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,.7)" }} onContextMenu={e => e.preventDefault()} />
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(to top,rgba(0,0,0,.8),transparent)", padding: "20px", borderRadius: "0 0 8px 8px" }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: "white" }}>{posterFoto.titulo}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)", marginTop: 4 }}>{posterFoto.autor} · {posterFoto.anio} · {posterFoto.lugar}</div>
            </div>
            <button className="btn" onClick={() => setPosterFoto(null)} style={{ position: "absolute", top: -16, right: -16, background: "#c11720", color: "white", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="close" size={18} /></button>
          </div>
        </div>
      )}
      <div style={{ position: "relative", height: 300, borderRadius: 16, overflow: "hidden", marginBottom: 28 }}>
        {cover ? <img src={cover} alt={col.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", background: "linear-gradient(135deg,#1c146d,#679cbc)" }} />}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(28,20,109,.85),rgba(28,20,109,.4))" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "28px 32px" }}>
          <button className="btn" onClick={onBack} style={{ color: "white", background: "rgba(255,255,255,.15)", backdropFilter: "blur(8px)", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 7, marginBottom: 14, width: "fit-content", padding: "8px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,.25)" }}>
            <Icon name="chevL" size={14} color="white" /> Volver
          </button>
          {col.tipo && <span className="poster-badge" style={{ marginBottom: 10, width: "fit-content" }}>{col.tipo}</span>}
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(22px,4vw,36px)", color: "white", lineHeight: 1.1, marginBottom: 8 }}>{col.titulo}</h2>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {[["Lugar", col.lugar], ["Año", col.anio], ["Autor", col.autor], ["Edificio", col.edificio], ["Fotos", col.fotos_reales || colFotosAll.length]].map(([k, v]) => v && (
              <span key={k} style={{ fontSize: 12, color: "rgba(255,255,255,.75)" }}><span style={{ color: "#679cbc" }}>{k}:</span> {v}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: "white", borderRadius: 12, padding: "20px 24px", marginBottom: 24, border: "1px solid rgba(28,20,109,.08)", display: "flex", flexWrap: "wrap", gap: 18 }}>
        <div style={{ flex: "2 1 240px" }}>
          <h4 style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "#7a7590", marginBottom: 5 }}>Descripción</h4>
          <p style={{ fontSize: 14, color: "#1a1630", lineHeight: 1.6 }}>{col.descripcion || "Sin descripción."}</p>
          {col.creado_en && <div style={{ fontSize: 11, color: "#7a7590", marginTop: 8 }}>📅 Creada: {fmtDate(col.creado_en)}</div>}
        </div>
        {col.derechos && (
          <div style={{ flex: "1 1 150px" }}>
            <h4 style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "#7a7590", marginBottom: 7 }}>Derechos</h4>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}><Icon name="shield" size={15} color="#916c3f" /><span style={{ fontSize: 13, color: "#1a1630" }}>{col.derechos}</span></div>
          </div>
        )}
      </div>
      {colVideos.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, color: "#1c146d", marginBottom: 14 }}>🎬 Videos</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
            {colVideos.map(v => (
              <div key={v.id} style={{ borderRadius: 10, overflow: "hidden", background: "black" }}>
                <video controls style={{ width: "100%", display: "block" }} preload="metadata">
                  <source src={storageUrl(v.url_video) || v.url_video} />
                </video>
                {v.titulo && <div style={{ padding: "8px 12px", background: "white", fontSize: 13, color: "#1c146d", fontWeight: 600 }}>{v.titulo}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
      {loading ? <Spinner /> : colFotos.length === 0 ? (
        <div style={{ textAlign: "center", padding: "50px 20px", color: "#7a7590" }}><Icon name="photo" size={40} color="#ebeeff" /><div style={{ marginTop: 12, fontSize: 16, fontFamily: "'Cormorant Garamond',serif", color: "#1c146d" }}>{colFotosAll.length === 0 ? "Sin fotografías aún" : "Ninguna foto coincide con los filtros activos"}</div></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 14 }}>
          {colFotos.map(foto => {
            const s = storageUrl(foto.url_web || foto.url_original);
            return (
              <div key={foto.id} className="card-hover img-zoom" style={{ background: "white", borderRadius: 10, overflow: "hidden", border: "1px solid rgba(28,20,109,.06)" }}>
                <div style={{ position: "relative", paddingTop: "70%", cursor: "pointer" }} onClick={() => onFotoClick(foto)}>
                  {s ? <img src={s} alt={foto.titulo} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} onContextMenu={e => e.preventDefault()} />
                    : <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#ebeeff,#679cbc)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="photo" size={28} color="#1c146d" /></div>}
                  {!foto.descargable && <div style={{ position: "absolute", top: 7, right: 7, background: "rgba(193,23,32,.85)", borderRadius: 4, padding: "2px 6px", fontSize: 10, color: "white", fontWeight: 600 }}>🔒</div>}
                  <button className="btn" onClick={e => { e.stopPropagation(); setPosterFoto(foto); }}
                    style={{ position: "absolute", bottom: 7, right: 7, background: "rgba(28,20,109,.7)", color: "white", padding: "4px 8px", borderRadius: 6, fontSize: 10, display: "flex", alignItems: "center", gap: 3, backdropFilter: "blur(4px)" }}>
                    <Icon name="expand" size={11} /> Póster
                  </button>
                </div>
                <div style={{ padding: "11px 13px 13px" }}>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 15, fontWeight: 600, color: "#1c146d", marginBottom: 2 }}>{foto.titulo}</div>
                  <div style={{ fontSize: 11, color: "#7a7590" }}>{foto.autor} · {foto.anio}</div>
                  {foto.keywords && <div style={{ fontSize: 10, color: "#679cbc", marginTop: 3, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>🔑 {foto.keywords}</div>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}