/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useState } from "react";

// ─── Servicios / librerías ────────────────────────────────────────
import { supabase } from "./lib/supabase";
import { storageUrl } from "./lib/utils";

// ─── Assets y estilos ────────────────────────────────────────────
import { GS } from "./styles/globalStyles";

// ─── Componentes ─────────────────────────────────────────────────
import Icon from "./components/Icon";
import Carrusel from "./components/Carrusel";
import Lightbox from "./components/Lightbox";
import ColCard from "./components/ColCard";
import ColView from "./components/ColView";
import AdminPanel from "./components/AdminPanel";
import LoadingFototeca from "./components/LoadingFototeca"; // ✅ NUEVO

// ⚠️ Ajusta la ruta si tu ErrorBoundary vive en otro lado
import ErrorBoundary from "./components/ErrorBoundary";

// Componentes separados
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import SidebarFilters from "./components/SidebarFilters";
import About from "./components/About";
import Footer from "./components/Footer";
import LoginModal from "./components/LoginModal";

const FILTROS_VACIOS = { years: [], places: [], authors: [], buildings: [], types: [], rights: [] };

export default function App() {
  const [view, setView] = useState("home");
  const [activeCol, setActiveCol] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(FILTROS_VACIOS);
  const [gridMode, setGridMode] = useState("grid");
  const [page, setPage] = useState("gallery");

  // Datos
  const [cols, setCols] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [videos, setVideos] = useState([]);
  const [filterOpts, setFilterOpts] = useState(FILTROS_VACIOS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [colLoading, setColLoading] = useState(false);
  const [kwColIds, setKwColIds] = useState(null);
  const [sugerencias, setSugerencias] = useState([]);

  // Admin Auth
  const [showAdmin, setShowAdmin] = useState(false);
  const [session, setSession] = useState(null);

  // UI
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false);

  // ─── Fetch inicial ──────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [colRes, kwRes] = await Promise.all([
        supabase.from("v_colecciones").select("*").order("anio", { ascending: false }),
        supabase.from("keywords").select("keyword").limit(300),
      ]);
      if (colRes.error) throw colRes.error;
      if (kwRes.error) throw kwRes.error;

      const colData = colRes.data || [];
      setCols(colData);
      setFilterOpts({
        years: [...new Set(colData.map(x => String(x.anio)).filter(Boolean))].sort((a, b) => b - a),
        places: [...new Set(colData.map(x => x.lugar).filter(Boolean))],
        authors: [...new Set(colData.map(x => x.autor).filter(Boolean))],
        buildings: [...new Set(colData.map(x => x.edificio).filter(Boolean))],
        types: [...new Set(colData.map(x => x.tipo).filter(Boolean))],
        rights: [...new Set(colData.map(x => x.derechos).filter(Boolean))],
      });

      const kwArr = (kwRes.data || []).map(r => r.keyword).filter(Boolean);
      const sug = [
        ...colData.map(c => c.titulo),
        ...colData.map(c => c.autor),
        ...colData.map(c => c.lugar),
        ...colData.map(c => c.tipo),
        ...colData.map(c => c.edificio),
        ...colData.map(c => String(c.anio || "")),
        ...kwArr,
      ].filter(Boolean);
      setSugerencias([...new Set(sug)]);
    } catch (e) {
      console.error("Error cargando datos:", e);
      setLoadError(e.message || "No se pudieron cargar los datos.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFotos = useCallback(async colId => {
    setColLoading(true);
    try {
      const [fRes, vRes] = await Promise.all([
        supabase.from("v_fotografias").select("*").eq("coleccion_id", colId).order("creado_en"),
        supabase.from("videos").select("*").eq("coleccion_id", colId).order("orden"),
      ]);
      if (fRes.error) throw fRes.error;
      setFotos(prev => [...prev.filter(p => p.coleccion_id !== colId), ...(fRes.data || [])]);
      setVideos(prev => [...prev.filter(v => v.coleccion_id !== colId), ...(vRes.data || [])]);
    } catch (e) {
      console.error("Error cargando fotos:", e);
      setLoadError(e.message || "No se pudieron cargar las fotografías.");
    } finally {
      setColLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ─── Auth ───────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_OUT") setShowAdmin(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // ─── Búsqueda por keyword (debounced) ───────────────────────────
  useEffect(() => {
    if (!search.trim()) { setKwColIds(null); return; }
    const q = search.trim();
    const timer = setTimeout(async () => {
      try {
        const { data, error } = await supabase
          .from("keywords")
          .select("keyword,fotografias(coleccion_id)")
          .ilike("keyword", `%${q}%`);
        if (error) throw error;
        if (data && data.length > 0) {
          const ids = [...new Set(data.flatMap(r => r.fotografias ? [r.fotografias.coleccion_id] : []).filter(Boolean))];
          setKwColIds(ids);
        } else { setKwColIds([]); }
      } catch (e) { console.error("Error búsqueda keyword:", e); }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // ─── Bloquear scroll del body con modales abiertos ──────────────
  useEffect(() => {
    const locked = !!lightbox || (showAdmin && !session);
    if (locked) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = prev; };
    }
  }, [lightbox, showAdmin, session]);

  // ─── Escape cierra drawer de filtros ────────────────────────────
  useEffect(() => {
    if (!filtersDrawerOpen) return;
    const h = (e) => { if (e.key === "Escape") setFiltersDrawerOpen(false); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [filtersDrawerOpen]);

  // ─── Handlers ────────────────────────────────────────────────────
  const handleColClick = useCallback(async col => {
    setActiveCol(col);
    setView("collection");
    await fetchFotos(col.id);
  }, [fetchFotos]);

  const handleNav = useCallback(dir => {
    if (!lightbox) return;
    const col = fotos.filter(f => f.coleccion_id === lightbox.coleccion_id);
    if (col.length === 0) return;
    const idx = col.findIndex(f => f.id === lightbox.id);
    const next = ((idx === -1 ? 0 : idx) + dir + col.length) % col.length;
    setLightbox(col[next]);
  }, [lightbox, fotos]);

  // ✅ X del AdminPanel → cierra sesión
  const cerrarAdmin = useCallback(async () => {
    try { await supabase.auth.signOut(); }
    catch (e) { console.error("Error al cerrar sesión:", e); }
    setShowAdmin(false);
  }, []);

  const handleLogin = useCallback((email, password) => {
    return supabase.auth.signInWithPassword({ email, password });
  }, []);

  // ─── Filtrado ────────────────────────────────────────────────────
  const totalFotos = cols.reduce((a, c) => a + (c.fotos_reales || c.total_fotos || 0), 0);

  const filtered = cols.filter(col => {
    const q = search.toLowerCase();
    const matchText = !q
      || col.titulo?.toLowerCase().includes(q)
      || col.lugar?.toLowerCase().includes(q)
      || col.autor?.toLowerCase().includes(q)
      || col.descripcion?.toLowerCase().includes(q)
      || col.edificio?.toLowerCase().includes(q);
    const matchKw = !q || kwColIds === null || kwColIds.includes(col.id);
    return (matchText || matchKw)
      && (!filters.years.length || filters.years.includes(String(col.anio)))
      && (!filters.places.length || filters.places.some(p => col.lugar?.includes(p)))
      && (!filters.authors.length || filters.authors.includes(col.autor))
      && (!filters.buildings.length || filters.buildings.includes(col.edificio))
      && (!filters.types.length || filters.types.includes(col.tipo))
      && (!filters.rights.length || filters.rights.includes(col.derechos));
  });

  return (
    <ErrorBoundary>
      <style>{GS}</style>

      <Navbar
        page={page} setPage={setPage} view={view} setView={setView}
        mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen}
      />

      {view === "home" && page === "gallery" && (
        <>
          <Hero
            search={search} setSearch={setSearch}
            setKwColIds={setKwColIds}
            sugs={sugerencias}
            filterOpts={filterOpts}
            cols={cols} totalFotos={totalFotos} loading={loading}
          />
          <Carrusel />
        </>
      )}

      {page === "about" && <About />}

      {page === "gallery" && (
        <div className="gallery-layout" style={{ maxWidth: 1380, margin: "0 auto", padding: "22px 14px", display: "flex", gap: 20 }}>
          <SidebarFilters
            filters={filters} setFilters={setFilters}
            filterOpts={filterOpts}
            isOpen={filtersDrawerOpen} setIsOpen={setFiltersDrawerOpen}
          />

          <main style={{ flex: 1, minWidth: 0 }}>
            {view === "home" && (
              <>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 8 }}>
                  <span style={{ fontSize: 13, color: "#7a7590" }}>
                    {loading
                      ? "Cargando colecciones…"  // ✅ TEXTO CAMBIADO
                      : loadError
                        ? "No se pudieron cargar las colecciones"
                        : `${filtered.length} colección${filtered.length !== 1 ? "es" : ""} encontrada${filtered.length !== 1 ? "s" : ""}`}
                  </span>
                  <div style={{ display: "flex", gap: 5 }}>
                    <button className="btn filters-btn-mobile" onClick={() => setFiltersDrawerOpen(true)} style={{ background: "#ebeeff", color: "#1c146d", padding: "7px 11px", borderRadius: 7, fontSize: 12 }}>
                      <Icon name="filter" size={13} color="#1c146d" /> Filtros
                    </button>
                    <button className="btn" onClick={fetchAll} aria-label="Recargar" style={{ background: "#ebeeff", color: "#1c146d", padding: "7px", borderRadius: 7 }}><Icon name="refresh" size={14} color="#1c146d" /></button>
                    <button className="btn" onClick={() => setGridMode("grid")} aria-label="Vista de cuadrícula" style={{ background: gridMode === "grid" ? "#1c146d" : "#ebeeff", color: gridMode === "grid" ? "white" : "#1c146d", padding: "7px", borderRadius: 7 }}><Icon name="grid" size={14} color={gridMode === "grid" ? "white" : "#1c146d"} /></button>
                    <button className="btn" onClick={() => setGridMode("list")} aria-label="Vista de lista" style={{ background: gridMode === "list" ? "#1c146d" : "#ebeeff", color: gridMode === "list" ? "white" : "#1c146d", padding: "7px", borderRadius: 7 }}><Icon name="list" size={14} color={gridMode === "list" ? "white" : "#1c146d"} /></button>
                  </div>
                </div>

                {loading ? (
                  <LoadingFototeca mensaje="Cargando colecciones…" />  // ✅ LOADER NUEVO
                ) : loadError ? (
                  <div style={{ textAlign: "center", padding: "70px 20px", color: "#c11720", background: "rgba(193,23,32,.05)", borderRadius: 12, border: "1px solid rgba(193,23,32,.15)" }}>
                    <Icon name="info" size={44} color="#c11720" />
                    <div style={{ fontSize: 19, fontFamily: "'Cormorant Garamond',serif", color: "#c11720", marginTop: 14 }}>No se pudo cargar la fototeca</div>
                    <div style={{ fontSize: 13, color: "#7a7590", marginTop: 6 }}>{loadError}</div>
                    <button className="btn" onClick={fetchAll} style={{ marginTop: 14, background: "#1c146d", color: "white", padding: "9px 22px", borderRadius: 8, fontSize: 13 }}>Reintentar</button>
                  </div>
                ) : filtered.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "70px 20px", color: "#7a7590" }}>
                    <Icon name="photo" size={44} color="#ebeeff" />
                    <div style={{ fontSize: 19, fontFamily: "'Cormorant Garamond',serif", color: "#1c146d", marginTop: 14 }}>Sin resultados</div>
                    <button className="btn" onClick={fetchAll} style={{ marginTop: 14, background: "#1c146d", color: "white", padding: "9px 22px", borderRadius: 8, fontSize: 13 }}>Recargar</button>
                  </div>
                ) : gridMode === "grid" ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))", gap: 18 }} className="fade-in">
                    {filtered.map(col => <ColCard key={col.id} col={col} onClick={handleColClick} />)}
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }} className="fade-in">
                    {filtered.map(col => (
                      <div key={col.id} className="card-hover" onClick={() => handleColClick(col)} style={{ background: "white", borderRadius: 12, overflow: "hidden", cursor: "pointer", display: "flex", border: "1px solid rgba(28,20,109,.08)" }}>
                        <div style={{ width: 135, height: 100, flexShrink: 0, background: "#ebeeff" }}>
                          {storageUrl(col.portada_url) ? <img src={storageUrl(col.portada_url)} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Icon name="photo" size={26} color="#7a7590" />}
                        </div>
                        <div style={{ padding: "13px 17px", flex: 1 }}>
                          <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 17, color: "#1c146d", fontWeight: 600 }}>{col.titulo}</h3>
                          <div style={{ fontSize: 11, color: "#7a7590", margin: "3px 0 7px" }}>
                            {col.lugar} · {col.anio} · {col.fotos_reales || col.total_fotos || 0} fotos
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            {view === "collection" && activeCol && (
              <ColView
                col={activeCol}
                fotos={fotos}
                videos={videos}
                loading={colLoading}
                onFotoClick={setLightbox}
                onBack={() => { setView("home"); setActiveCol(null); }}
                filters={filters}
              />
            )}
          </main>
        </div>
      )}

      <Footer setShowAdmin={() => setShowAdmin(true)} />

      {lightbox && (
        <Lightbox
          foto={lightbox}
          fotos={fotos}
          onClose={() => setLightbox(null)}
          onNav={handleNav}
        />
      )}

      <LoginModal
        isOpen={showAdmin && !session}
        onClose={() => setShowAdmin(false)}
        onLogin={handleLogin}
      />

      {showAdmin && session && (
        <ErrorBoundary>
          <AdminPanel
            onClose={cerrarAdmin}
            onRefresh={fetchAll}
          />
        </ErrorBoundary>
      )}
    </ErrorBoundary>
  );
}