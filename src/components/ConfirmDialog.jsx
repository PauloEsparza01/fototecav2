import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Spinner from "./Spinner";

export default function ConfirmDialog({ title, message, confirmLabel = "Eliminar", onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef(onCancel);
  useEffect(() => { cancelRef.current = onCancel; });

  useEffect(() => {
    const onKey = e => { if (e.key === "Escape" && !busy) cancelRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy]);

  const go = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onConfirm();
    } catch (e) {
      console.error("[ConfirmDialog]", e);
    }
    // Importante: el padre normalmente desmonta con onCancel → no toques setBusy después
    cancelRef.current();
  };

  return (
    <div onClick={() => !busy && cancelRef.current()} style={{ position: "fixed", inset: 0, zIndex: 2500, background: "rgba(10,8,35,.7)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div role="alertdialog" aria-modal="true" onClick={e => e.stopPropagation()} style={{ background: "white", borderRadius: 14, maxWidth: 400, width: "100%", padding: 26, boxShadow: "0 24px 80px rgba(28,20,109,.4)", animation: "fadeIn .25s ease" }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(193,23,32,.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
          <Icon name="trash" size={20} color="#c11720" />
        </div>
        <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 22, color: "#1c146d", marginBottom: 6 }}>{title}</h3>
        <p style={{ fontSize: 14, color: "#4a4560", lineHeight: 1.55, marginBottom: 20 }}>{message}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn" disabled={busy} onClick={() => cancelRef.current()} style={{ background: "#ebeeff", color: "#1c146d", padding: "9px 18px", borderRadius: 8, fontSize: 13 }}>Cancelar</button>
          <button className="btn" disabled={busy} onClick={go} style={{ background: "#c11720", color: "white", padding: "9px 18px", borderRadius: 8, fontSize: 13, display: "flex", alignItems: "center", gap: 8, opacity: busy ? .7 : 1 }}>
            {busy ? <Spinner small /> : <Icon name="trash" size={13} color="white" />}{busy ? "Eliminando…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}