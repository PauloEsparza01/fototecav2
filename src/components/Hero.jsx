import { useState, useEffect } from "react";
import Icon from "./Icon";

// Skeleton para números mientras carga (evita el "…" y el salto de layout)
function SkeletonNum({ width = 40, height = 26 }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width,
        height,
        borderRadius: 6,
        background: "rgba(255,255,255,.18)",
        animation: "pulse 1.4s ease-in-out infinite",
        verticalAlign: "middle",
      }}
    />
  );
}

export default function Hero({ search, setSearch, setKwColIds, sugs, filterOpts, cols, loading, totalFotos }) {
  const [showSug, setShowSug] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [placeholderVisible, setPlaceholderVisible] = useState(true);

  const SEARCH_PLACEHOLDERS = ["Cincuenta aniversario", "Medio siglo", "Memoria", "Historia", "Legado", "Arquitectura", "Campus", "Somos ITZ", "Mapaches", "Evolución"];

  useEffect(() => {
    if (search) return;
    const interval = setInterval(() => {
      setPlaceholderVisible(false);
      setTimeout(() => {
        setPlaceholderIndex(prev => (prev + 1) % SEARCH_PLACEHOLDERS.length);
        setPlaceholderVisible(true);
      }, 500);
    }, 3000);
    return () => clearInterval(interval);
  }, [search]);

  const getSugs = () => {
    const q = search.toLowerCase();
    const cats = [
      ...filterOpts.authors.map(v => ({ v, cat: "Autor" })),
      ...filterOpts.places.map(v => ({ v, cat: "Lugar" })),
      ...filterOpts.buildings.map(v => ({ v, cat: "Edificio" })),
      ...filterOpts.types.map(v => ({ v, cat: "Tipo" })),
      ...filterOpts.years.map(v => ({ v, cat: "Año" })),
      ...cols.map(c => ({ v: c.titulo, cat: "Colección" })),
      ...sugs.map(v => ({ v, cat: "Sugerencia" })),
    ];
    if (!q) return cats.filter(x => x.v).slice(0, 10);
    return cats.filter(x => x.v && x.v.toLowerCase().includes(q)).slice(0, 10);
  };
  const currentSugs = getSugs();

  return (
    <div
      aria-busy={loading}
      style={{
        background: "linear-gradient(160deg,#1c146d 0%,#2e2580 60%,#679cbc 100%)",
        padding: "44px 24px 48px",
        textAlign: "center",
        position: "relative",
        overflow: "visible",
      }}
    >
      <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 12, letterSpacing: ".25em", color: "#679cbc", textTransform: "uppercase", marginBottom: 10 }}>
        Repositorio fotográfico institucional
      </div>
      <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(28px,4.5vw,52px)", color: "white", lineHeight: 1.1, marginBottom: 14 }}>
        Fototeca Digital<br /><em style={{ color: "#ebeeff", fontWeight: 400 }}>del ITZ</em>
      </h1>

      {/* Subtítulo: skeleton de texto en lugar de "…" */}
      <p style={{ color: "rgba(255,255,255,.6)", fontSize: 14, maxWidth: 480, margin: "0 auto 28px", lineHeight: 1.6 }}>
        {loading ? (
          <span
            aria-hidden="true"
            style={{
              display: "inline-block",
              width: 300,
              maxWidth: "80%",
              height: 14,
              borderRadius: 6,
              background: "rgba(255,255,255,.18)",
              animation: "pulse 1.4s ease-in-out infinite",
            }}
          />
        ) : (
          <>Archivo visual institucional con {totalFotos} fotografías del patrimonio del ITZ.</>
        )}
      </p>

      <div style={{ maxWidth: 540, margin: "0 auto", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", background: "white", borderRadius: 12, padding: "0 15px", boxShadow: "0 8px 40px rgba(0,0,0,.25)" }}>
          <Icon name="search" size={17} color="#7a7590" />
          <div style={{ flex: 1, position: "relative" }}>
            {!search && (
              <div style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#7a7590", fontSize: 14, pointerEvents: "none", opacity: placeholderVisible ? 1 : 0, transition: "opacity 0.5s" }}>
                {SEARCH_PLACEHOLDERS[placeholderIndex]}…
              </div>
            )}
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setShowSug(true); }}
              onFocus={() => setShowSug(true)}
              onBlur={() => setTimeout(() => setShowSug(false), 200)}
              aria-label="Buscar en la fototeca"
              style={{ width: "100%", boxSizing: "border-box", padding: "13px 11px", border: "none", outline: "none", fontSize: 14, background: "transparent", position: "relative", zIndex: 1 }}
            />
          </div>
          {search && (
            <button className="btn" onClick={() => { setSearch(""); setKwColIds(null); }} aria-label="Limpiar búsqueda" style={{ background: "transparent", color: "#7a7590" }}>
              <Icon name="x" size={14} />
            </button>
          )}
        </div>

        {showSug && currentSugs.length > 0 && (
          <div style={{ position: "absolute", top: "calc(100% + 5px)", left: 0, right: 0, background: "white", borderRadius: 10, boxShadow: "0 12px 40px rgba(0,0,0,.2)", zIndex: 200 }}>
            {currentSugs.map((s, i) => (
              <div key={i} onClick={() => { setSearch(s.v); setShowSug(false); }} style={{ padding: "9px 14px", fontSize: 13, cursor: "pointer", display: "flex", justifyContent: "space-between" }}>
                <span>{s.v}</span>
                <span style={{ fontSize: 10, background: "#ebeeff", padding: "2px 7px", borderRadius: 8 }}>{s.cat}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats: skeletons con ancho fijo en lugar de "…" */}
      <div style={{ display: "flex", justifyContent: "center", gap: 28, marginTop: 26, flexWrap: "wrap" }}>
        {[
          [loading ? null : String(cols.length), "Colecciones", 28],
          [loading ? null : String(totalFotos), "Fotografías", 56],
        ].map(([n, l, w]) => (
          <div key={l} style={{ textAlign: "center", minWidth: w }}>
            <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 26, color: "white", fontWeight: 600, minHeight: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {loading ? <SkeletonNum width={w} height={26} /> : n}
            </div>
            <div style={{ fontSize: 10, color: "rgba(235,238,255,.5)", letterSpacing: ".1em", textTransform: "uppercase" }}>{l}</div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%      { opacity: .45; }
        }
      `}</style>
    </div>
  );
}