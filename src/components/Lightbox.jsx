import { useCallback, useEffect, useRef, useState } from "react";

import { supabase } from "../lib/supabase";
import { MARCOS_DESCARGA } from "../data/constants";
import { storageUrl, fmtDate } from "../lib/utils";
import Icon from "./Icon";
import Spinner from "./Spinner";

export default function Lightbox({ foto, fotos, onClose, onNav }) {
  const [zoom, setZoom] = useState(1);
  const [meta, setMeta] = useState(true);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(false);
  const [ds, setDs] = useState({ x: 0, y: 0 });
  const [descargando, setDescargando] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchStartY, setTouchStartY] = useState(null);
  const [descargaAbierta, setDescargaAbierta] = useState(false);
  const [marcoSeleccionado, setMarcoSeleccionado] = useState(MARCOS_DESCARGA[0]);
  const [previewMarco, setPreviewMarco] = useState(null);
  const [notice, setNotice] = useState(null);

  const menuRef = useRef(null);
  const viewerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const onNavRef = useRef(onNav);

  useEffect(() => { onCloseRef.current = onClose; });
  useEffect(() => { onNavRef.current = onNav; });

  const notify = useCallback((msg, type = "err") => {
    setNotice({ msg, type });
    setTimeout(() => setNotice(null), 4200);
  }, []);

  const colFotos = fotos.filter(f => f.coleccion_id === foto.coleccion_id);
  const idx = colFotos.findIndex(f => f.id === foto.id);
  const src = storageUrl(foto.url_web || foto.url_original);

  const handleTouchStart = (e) => {
    if (e.touches.length === 1) { setTouchStartX(e.touches[0].clientX); setTouchStartY(e.touches[0].clientY); }
  };
  const handleTouchEnd = (e) => {
    if (touchStartX === null || zoom > 1) { setTouchStartX(null); setTouchStartY(null); return; }
    const dx = touchStartX - e.changedTouches[0].clientX;
    const dy = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { onNavRef.current(dx > 0 ? 1 : -1); setZoom(1); setPos({ x: 0, y: 0 }); }
    setTouchStartX(null); setTouchStartY(null);
  };

  const prepararPreviewMarco = useCallback(async (marco) => {
    if (!src || !marco?.src) { setPreviewMarco(null); return; }
    try {
      setPreviewMarco(null);
      const fotoImg = new Image();
      const marcoImg = new Image();
      fotoImg.onload = () => {
        marcoImg.onload = () => setPreviewMarco({ fotoUrl: src, marcoUrl: marco.src, fotoWidth: fotoImg.naturalWidth, fotoHeight: fotoImg.naturalHeight, marcoWidth: marcoImg.naturalWidth, marcoHeight: marcoImg.naturalHeight });
        marcoImg.onerror = () => { setPreviewMarco(null); notify("No se pudo cargar el marco seleccionado."); };
        marcoImg.src = marco.src;
      };
      fotoImg.onerror = () => { setPreviewMarco(null); notify("No se pudo cargar esta fotografía para la vista previa."); };
      fotoImg.src = src;
    } catch (e) { console.error(e); setPreviewMarco(null); notify("Error al preparar la vista previa."); }
  }, [src, notify]);

  const registrarDescarga = useCallback(async () => {
    try {
      const { error } = await supabase.from("descargas").insert({ foto_id: foto.id, coleccion_id: foto.coleccion_id ?? null, marco: marcoSeleccionado?.id ?? null });
      if (error) console.error("No se pudo registrar la descarga:", error);
    } catch (e) { console.error("No se pudo registrar la descarga:", e); }
    window.dispatchEvent(new Event("descarga-realizada"));
  }, [foto.id, foto.coleccion_id, marcoSeleccionado]);

  const cargarImagen = (url) => new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("No se pudo cargar la imagen."));
    im.src = url;
  });

  const descargarConMarca = useCallback(async () => {
    if (!src || !marcoSeleccionado || descargando) return;
    setDescargando(true);
    const MAX_LADO = 1600;
    const urlsTemporales = [];
    try {
      const srcHttps = src.replace(/^http:\/\//i, "https://");
      const marcoHttps = marcoSeleccionado.src.replace(/^http:\/\//i, "https://");
      const [fotoRes, marcoRes] = await Promise.all([fetch(srcHttps), fetch(marcoHttps)]);
      if (!fotoRes.ok) throw new Error("No se pudo descargar la fotografía. Revisa que el Storage tenga CORS habilitado.");
      if (!marcoRes.ok) throw new Error("No se pudo cargar el marco seleccionado.");
      const [fotoBlob, marcoBlob] = await Promise.all([fotoRes.blob(), marcoRes.blob()]);
      const fotoUrl = URL.createObjectURL(fotoBlob);
      const marcoUrl = URL.createObjectURL(marcoBlob);
      urlsTemporales.push(fotoUrl, marcoUrl);
      const [img, marco] = await Promise.all([cargarImagen(fotoUrl), cargarImagen(marcoUrl)]);
      const escala = Math.min(1, MAX_LADO / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No se pudo crear el canvas.");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.drawImage(marco, 0, 0, canvas.width, canvas.height);
      const blobFinal = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
      if (!blobFinal) throw new Error("No se pudo generar la imagen final.");
      const urlFinal = URL.createObjectURL(blobFinal);
      urlsTemporales.push(urlFinal);
      const a = document.createElement("a");
      a.href = urlFinal;
      a.download = (foto.titulo || "imagen") + "_" + marcoSeleccionado.id + "_ITZ.jpg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      registrarDescarga();
      setDescargaAbierta(false);
    } catch (e) { console.error(e); notify("Error al preparar la descarga: " + e.message); }
    finally { setTimeout(() => urlsTemporales.forEach(u => URL.revokeObjectURL(u)), 1000); setDescargando(false); }
  }, [src, marcoSeleccionado, descargando, foto.titulo, registrarDescarga, notify]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") { if (descargaAbierta) setDescargaAbierta(false); else onCloseRef.current(); }
      if (e.key === "ArrowRight") { onNavRef.current(1); setZoom(1); setPos({ x: 0, y: 0 }); }
      if (e.key === "ArrowLeft") { onNavRef.current(-1); setZoom(1); setPos({ x: 0, y: 0 }); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [descargaAbierta]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    const onWheel = (e) => { e.preventDefault(); setZoom(z => Math.min(4, Math.max(1, z - e.deltaY * 0.002))); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    if (!descargaAbierta) return;
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setDescargaAbierta(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [descargaAbierta]);

  useEffect(() => { setPreviewMarco(null); setDescargaAbierta(false); }, [foto.id]);

  useEffect(() => {
    if (descargaAbierta && !previewMarco) prepararPreviewMarco(marcoSeleccionado);
  }, [descargaAbierta, marcoSeleccionado, previewMarco, prepararPreviewMarco]);

  return (
    <div role="dialog" aria-modal="true" aria-label={`Fotografía: ${foto.titulo || ""}`}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(10,8,35,.97)", display: "flex", flexDirection: "column" }}
      onContextMenu={e => e.preventDefault()}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 20px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
          <span style={{ color: "#679cbc", fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase" }}>{idx + 1}/{colFotos.length}</span>
          <span style={{ color: "white", fontFamily: "'Cormorant Garamond',serif", fontSize: 17, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{foto.titulo}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0 }}>
          {[["zoomIn", () => setZoom(z => Math.min(4, z + .5))], ["zoomOut", () => setZoom(z => Math.max(1, z - .5))], ["info", () => setMeta(v => !v)]].map(([n, fn]) => (
            <button key={n} className="btn" onClick={fn} aria-label={n} style={{ background: n === "info" && meta ? "rgba(103,156,188,.3)" : "rgba(255,255,255,.08)", color: "white", padding: "7px", borderRadius: 8 }}><Icon name={n} size={15} /></button>
          ))}
          {foto.descargable && (
            <div style={{ position: "relative" }} ref={menuRef}>
              <button className="btn" onClick={() => setDescargaAbierta(v => !v)} disabled={descargando}
                style={{ background: "rgba(145,108,63,.4)", color: "white", padding: "7px 12px", borderRadius: 8, fontSize: 12, display: "flex", alignItems: "center", gap: 7, fontWeight: 500, opacity: descargando ? .6 : 1 }}>
                {descargando ? <Spinner small /> : <Icon name="dl" size={14} />}
                {descargando ? "Generando…" : "Descargar"}
                {!descargando && <span style={{ fontSize: 9, opacity: .7, marginLeft: 2 }}>▾</span>}
              </button>
              {descargaAbierta && (
                <div onClick={e => e.stopPropagation()} className="download-menu" style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 360, maxWidth: "calc(100vw - 30px)", background: "white", borderRadius: 14, padding: 15, boxShadow: "0 18px 60px rgba(0,0,0,.35)", border: "1px solid rgba(28,20,109,.12)", zIndex: 10000, boxSizing: "border-box" }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond',serif", color: "#1c146d", fontSize: 18, fontWeight: 600 }}>Elige un marco</div>
                    <div style={{ fontSize: 11, color: "#7a7590", marginTop: 3 }}>Selecciona el diseño que llevará la fotografía descargada.</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 14 }}>
                    {MARCOS_DESCARGA.map(marco => (
                      <button key={marco.id} className="btn" onClick={() => { setMarcoSeleccionado(marco); prepararPreviewMarco(marco); }}
                        style={{ background: marcoSeleccionado.id === marco.id ? "#ebeeff" : "#f7f7fa", border: marcoSeleccionado.id === marco.id ? "2px solid #1c146d" : "1px solid rgba(28,20,109,.08)", borderRadius: 9, padding: 7, cursor: "pointer", textAlign: "left" }}>
                        <div style={{ width: "100%", aspectRatio: "16 / 10", background: "#e8e8ee", borderRadius: 6, overflow: "hidden", marginBottom: 6, position: "relative" }}>
                          <img src={marco.src} alt={marco.nombre} style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }} />
                        </div>
                        <div style={{ fontSize: 10, color: marcoSeleccionado.id === marco.id ? "#1c146d" : "#7a7590", textAlign: "center", fontWeight: marcoSeleccionado.id === marco.id ? 600 : 400 }}>{marco.nombre}</div>
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: 10, color: "#7a7590", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 7, fontWeight: 600 }}>Vista previa</div>
                  <div style={{ width: "100%", aspectRatio: previewMarco ? `${previewMarco.fotoWidth} / ${previewMarco.fotoHeight}` : "16 / 10", background: "#151515", borderRadius: 9, overflow: "hidden", position: "relative", marginBottom: 12 }}>
                    {previewMarco ? (
                      <>
                        <img src={previewMarco.fotoUrl} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "fill", display: "block" }} />
                        <img src={previewMarco.marcoUrl} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "fill", display: "block", pointerEvents: "none" }} />
                      </>
                    ) : (
                      <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,.45)", fontSize: 11 }}>Selecciona un marco para ver la vista previa</div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn" onClick={() => { setDescargaAbierta(false); setPreviewMarco(null); }} style={{ flex: 1, background: "#f3f3f7", color: "#7a7590", padding: "9px 12px", borderRadius: 8, fontSize: 11 }}>Cancelar</button>
                    <button className="btn" onClick={descargarConMarca} disabled={descargando || !previewMarco} style={{ flex: 1.4, background: "linear-gradient(135deg,#1c146d,#2e2580)", color: "white", padding: "9px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600, opacity: descargando || !previewMarco ? .55 : 1 }}>
                      {descargando ? (<><Spinner small />Generando…</>) : (<><Icon name="dl" size={13} color="white" />Descargar con este marco</>)}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          <button className="btn" onClick={onClose} aria-label="Cerrar" style={{ background: "rgba(193,23,32,.3)", color: "white", padding: "7px", borderRadius: 8 }}><Icon name="close" size={18} /></button>
        </div>
      </div>
      <div ref={viewerRef} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}
        onMouseDown={e => { if (zoom > 1) { setDrag(true); setDs({ x: e.clientX - pos.x, y: e.clientY - pos.y }); } }}
        onMouseMove={e => { if (drag) setPos({ x: e.clientX - ds.x, y: e.clientY - ds.y }); }}
        onMouseUp={() => setDrag(false)}
        onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <button className="btn" onClick={() => { onNav(-1); setZoom(1); setPos({ x: 0, y: 0 }); }} aria-label="Anterior" style={{ position: "absolute", left: 14, zIndex: 10, background: "rgba(255,255,255,.1)", color: "white", padding: "11px", borderRadius: "50%", display: "flex" }}><Icon name="chevL" size={22} /></button>
        {src
          ? <img src={src} alt={foto.titulo} draggable={false} style={{ maxWidth: "90%", maxHeight: "80vh", objectFit: "contain", transform: `scale(${zoom}) translate(${pos.x / zoom}px,${pos.y / zoom}px)`, transition: drag ? "none" : ".2s", cursor: zoom > 1 ? "grab" : "zoom-in", userSelect: "none" }} onContextMenu={e => e.preventDefault()} />
          : <div style={{ color: "rgba(255,255,255,.3)", textAlign: "center" }}><Icon name="photo" size={64} color="rgba(255,255,255,.1)" /><div style={{ marginTop: 12, fontSize: 13 }}>Sin imagen</div></div>}
        <button className="btn" onClick={() => { onNav(1); setZoom(1); setPos({ x: 0, y: 0 }); }} aria-label="Siguiente" style={{ position: "absolute", right: 14, zIndex: 10, background: "rgba(255,255,255,.1)", color: "white", padding: "11px", borderRadius: "50%", display: "flex" }}><Icon name="chevR" size={22} /></button>
      </div>
      {meta && (
        <div style={{ background: "rgba(28,20,109,.55)", backdropFilter: "blur(20px)", padding: "14px 22px", borderTop: "1px solid rgba(255,255,255,.08)", display: "flex", gap: 22, flexWrap: "wrap" }}>
          {[["Título", foto.titulo], ["Autor", foto.autor], ["Año", foto.anio], ["Lugar", foto.lugar], ["Fecha origen", fmtDate(foto.fecha_origen)], ["Edificio", foto.edificio], ["Archivo", foto.tipo_archivo], ["Derechos", foto.derechos]].map(([k, v]) => (
            <div key={k}><div style={{ fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: "#679cbc", marginBottom: 2 }}>{k}</div><div style={{ fontSize: 12, color: "white" }}>{v || "—"}</div></div>
          ))}
          {foto.descripcion && <div style={{ flex: "1 1 200px" }}><div style={{ fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: "#679cbc", marginBottom: 2 }}>Descripción</div><div style={{ fontSize: 12, color: "rgba(255,255,255,.85)" }}>{foto.descripcion}</div></div>}
          {foto.keywords && <div style={{ flex: "1 1 200px" }}><div style={{ fontSize: 9, letterSpacing: ".1em", textTransform: "uppercase", color: "#679cbc", marginBottom: 4 }}>Palabras clave</div><div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{String(foto.keywords).split(",").map(k => (<span key={k} style={{ background: "rgba(103,156,188,.25)", color: "#ebeeff", padding: "2px 8px", borderRadius: 10, fontSize: 11 }}>{k.trim()}</span>))}</div></div>}
        </div>
      )}
      {notice && (
        <div role="alert" style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: notice.type === "err" ? "#c11720" : "#1c146d", color: "white", padding: "12px 20px", borderRadius: 10, boxShadow: "0 8px 30px rgba(0,0,0,.4)", zIndex: 2000, fontSize: 13, maxWidth: "calc(100vw - 40px)", animation: "fadeIn .25s ease" }}>{notice.msg}</div>
      )}
    </div>
  );
}