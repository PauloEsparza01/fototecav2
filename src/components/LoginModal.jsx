import { useEffect, useRef, useState } from "react";
import { LOGO_BIG } from "../assets/logos";
import { INP } from "../data/constants";

export default function LoginModal({ isOpen, onClose, onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const emailRef = useRef(null);
  const dialogRef = useRef(null);

  // ✅ Limpiar credenciales cada vez que el modal se cierra
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPass("");
      setErr("");
      setLoading(false);
    }
  }, [isOpen]);

  // Scroll lock + autofocus + focus trap + Escape
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    emailRef.current?.focus();
    const h = (e) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab") return;
      const focusables = dialogRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogin = async () => {
    setErr("");
    setLoading(true);
    const { error } = await onLogin(email, pass);
    setLoading(false);
    if (error) setErr("Correo o contraseña incorrectos");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 900,
        background: "rgba(10,8,35,.8)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 14,
      }}
    >
      <div
        ref={dialogRef}
        style={{
          background: "white", borderRadius: 16, padding: 34, width: 350, maxWidth: "100%",
          boxShadow: "0 30px 80px rgba(28,20,109,.3)", textAlign: "center",
        }}
      >
        <img src={LOGO_BIG} alt="ITZ" height="70" style={{ margin: "0 auto 14px", display: "block", objectFit: "contain" }} />
        <h3 id="login-title" style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 21, color: "#1c146d", marginBottom: 4 }}>
          Acceso administrativo
        </h3>
        <p style={{ fontSize: 12, color: "#7a7590", marginBottom: 18 }}>Fototeca ITZ · Supabase</p>

        {err && (
          <div
            role="alert"
            style={{
              background: "rgba(193,23,32,.08)", color: "#c11720",
              border: "1px solid rgba(193,23,32,.2)", borderRadius: 8,
              padding: "7px 11px", fontSize: 12, marginBottom: 13,
            }}
          >
            {err}
          </div>
        )}

        <input
          ref={emailRef}
          type="email"
          autoComplete="off"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          placeholder="Correo"
          aria-label="Correo"
          style={{ ...INP, textAlign: "center", marginBottom: 10 }}
        />
        <input
          type="password"
          autoComplete="new-password"
          value={pass}
          onChange={e => setPass(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          placeholder="Contraseña"
          aria-label="Contraseña"
          style={{ ...INP, textAlign: "center", marginBottom: 14 }}
        />

        <div style={{ display: "flex", gap: 7 }}>
          <button
            className="btn"
            onClick={onClose}
            style={{
              flex: 1, padding: "9px", border: "1.5px solid #ebeeff", borderRadius: 8,
              fontSize: 13, color: "#7a7590", background: "white",
            }}
          >
            Cancelar
          </button>
          <button
            className="btn"
            onClick={handleLogin}
            disabled={loading}
            style={{
              flex: 1, padding: "9px", background: "#1c146d", color: "white",
              borderRadius: 8, fontSize: 13, opacity: loading ? .6 : 1,
            }}
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </div>
      </div>
    </div>
  );
}