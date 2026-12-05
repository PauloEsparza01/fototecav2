import { useCallback, useState } from "react";
import Icon from "./Icon";

function FilterGroup({ title, cat, opts = [], filters, setFilters, abierto, onToggle }) {
  const toggleFilter = useCallback((c, val) => {
    setFilters(f => ({ ...f, [c]: f[c].includes(val) ? f[c].filter(x => x !== val) : [...f[c], val] }));
  }, [setFilters]);
  const activos = filters[cat].length;

  return (
    <div style={{ borderBottom: "1px solid #ebeeff" }}>
      <button className="btn" onClick={onToggle} aria-expanded={abierto}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, background: "transparent", padding: "11px 0", textAlign: "left" }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1c146d" strokeWidth="2.5" style={{ flexShrink: 0, transition: "transform .2s ease", transform: abierto ? "rotate(180deg)" : "rotate(0deg)" }}><polyline points="6 9 12 15 18 9" /></svg>
        <span style={{ flex: 1, fontSize: 11, color: abierto ? "#1c146d" : "#7a7590", fontWeight: 600, textTransform: "uppercase" }}>{title}</span>
        {activos > 0 && <span style={{ background: "#1c146d", color: "white", borderRadius: "50%", width: 17, height: 17, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}>{activos}</span>}
      </button>
      {abierto && (
        <div className="fade-in" style={{ padding: "2px 0 12px 17px", maxHeight: 220, overflowY: "auto" }}>
          {opts.length === 0 ? (
            <div style={{ fontSize: 11, color: "#7a7590" }}>—</div>
          ) : (
            opts.map(o => (
              <div key={o} className="cb">
                <input type="checkbox" id={`${cat}-${o}`} checked={filters[cat].includes(o)} onChange={() => toggleFilter(cat, o)} />
                <label htmlFor={`${cat}-${o}`}>{o}</label>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function SidebarFilters({ filters, setFilters, filterOpts, isOpen, setIsOpen }) {
  const [openGroups, setOpenGroups] = useState({});
  const toggleGroup = (cat) => setOpenGroups(g => ({ ...g, [cat]: !g[cat] }));
  const activeFilters = Object.values(filters).flat().length;

  const grupos = [
    { title: "Año", cat: "years", opts: filterOpts.years },
    { title: "Lugar", cat: "places", opts: filterOpts.places },
    { title: "Autor", cat: "authors", opts: filterOpts.authors },
    { title: "Edificio", cat: "buildings", opts: filterOpts.buildings },
    { title: "Tipo", cat: "types", opts: filterOpts.types },
    { title: "Derechos", cat: "rights", opts: filterOpts.rights },
  ];

  return (
    <>
      <div className={`filters-drawer-overlay${isOpen ? " open" : ""}`} onClick={() => setIsOpen(false)} />
      <aside className={`filters-aside${isOpen ? " drawer-open" : ""}`} style={{ width: 215, flexShrink: 0, position: "sticky", top: 82, alignSelf: "flex-start", maxHeight: "calc(100vh - 100px)", overflowY: "auto" }}>
        <div style={{ background: "white", borderRadius: 12, padding: 18, border: "1px solid rgba(28,20,109,.08)", minHeight: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#1c146d", display: "flex", alignItems: "center", gap: 6 }}>
              <Icon name="filter" size={12} color="#1c146d" /> Filtros
              {activeFilters > 0 && <span style={{ background: "#1c146d", color: "white", borderRadius: "50%", width: 17, height: 17, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}>{activeFilters}</span>}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {activeFilters > 0 && <button className="btn" onClick={() => setFilters({ years: [], places: [], authors: [], buildings: [], types: [], rights: [] })} style={{ fontSize: 11, color: "#c11720", background: "transparent" }}>Limpiar</button>}
              <button className="btn filters-btn-mobile" onClick={() => setIsOpen(false)} style={{ background: "transparent", padding: 2 }} aria-label="Cerrar filtros"><Icon name="x" size={16} color="#1c146d" /></button>
            </div>
          </div>
          {grupos.map(g => (
            <FilterGroup key={g.cat} title={g.title} cat={g.cat} opts={g.opts} filters={filters} setFilters={setFilters} abierto={!!openGroups[g.cat]} onToggle={() => toggleGroup(g.cat)} />
          ))}
        </div>
      </aside>
    </>
  );
}