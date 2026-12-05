import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

const MAX_MB = 60;
const MAX_ARCHIVOS = 30;
const TIPOS_OK = /^(image\/|application\/(tiff|heic|heif))/i;

let uid = 0;
const nextId = () => `f${++uid}-${Date.now()}`;

function PreviewThumb({ file }) {
  const [url, setUrl] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u); setErr(false);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  if (err || !url) {
    return (
      <div style={{ width: 56, height: 56, borderRadius: 6, background: "#ebeeff", border: "1px solid #e0e4f5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name="photo" size={20} color="#7a7590" />
      </div>
    );
  }
  return (
    <img src={url} alt="" onError={() => setErr(true)}
      style={{ width: 56, height: 56, borderRadius: 6, objectFit: "cover", border: "1px solid #e0e4f5", display: "block", flexShrink: 0 }} />
  );
}

export default function ZonaCargaMultiple({
  archivos = [], onChange, label = "Arrastra imágenes aquí",
  accept = "image/*,.tif,.tiff,.heic,.heif", id = "fzm",
  maxMB = MAX_MB, maxArchivos = MAX_ARCHIVOS,
}) {
  const [over, setOver] = useState(false);
  const [errores, setErrores] = useState([]);
  const inputRef = useRef(null);

  const esLote = archivos.length >= 2; // ✅ modo lote = 2+ fotos

  const validar = (file) => {
    if (!file) return "Archivo vacío";
    if (file.size > maxMB * 1024 * 1024) return `"${file.name}" pesa ${(file.size / 1048576).toFixed(1)} MB (máx ${maxMB} MB)`;
    if (file.type && !TIPOS_OK.test(file.type)) return `"${file.name}" tiene formato no permitido`;
    return null;
  };

  const agregar = (files) => {
    const arr = Array.from(files || []);
    const errs = [];
    const existentes = new Set(archivos.map(a => `${a.file.name}|${a.file.size}`));
    const nuevos = [];

    for (const f of arr) {
      if (archivos.length + nuevos.length >= maxArchivos) {
        errs.push(`Máximo ${maxArchivos} archivos por lote`);
        break;
      }
      const key = `${f.name}|${f.size}`;
      if (existentes.has(key)) { errs.push(`"${f.name}" ya estaba en la lista`); continue; }
      const err = validar(f);
      if (err) { errs.push(err); continue; }
      const titulo = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
      nuevos.push({ id: nextId(), file: f, titulo, descripcion: "", keywords: "" });
      existentes.add(key);
    }

    setErrores(errs);
    if (nuevos.length) onChange([...archivos, ...nuevos]);
  };

  const quitar = (fid) => { onChange(archivos.filter(a => a.id !== fid)); setErrores([]); };
  const setCampo = (fid, campo, valor) => onChange(archivos.map(a => a.id === fid ? { ...a, [campo]: valor } : a));

  const totalMB = archivos.reduce((s, a) => s + a.file.size, 0) / 1048576;
  const sinTitulo = esLote ? archivos.filter(a => !a.titulo.trim()).length : 0;

  return (
    <div style={{ marginBottom: 18 }}>
      <label htmlFor={id} style={{ display: "block", cursor: "pointer" }}
        onDragOver={e => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={e => { e.preventDefault(); setOver(false); agregar(e.dataTransfer.files); }}>
        <div style={{
          minHeight: 120,
          border: "2px dashed " + (over ? "#1c146d" : "#679cbc"),
          borderRadius: 12,
          padding: "22px 16px",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          textAlign: "center",
          background: archivos.length ? "rgba(28,20,109,.06)" : "#ebeeff",
          transition: "all .2s",
          transform: over ? "scale(1.01)" : "none",
        }}>
          <Icon name="upload" size={26} color={over ? "#1c146d" : "#679cbc"} />
          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 15, color: "#1c146d", marginTop: 7, marginBottom: 2 }}>
            {archivos.length === 0
              ? label
              : `${archivos.length} ${archivos.length === 1 ? "imagen seleccionada" : "imágenes seleccionadas"}`}
          </div>
          <div style={{ fontSize: 11, color: "#7a7590" }}>
            {archivos.length === 0
              ? `Haz clic o arrastra varias · máx ${maxMB} MB c/u · ${maxArchivos} por lote`
              : esLote
                ? "Haz clic o arrastra más · edita título, descripción y palabras clave abajo"
                : "Haz clic o arrastra más para subir en lote · los datos se piden en el formulario"}
          </div>
        </div>
        <input
          id={id} ref={inputRef} type="file" accept={accept} multiple
          style={{ display: "none" }}
          onChange={e => { agregar(e.target.files); if (inputRef.current) inputRef.current.value = ""; }}
        />
      </label>

      {errores.length > 0 && (
        <div role="alert" style={{ marginTop: 8, padding: "8px 12px", background: "rgba(193,23,32,.08)", color: "#c11720", borderRadius: 8, fontSize: 12, border: "1px solid rgba(193,23,32,.2)" }}>
          <div style={{ fontWeight: 600, marginBottom: 3 }}>Algunos archivos no se agregaron:</div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{errores.map((e, i) => <li key={i}>{e}</li>)}</ul>
        </div>
      )}

      {archivos.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 11, color: "#7a7590", textTransform: "uppercase", letterSpacing: ".06em", fontWeight: 600 }}>
              {archivos.length} {archivos.length === 1 ? "archivo" : "archivos"} · {totalMB.toFixed(1)} MB
              {esLote && sinTitulo > 0 && <span style={{ color: "#c11720", marginLeft: 6 }}>· {sinTitulo} sin título</span>}
            </span>
            <button type="button" className="btn" onClick={() => { onChange([]); setErrores([]); }}
              style={{ background: "transparent", color: "#c11720", fontSize: 11, padding: "2px 6px" }}>
              Quitar todas
            </button>
          </div>

          {archivos.map(a => (
            <div key={a.id} style={{
              display: "flex", gap: 10, alignItems: "flex-start",
              padding: 10, border: "1px solid " + (esLote && !a.titulo.trim() ? "rgba(193,23,32,.35)" : "#ebeeff"),
              borderRadius: 8, background: "white", marginBottom: 8,
            }}>
              <PreviewThumb file={a.file} />
              <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontSize: 11, color: "#7a7590", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {a.file.name} · {(a.file.size / 1048576).toFixed(2)} MB
                </div>

                {esLote && (
                  <>
                    <input
                      value={a.titulo}
                      onChange={e => setCampo(a.id, "titulo", e.target.value)}
                      placeholder="Título de esta fotografía *"
                      aria-label={`Título para ${a.file.name}`}
                      style={{
                        width: "100%", boxSizing: "border-box",
                        padding: "6px 9px",
                        border: "1.5px solid " + (a.titulo.trim() ? "#ebeeff" : "rgba(193,23,32,.5)"),
                        borderRadius: 6, fontSize: 12, outline: "none", color: "#1a1630",
                      }}
                    />
                    <textarea
                      value={a.descripcion}
                      onChange={e => setCampo(a.id, "descripcion", e.target.value)}
                      placeholder="Descripción de esta fotografía (opcional)"
                      aria-label={`Descripción para ${a.file.name}`}
                      rows={2}
                      style={{
                        width: "100%", boxSizing: "border-box",
                        padding: "6px 9px",
                        border: "1.5px solid #ebeeff",
                        borderRadius: 6, fontSize: 12, outline: "none", color: "#1a1630",
                        resize: "vertical", fontFamily: "inherit",
                      }}
                    />
                    <input
                      value={a.keywords}
                      onChange={e => setCampo(a.id, "keywords", e.target.value)}
                      placeholder="Palabras clave separadas por coma (opcional)"
                      aria-label={`Palabras clave para ${a.file.name}`}
                      style={{
                        width: "100%", boxSizing: "border-box",
                        padding: "6px 9px",
                        border: "1.5px solid #ebeeff",
                        borderRadius: 6, fontSize: 12, outline: "none", color: "#1a1630",
                      }}
                    />
                  </>
                )}
              </div>
              <button type="button" className="btn" onClick={() => quitar(a.id)}
                aria-label={`Quitar ${a.file.name}`}
                style={{ background: "rgba(193,23,32,.08)", color: "#c11720", width: 28, height: 28, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 0, marginTop: 2 }}>
                <Icon name="x" size={13} color="#c11720" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}