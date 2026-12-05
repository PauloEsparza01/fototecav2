import { LOGO_NAV } from "../assets/logos";
import Icon from "./Icon";

export default function Footer({ setShowAdmin }) {
  return (
    <footer style={{ background: "#1c146d", color: "rgba(255,255,255,.5)", padding: "26px 22px", marginTop: 44, textAlign: "center" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 7 }}>
        <img src={LOGO_NAV} alt="ITZ" height="30" style={{ objectFit: "contain", filter: "brightness(10) saturate(0)", opacity: .6 }} />
        <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 15, color: "white" }}>Fototeca Digital · Instituto Tecnológico de Zacatecas</span>
      </div>
      <div style={{ fontSize: 11 }}>© {new Date().getFullYear()} · 50 Aniversario 1976–2026 · Las imágenes están protegidas por derechos de autor</div>
      <div style={{ marginTop: 5, fontSize: 10, color: "rgba(103,156,188,.35)" }}>Supabase · PostgreSQL · Storage CDN</div>
      
      <button className="btn" onClick={() => setShowAdmin(true)}
        onMouseEnter={e => { e.currentTarget.style.opacity = 1; e.currentTarget.style.background = "rgba(255,255,255,.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,.4)"; }}
        onMouseLeave={e => { e.currentTarget.style.opacity = 0.12; e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "#1c146d"; }}
        style={{ marginTop: 16, background: "transparent", color: "white", border: "1px solid #1c146d", padding: "6px 14px", borderRadius: 8, fontSize: 11, opacity: .12, transition: "opacity .35s ease, background .35s ease, border-color .35s ease", display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
        <Icon name="settings" size={12} color="white" /> Admin
      </button>
    </footer>
  );
}