import { LOGO_NAV } from "../assets/logos";
import Icon from "./Icon";

export default function Navbar({ page, setPage, view, setView, mobileMenuOpen, setMobileMenuOpen }) {
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "rgba(28,20,109,.97)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
      <div style={{ maxWidth: 1380, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", gap: 14, height: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, flexShrink: 0 }}>
          <img src={LOGO_NAV} alt="ITZ" height="46" style={{ objectFit: "contain", filter: "brightness(10) saturate(0)", opacity: .92 }} />
          <div>
            <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 17, fontWeight: 600, color: "white", lineHeight: 1 }}>Fototeca ITZ</div>
            <div style={{ fontSize: 9, letterSpacing: ".12em", color: "rgba(235,238,255,.45)", textTransform: "uppercase" }}>50 Aniversario · 1976–2026</div>
          </div>
        </div>
        <div className={`nav-links${mobileMenuOpen ? " open" : ""}`}>
          {[["gallery", "Colecciones"], ["about", "Acerca de"]].map(([id, label]) => (
            <button key={id} className="btn" onClick={() => { setPage(id); setView("home"); setMobileMenuOpen(false); }}
              style={{ color: page === id ? "white" : "#ebeeff", background: page === id ? "rgba(255,255,255,.1)" : "transparent", padding: "6px 13px", borderRadius: 6, fontSize: 13, opacity: page === id ? 1 : .7 }}>{label}</button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <button className="btn nav-burger" onClick={() => setMobileMenuOpen(o => !o)} style={{ background: "transparent", color: "white", padding: 6, alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {mobileMenuOpen ? <Icon name="x" size={22} color="white" /> : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
          )}
        </button>
      </div>
    </nav>
  );
}