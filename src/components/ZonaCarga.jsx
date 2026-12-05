import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

const MAX_MB = 60;
const TIPOS_OK = /^(image\/|application\/(tiff|heic|heif))/i;

export default function ZonaCarga({
  archivo, onChange, label = "Arrastra imagen aquí",
  accept = "image/*,.tif,.tiff,.heic,.heif", id = "fz",
  actual = null, actualLabel = "Imagen actual", maxMB = MAX_MB,
}) {
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewErr, setPreviewErr] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!archivo) { setPreview(null); setPreviewErr(false); return; }
    const url = URL.createObjectURL(archivo);
    setPreview(url); setPreviewErr(false);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);

  useEffect(() => { setPreviewErr(false); }, [actual]);

  const validar = (file) => {
    if (!file) return null;
    if (file.size > maxMB * 1024 * 1024) return `El archivo pesa ${(file.size / 1048576).toFixed(1)} MB. Máximo ${maxMB} MB.`;
    if (file.type && !TIPOS_OK.test(file.type)) return `Formato no permitido (${file.type}).`;
    return null;
  };

  const manejar = (file) => {
    const err = validar(file);
    if (err) { setError(err); if (inputRef.current) inputRef.current.value = ""; return; }
    setError(""); onChange(file);
  };

  const quitar = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (inputRef.current) inputRef.current.value = "";
    setError(""); onChange(null);
  };

  const mostrando = preview || actual;
  const esNueva = !!preview;
  const activo = over || !!archivo;

  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", gap: 14, alignItems: "stretch", flexWrap: "wrap" }}>
        <label htmlFor={id} style={{ flex: "1 1 240px", minWidth: 0, display: "block", cursor: "pointer" }}
          onDragOver={e => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={e => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) manejar(f); }}>
          <div style={{ height: "100%", minHeight: 150, border: "2px dashed " + (error ? "#c11720" : activo ? "#1c146d" : "#679cbc"), borderRadius: 12, padding: "22px 16px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", background: archivo ? "rgba(28,20,109,.06)" : "#ebeeff", transition: "all .2s", transform: over ? "scale(1.01)" : "none" }}>
            <Icon name="upload" size={26} color={error ? "#c11720" : activo ? "#1c146d" : "#679cbc"} />
            <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 15, color: error ? "#c11720" : "#1c146d", marginTop: 7, marginBottom: 2, wordBreak: "break-word" }}>{archivo ? "✅ " + archivo.name : label}</div>
            <div style={{ fontSize: 11, color: "#7a7590" }}>{archivo ? "Haz clic o arrastra otra imagen para reemplazarla" : `o haz clic · máx ${maxMB} MB · TIFF JPG PNG WEBP HEIC BMP SVG`}</div>
          </div>
          <input id={id} ref={inputRef} type="file" accept={accept} style={{ display: "none" }} onChange={e => manejar(e.target.files[0] || null)} />
        </label>
        {mostrando && (
          <div style={{ flex: "0 1 230px", minWidth: 160, position: "relative", minHeight: 150, borderRadius: 12, overflow: "hidden", background: "#f7f8ff", border: "1px solid #ebeeff" }}>
            {!previewErr ? (
              <img src={mostrando} alt="Vista previa" onError={() => setPreviewErr(true)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
            ) : (
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: 12, textAlign: "center", color: "#7a7590", fontSize: 11 }}>
                <Icon name="photo" size={28} color="#679cbc" />Vista previa no disponible para este formato
              </div>
            )}
            <span style={{ position: "absolute", left: 8, bottom: 8, background: esNueva ? "#1c146d" : "rgba(28,20,109,.7)", color: "white", fontSize: 10, padding: "3px 9px", borderRadius: 10, letterSpacing: ".05em" }}>{esNueva ? "Nueva" : actualLabel}</span>
            {esNueva && (
              <button type="button" className="btn" onClick={quitar} title="Quitar imagen" aria-label="Quitar imagen" style={{ position: "absolute", top: 7, right: 7, width: 26, height: 26, borderRadius: "50%", background: "rgba(193,23,32,.92)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", padding: 0, boxShadow: "0 2px 8px rgba(0,0,0,.3)" }}><Icon name="close" size={14} color="white" /></button>
            )}
          </div>
        )}
      </div>
      {error && (
        <div role="alert" style={{ marginTop: 8, padding: "8px 12px", background: "rgba(193,23,32,.08)", color: "#c11720", borderRadius: 8, fontSize: 12, display: "flex", alignItems: "center", gap: 6, border: "1px solid rgba(193,23,32,.2)" }}>
          <Icon name="info" size={13} color="#c11720" /> {error}
        </div>
      )}
    </div>
  );
}