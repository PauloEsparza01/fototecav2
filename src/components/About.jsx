import { LOGO_BIG } from "../assets/logos";

export default function About() {
  const equipo = [
    { iniciales: "AV", nombre: "Ana Verónica Galván Santos", rol: "Documentación y desarrollo", descripcion: "Responsable de la documentación del proyecto y colaboradora en las actividades de desarrollo de la Fototeca Digital del Instituto Tecnológico de Zacatecas." },
    { iniciales: "DS", nombre: "Dorian Salomón Fuentes Domínguez", rol: "Diseño", descripcion: "Diseño de la interfaz, identidad visual y experiencia de usuario de la Fototeca Digital del Instituto Tecnológico de Zacatecas." },
    { iniciales: "PI", nombre: "Paulo Isaí Esparza Baltazar", rol: "Desarrollo e implementación", descripcion: "Desarrollo, implementación y puesta en funcionamiento de la Fototeca Digital del Instituto Tecnológico de Zacatecas." },
    { iniciales: "MA", nombre: "Marco Antonio Hernández Ruiz", rol: "Desarrollo y testeo", descripcion: "Desarrollo, implementación y pruebas funcionales de la Fototeca Digital del Instituto Tecnológico de Zacatecas." },
    { iniciales: "CM", nombre: "Cristian Martin Ceballos Trejo", rol: "Implementación", descripcion: "Participación en el desarrollo e implementación del sistema." },
  ];

  const requisitos = [
    { code: "RF-04", title: "Visualización", desc: "Zoom, pantalla completa y navegación fluida entre fotografías." },
    { code: "RF-06", title: "Filtros", desc: "Año, lugar, autor, edificio, tipo y derechos de uso." },
    { code: "RF-07", title: "Metadatos", desc: "Título, autor, año, lugar, fecha y palabras clave." },
    { code: "RF-08", title: "Descarga", desc: "Baja resolución con marca de agua institucional." },
    { code: "RF-12", title: "Póster", desc: "Vista expandida de fotografías destacadas." },
    { code: "RNF-P-01", title: "Responsivo", desc: "Desktop, laptop, tablet y móvil." },
    { code: "RNF-L-03", title: "Protección", desc: "Clic derecho deshabilitado en imágenes." },
  ];

  return (
    <div className="fade-in" style={{ background: "#f7f8ff", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg, #1c146d 0%, #2e2580 55%, #3b5a8c 100%)", padding: "64px 22px 74px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.06, backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)", backgroundSize: "44px 44px" }} />
        <div style={{ maxWidth: 920, margin: "0 auto", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
            <div style={{ background: "rgba(255,255,255,.12)", backdropFilter: "blur(10px)", padding: 16, borderRadius: 20, border: "1px solid rgba(255,255,255,.18)", boxShadow: "0 12px 32px rgba(0,0,0,.25)" }}>
              <img src={LOGO_BIG} alt="ITZ" height="72" style={{ objectFit: "contain", display: "block" }} />
            </div>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ fontSize: 11, color: "#88b4cf", letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>Acerca de</div>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(28px, 4vw, 42px)", color: "white", lineHeight: 1.1, margin: 0, fontWeight: 700 }}>Fototeca Digital ITZ</h1>
              <div style={{ marginTop: 12, fontSize: 14, color: "rgba(255,255,255,.75)", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span>Instituto Tecnológico de Zacatecas</span>
                <span style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,.4)" }} />
                <span style={{ color: "#e5b582", fontWeight: 600 }}>50 Aniversario 1976–2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 920, margin: "-42px auto 0", padding: "0 22px 60px", position: "relative" }}>
        <div style={{ background: "white", borderRadius: 20, padding: "32px 34px", boxShadow: "0 20px 60px rgba(28,20,109,.10)", border: "1px solid rgba(28,20,109,.06)" }}>
          <p style={{ fontSize: 16, lineHeight: 1.75, color: "#1a1630", margin: "0 0 14px" }}>
            La <strong style={{ color: "#1c146d" }}>Fototeca Digital del Instituto Tecnológico de Zacatecas</strong> preserva, organiza y difunde el acervo fotográfico institucional: campus, eventos, edificios y comunidad académica.
          </p>
          <p style={{ fontSize: 14, lineHeight: 1.75, color: "#7a7590", margin: 0 }}>
            Imágenes en <strong style={{ color: "#1c146d" }}>TIFF de alta resolución</strong>, distribuidas en JPG/WEBP. Datos en <strong style={{ color: "#1c146d" }}>Supabase (PostgreSQL)</strong> con Storage CDN global.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginTop: 24, paddingTop: 24, borderTop: "1px solid #ebeeff" }}>
            {[["📸", "Acervo fotográfico", "Preservación digital"], ["🎓", "Comunidad ITZ", "1976 – 2026"], ["🌐", "Acceso abierto", "Con derechos de uso"]].map(([icon, title, sub]) => (
              <div key={title} style={{ textAlign: "center", padding: "12px 6px" }}>
                <div style={{ fontSize: 26, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#1c146d" }}>{title}</div>
                <div style={{ fontSize: 11, color: "#7a7590", marginTop: 2 }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 44 }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 10, color: "#916c3f", letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700, marginBottom: 6 }}>Funcionalidades</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, color: "#1c146d", margin: 0, fontWeight: 600 }}>Lo que ofrece la fototeca</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
            {requisitos.map(r => (
              <div key={r.code}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 28px rgba(28,20,109,.10)"; e.currentTarget.style.borderColor = "rgba(28,20,109,.2)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 10px rgba(28,20,109,.03)"; e.currentTarget.style.borderColor = "rgba(28,20,109,.08)"; }}
                style={{ background: "white", borderRadius: 14, padding: "18px 18px 16px", border: "1px solid rgba(28,20,109,.08)", boxShadow: "0 2px 10px rgba(28,20,109,.03)", transition: "all .22s ease", cursor: "default" }}>
                <div style={{ display: "inline-block", fontSize: 9, fontWeight: 700, letterSpacing: ".08em", color: "#679cbc", background: "rgba(103,156,188,.12)", padding: "3px 8px", borderRadius: 6, marginBottom: 10 }}>{r.code}</div>
                <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 17, color: "#1c146d", marginBottom: 6, fontWeight: 700 }}>{r.title}</div>
                <div style={{ fontSize: 12, color: "#7a7590", lineHeight: 1.55 }}>{r.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 48 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 10, color: "#916c3f", letterSpacing: ".18em", textTransform: "uppercase", fontWeight: 700, marginBottom: 8 }}>Créditos</div>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 30, color: "#1c146d", margin: 0, fontWeight: 600 }}>Equipo de Desarrollo</h2>
            <p style={{ fontSize: 13, color: "#7a7590", marginTop: 10, marginBottom: 0 }}>5 integrantes · Diseño, desarrollo e implementación del sistema</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16 }}>
            {equipo.map(p => (
              <div key={p.nombre}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = "0 18px 40px rgba(28,20,109,.14)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 18px rgba(28,20,109,.05)"; }}
                style={{ background: "white", borderRadius: 18, padding: "26px 22px 22px", textAlign: "center", border: "1px solid rgba(28,20,109,.08)", boxShadow: "0 4px 18px rgba(28,20,109,.05)", transition: "all .28s ease", display: "flex", flexDirection: "column" }}>
                <div style={{ width: 68, height: 68, margin: "0 auto 14px", borderRadius: "50%", background: "linear-gradient(135deg, #1c146d 0%, #2e2580 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, boxShadow: "0 6px 16px rgba(28,20,109,.28)", border: "3px solid #f7f8ff" }}>{p.iniciales}</div>
                <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 18, color: "#1c146d", fontWeight: 700, lineHeight: 1.25, marginBottom: 10, minHeight: 44 }}>{p.nombre}</div>
                <div style={{ display: "inline-block", alignSelf: "center", background: "#f7f8ff", color: "#1c146d", fontSize: 10, fontWeight: 700, letterSpacing: ".04em", padding: "5px 12px", borderRadius: 12, marginBottom: 14, border: "1px solid #ebeeff", textTransform: "uppercase" }}>{p.rol}</div>
                <div style={{ fontSize: 12, color: "#7a7590", lineHeight: 1.6, flex: 1, paddingTop: 12, borderTop: "1px dashed #ebeeff" }}>{p.descripcion}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 56, padding: "36px 32px", background: "linear-gradient(135deg, #1c146d 0%, #2e2580 100%)", borderRadius: 20, textAlign: "center", color: "white", boxShadow: "0 18px 44px rgba(28,20,109,.25)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -40, right: -40, fontSize: 180, opacity: .05, fontFamily: "'Playfair Display',serif", lineHeight: 1 }}>ITZ</div>
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: 10, letterSpacing: ".18em", textTransform: "uppercase", color: "#88b4cf", fontWeight: 700, marginBottom: 10 }}>Instituto Tecnológico de Zacatecas</div>
            <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 26, fontWeight: 600, margin: "0 0 12px" }}>50 años preservando nuestra memoria</h3>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,.7)", maxWidth: 460, margin: "0 auto", lineHeight: 1.65 }}>1976 – 2026 · Un acervo vivo que celebra medio siglo de historia institucional.</p>
          </div>
        </div>
      </div>
    </div>
  );
}