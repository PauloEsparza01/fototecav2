import { useCallback, useEffect, useRef, useState } from "react";

import { supabase, UPLOAD_API_URL } from "../lib/supabase";
import { LOGO_NAV } from "../assets/logos";
import { INP, SERIF, BTN_PRIMARY } from "../data/constants";
import { storageUrl, parseKw } from "../lib/utils";

import Icon from "./Icon";
import Spinner from "./Spinner";
import Toast from "./Toast";
import ConfirmDialog from "./ConfirmDialog";
import ZonaCarga from "./ZonaCarga";
import ZonaCargaMultiple from "./ZonaCargaMultiple";
import Field from "./Field";
import FormSection from "./FormSection";
import ActionBar from "./ActionBar";
import Badge from "./Badge";
import KwEditor from "./KwEditor";
import EmptyState from "./EmptyState";

const detectarTipo = (filename, fallback = "JPG") => {
  const ext = (filename.split(".").pop() || "").toUpperCase();
  const map = { JPG: "JPG", JPEG: "JPG", PNG: "PNG", WEBP: "WEBP", TIFF: "TIFF", TIF: "TIFF", GIF: "GIF", BMP: "BMP", HEIC: "HEIC", HEIF: "HEIC" };
  return map[ext] || fallback;
};

export default function AdminPanel({ onClose, onRefresh }) {
  const [tab, setTab] = useState("stats");
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [toast, setToast] = useState(null);
  const [cols, setCols] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [stats, setStats] = useState(null);
  const [confirmDlg, setConfirmDlg] = useState(null);
  const [fotoQuery, setFotoQuery] = useState("");
  const [fotoLimit, setFotoLimit] = useState(50);
  const [editCol, setEditCol] = useState(null);
  const [editFoto, setEditFoto] = useState(null);
  const [portadaFile, setPortadaFile] = useState(null);
  const [imgFiles, setImgFiles] = useState([]);
  const [editPortadaFile, setEditPortadaFile] = useState(null);
  const [editFotoFile, setEditFotoFile] = useState(null);
  const [colQuery, setColQuery] = useState("");
  const [colSort, setColSort] = useState("anio");
  const [fotoCol, setFotoCol] = useState("");
  const [fotoEstado, setFotoEstado] = useState("all");
  const [fotoSort, setFotoSort] = useState("recientes");
  const [selIds, setSelIds] = useState([]);
  const bodyRef = useRef(null);

  useEffect(() => { setSelIds([]); }, [fotoQuery, fotoCol, fotoEstado, fotoSort, tab]);

  const [newCol, setNewCol] = useState({ titulo: "", descripcion: "", lugar: "", anio: new Date().getFullYear(), autor: "", edificio: "", tipo: "Evento", derechos: "CC BY 4.0" });
  // upForm vuelve a incluir titulo/descripcion/keywords para el modo 1 foto
  const [upForm, setUpForm] = useState({
    coleccion_id: "", titulo: "", autor: "", anio: new Date().getFullYear(),
    lugar: "", fecha_origen: "", descripcion: "", edificio: "",
    tipo_archivo: "JPG", derechos: "CC BY 4.0", descargable: true, keywords: "",
  });

  const ok = msg => { setToast({ msg, type: "ok" }); setTimeout(() => setToast(null), 3500); };
  const err = msg => { setToast({ msg, type: "err" }); setTimeout(() => setToast(null), 4500); };

  const fetchAllFotos = async () => {
    const PAGE = 1000;
    let all = []; let from = 0;
    while (true) {
      const { data, error } = await supabase.from("v_fotografias").select("*").order("creado_en", { ascending: false }).order("id", { ascending: false }).range(from, from + PAGE - 1);
      if (error) { console.error("Error cargando fotografías:", error); break; }
      all = all.concat(data || []);
      if (!data || data.length < PAGE) break;
      from += PAGE;
    }
    return all;
  };

  const load = useCallback(async () => {
    const [{ data: c }, f, { count: nc }, { count: nf }, { count: nd }] = await Promise.all([
      supabase.from("v_colecciones").select("*").order("anio", { ascending: false }),
      fetchAllFotos(),
      supabase.from("colecciones").select("*", { count: "exact", head: true }),
      supabase.from("fotografias").select("*", { count: "exact", head: true }),
      supabase.from("descargas").select("*", { count: "exact", head: true })
    ]);
    setCols(c || []);
    setFotos(f);
    setStats({ colecciones: nc || 0, fotografias: nf || 0, descargas: nd || 0 });
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const actualizarDescargas = () => { load(); };
    window.addEventListener("descarga-realizada", actualizarDescargas);
    return () => { window.removeEventListener("descarga-realizada", actualizarDescargas); };
  }, [load]);

  const uploadImg = async (file, folder = "fotos", onProgress) => {
    if (!file) return null;
    if (!UPLOAD_API_URL) throw new Error("Falta REACT_APP_UPLOAD_API_URL en .env");
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const fd = new FormData();
      fd.append("file", file);
      xhr.open("POST", `${UPLOAD_API_URL}?folder=${folder}`);
      xhr.upload.onprogress = e => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          let data;
          try { data = JSON.parse(xhr.responseText); } catch { return reject(new Error("Respuesta inválida del servidor")); }
          const url = data.url_original || data.url;
          if (!url) return reject(new Error("El servidor no devolvió la URL de la imagen"));
          resolve({ url, url_original: data.url_original || url, url_web: data.url_web || url, url_thumbnail: data.url_thumbnail || data.url_web || url });
        } else {
          let detalle = "";
          try { detalle = JSON.parse(xhr.responseText)?.error || ""; } catch { /* ignore */ }
          reject(new Error(`Error al subir (${xhr.status})${detalle ? ": " + detalle : ""}`));
        }
      };
      xhr.onerror = () => reject(new Error("Error de red al subir la imagen"));
      xhr.send(fd);
    });
  };

  // ✅ Handler con migración entre modos 1 foto ↔ 2+ fotos
  const handleImgFilesChange = (nuevos) => {
    const antes = imgFiles.length;
    const despues = nuevos.length;

    // 1 → 2+: los datos del form pasan al primer item
    if (antes <= 1 && despues >= 2 && nuevos[0]) {
      nuevos = nuevos.map((it, i) => i === 0 ? {
        ...it,
        titulo: upForm.titulo || it.titulo,
        descripcion: upForm.descripcion || it.descripcion,
        keywords: upForm.keywords || it.keywords,
      } : it);
      setUpForm(f => ({ ...f, titulo: "", descripcion: "", keywords: "" }));
    }

    // 2+ → 1: los datos del primer item pasan al form
    if (antes >= 2 && despues === 1 && nuevos[0]) {
      setUpForm(f => ({
        ...f,
        titulo: nuevos[0].titulo || "",
        descripcion: nuevos[0].descripcion || "",
        keywords: nuevos[0].keywords || "",
      }));
      nuevos = nuevos.map(it => ({ ...it, titulo: "", descripcion: "", keywords: "" }));
    }

    setImgFiles(nuevos);
  };

  // ✅ doUpload condicional: 1 foto usa upForm, 2+ usa item
  const doUpload = async () => {
    if (imgFiles.length === 0) return err("Selecciona al menos una imagen");
    if (!upForm.coleccion_id) return err("Selecciona una colección");
    const esLote = imgFiles.length >= 2;

    if (esLote) {
      const sinTitulo = imgFiles.filter(f => !f.titulo.trim()).length;
      if (sinTitulo > 0) return err(`${sinTitulo} ${sinTitulo === 1 ? "fotografía no tiene título" : "fotografías no tienen título"}`);
    } else if (!upForm.titulo.trim()) {
      return err("El título es obligatorio");
    }

    setSaving(true);
    setUploadProgress(0);

    let okCount = 0;
    const errores = [];
    const fallidos = [];

    for (let i = 0; i < imgFiles.length; i++) {
      const item = imgFiles[i];
      const tituloFinal = esLote ? item.titulo.trim() : upForm.titulo.trim();
      const descripcionFinal = esLote ? item.descripcion.trim() : upForm.descripcion.trim();
      const keywordsFinal = esLote ? item.keywords : upForm.keywords;

      try {
        const up = await uploadImg(item.file, "fotos", p => {
          setUploadProgress(Math.round(((i + p / 100) / imgFiles.length) * 100));
        });

        const { data: fd, error: fe } = await supabase.from("fotografias").insert([{
          coleccion_id: Number(upForm.coleccion_id),
          titulo: tituloFinal,
          descripcion: descripcionFinal || null,
          autor: upForm.autor,
          anio: Number(upForm.anio) || null,
          lugar: upForm.lugar,
          fecha_origen: upForm.fecha_origen || null,
          edificio: upForm.edificio,
          tipo_archivo: detectarTipo(item.file.name, upForm.tipo_archivo),
          derechos: upForm.derechos,
          descargable: upForm.descargable,
          url_original: up.url_original,
          url_web: up.url_web,
          url_thumbnail: up.url_thumbnail,
        }]).select().single();

        if (fe) throw new Error(fe.message);

        if (keywordsFinal && fd) {
          const kws = keywordsFinal.split(",").map(k => k.trim()).filter(Boolean);
          if (kws.length) await supabase.from("keywords").insert(kws.map(keyword => ({ fotografia_id: fd.id, keyword })));
        }
        okCount++;
      } catch (e) {
        fallidos.push(item);
        errores.push(`"${tituloFinal}": ${e.message}`);
      }
      setUploadProgress(Math.round(((i + 1) / imgFiles.length) * 100));
    }

    setSaving(false);
    setUploadProgress(0);

    const total = imgFiles.length;

    if (okCount > 0) {
      ok(`✅ ${okCount} ${okCount === 1 ? "fotografía guardada" : "fotografías guardadas"}${errores.length ? ` · ${errores.length} con error` : ""}`);
      bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      load(); onRefresh();
      if (okCount === total) {
        setImgFiles([]);
        setUpForm(f => ({ ...f, titulo: "", descripcion: "", keywords: "", fecha_origen: "" }));
      } else {
        setImgFiles(fallidos);
      }
    }

    if (errores.length > 0) {
      const resumen = errores.slice(0, 2).join("; ") + (errores.length > 2 ? ` … +${errores.length - 2}` : "");
      err(`${errores.length} ${errores.length === 1 ? "error" : "errores"}: ${resumen}`);
    }
  };

  const doNewCol = async () => {
    if (!newCol.titulo.trim()) return err("El título es obligatorio");
    setSaving(true); setUploadProgress(0);
    try {
      const up = portadaFile ? await uploadImg(portadaFile, "portadas", setUploadProgress) : null;
      const { error } = await supabase.from("colecciones").insert([{ ...newCol, anio: Number(newCol.anio) || null, portada_url: up?.url || null }]);
      if (error) throw new Error(error.message);
      ok("Colección creada"); setPortadaFile(null);
      bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      setNewCol({ titulo: "", descripcion: "", lugar: "", anio: new Date().getFullYear(), autor: "", edificio: "", tipo: "Evento", derechos: "CC BY 4.0" });
      load(); onRefresh();
    } catch (e) { err(e.message); }
    setSaving(false); setUploadProgress(0);
  };

  const doSaveCol = async () => {
    if (!editCol?.titulo?.trim()) return err("El título es obligatorio");
    setSaving(true); setUploadProgress(0);
    try {
      const up = editPortadaFile ? await uploadImg(editPortadaFile, "portadas", setUploadProgress) : null;
      const upd = { titulo: editCol.titulo, descripcion: editCol.descripcion, lugar: editCol.lugar, anio: Number(editCol.anio) || null, autor: editCol.autor, edificio: editCol.edificio, tipo: editCol.tipo, derechos: editCol.derechos };
      if (up?.url) upd.portada_url = up.url;
      const { error } = await supabase.from("colecciones").update(upd).eq("id", editCol.id);
      if (error) throw new Error(error.message);
      ok("✅ Colección actualizada"); setEditCol(null); setEditPortadaFile(null);
      load(); onRefresh();
    } catch (e) { err(e.message); }
    setSaving(false); setUploadProgress(0);
  };

  const doSaveFoto = async () => {
    if (!editFoto.titulo?.trim() || !editFoto.coleccion_id) return err("Título y colección son obligatorios");
    setSaving(true); setUploadProgress(0);
    try {
      const up = editFotoFile ? await uploadImg(editFotoFile, "fotos", setUploadProgress) : null;
      const { error } = await supabase.from("fotografias").update({
        ...(up ? { url_original: up.url_original, url_web: up.url_web, url_thumbnail: up.url_thumbnail } : {}),
        titulo: editFoto.titulo, autor: editFoto.autor, anio: Number(editFoto.anio) || null,
        lugar: editFoto.lugar, descripcion: editFoto.descripcion, edificio: editFoto.edificio,
        tipo_archivo: editFoto.tipo_archivo, derechos: editFoto.derechos, descargable: editFoto.descargable,
        coleccion_id: Number(editFoto.coleccion_id),
      }).eq("id", editFoto.id);
      if (error) throw new Error(error.message);
      if (editFoto.keywords !== undefined) {
        await supabase.from("keywords").delete().eq("fotografia_id", editFoto.id);
        const kws = String(editFoto.keywords || "").split(",").map(k => k.trim()).filter(Boolean);
        if (kws.length) await supabase.from("keywords").insert(kws.map(keyword => ({ fotografia_id: editFoto.id, keyword })));
      }
      ok("✅ Foto actualizada"); setEditFoto(null); setEditFotoFile(null);
      load(); onRefresh();
    } catch (e) { err(e.message); }
    setSaving(false); setUploadProgress(0);
  };

  const delCol = id => {
    const col = cols.find(c => c.id === id);
    setConfirmDlg({
      title: "Eliminar colección",
      message: `Se eliminará ${col?.titulo ? `"${col.titulo}"` : "la colección"} junto con ${col && (col.fotos_reales || col.total_fotos) ? `sus ${col.fotos_reales || col.total_fotos} fotografías` : "todas sus fotografías"}. Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar colección",
      onConfirm: async () => {
        const { error } = await supabase.from("colecciones").delete().eq("id", id);
        if (error) { err(error.message); } else { ok("Colección eliminada"); load(); onRefresh(); }
      }
    });
  };

  const toggleDl = async foto => {
    const { error } = await supabase.from("fotografias").update({ descargable: !foto.descargable }).eq("id", foto.id);
    if (error) { err(error.message); } else { ok("Permiso actualizado"); load(); onRefresh(); }
  };

  const removeFotoFile = async foto => {
    if (foto.url_original?.startsWith("http") && foto.url_original.includes("/uploads/")) {
      await fetch(UPLOAD_API_URL, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: foto.url_original }) }).catch(() => { });
    } else if (foto.url_original) {
      await supabase.storage.from("imagenes").remove([foto.url_original]).catch(() => { });
    }
  };

  const delFoto = foto => {
    setConfirmDlg({
      title: "Eliminar fotografía",
      message: `Se eliminará ${foto.titulo ? `"${foto.titulo}"` : "esta fotografía"} y su archivo. Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar foto",
      onConfirm: async () => {
        await removeFotoFile(foto);
        const { error } = await supabase.from("fotografias").delete().eq("id", foto.id);
        if (error) { err(error.message); } else { ok("Foto eliminada"); load(); onRefresh(); }
      }
    });
  };

  const norm = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const autoresN = new Set(cols.map(c => c.autor).filter(Boolean)).size;
  const edificiosN = new Set(cols.map(c => c.edificio).filter(Boolean)).size;
  const dlN = fotos.filter(f => f.descargable).length;
  const soloVistaN = fotos.length - dlN;
  const kwSet = new Set();
  fotos.forEach(f => String(f.keywords || "").split(",").forEach(k => { const t = norm(k.trim()); if (t) kwSet.add(t); }));
  const sinKwN = fotos.filter(f => !String(f.keywords || "").trim()).length;
  const colsVaciasN = cols.filter(c => (c.fotos_reales || c.total_fotos || 0) === 0).length;
  const hace30 = Date.now() - 30 * 24 * 3600 * 1000;
  const recientesN = fotos.filter(f => f.creado_en && new Date(f.creado_en).getTime() >= hace30).length;
  const anios = fotos.map(f => Number(f.anio)).filter(Boolean);
  const rangoAnios = anios.length ? (Math.min(...anios) === Math.max(...anios) ? String(anios[0]) : `${Math.min(...anios)}–${Math.max(...anios)}`) : "—";
  const q = norm(fotoQuery.trim());
  const colN = c => c.fotos_reales || c.total_fotos || 0;
  const esSinKw = f => !String(f.keywords || "").trim();

  const fotosFiltradas = (() => {
    const arr = fotos.filter(f =>
      (!q || norm([f.titulo, f.autor, f.anio, f.coleccion_titulo, f.keywords].join(" ")).includes(q)) &&
      (!fotoCol || String(f.coleccion_id) === fotoCol) &&
      (fotoEstado === "all" || (fotoEstado === "dl" && f.descargable) || (fotoEstado === "view" && !f.descargable) || (fotoEstado === "sinkw" && esSinKw(f)))
    );
    if (fotoSort === "titulo") return arr.sort((a, b) => String(a.titulo || "").localeCompare(String(b.titulo || ""), "es"));
    if (fotoSort === "anio") return arr.sort((a, b) => (Number(b.anio) || 0) - (Number(a.anio) || 0));
    return arr;
  })();

  const hayFiltros = !!q || !!fotoCol || fotoEstado !== "all";
  const limpiarFiltros = () => { setFotoQuery(""); setFotoCol(""); setFotoEstado("all"); setFotoLimit(50); };
  const verFotosDe = col => { setFotoQuery(""); setFotoEstado("all"); setFotoLimit(50); setFotoCol(String(col.id)); setTab("fotos"); };

  const colsFiltradas = (() => {
    const qq = norm(colQuery.trim());
    const arr = qq ? cols.filter(c => norm([c.titulo, c.autor, c.lugar, c.edificio, c.tipo, c.anio].join(" ")).includes(qq)) : cols.slice();
    if (colSort === "titulo") return arr.sort((a, b) => String(a.titulo || "").localeCompare(String(b.titulo || ""), "es"));
    if (colSort === "fotos") return arr.sort((a, b) => colN(b) - colN(a));
    return arr.sort((a, b) => (Number(b.anio) || 0) - (Number(a.anio) || 0));
  })();

  const kwCount = {};
  fotos.forEach(f => parseKw(f.keywords).forEach(k => { const key = norm(k); if (!kwCount[key]) kwCount[key] = { label: k, n: 0 }; kwCount[key].n++; }));
  const topKw = Object.values(kwCount).sort((a, b) => b.n - a.n).slice(0, 10).map(x => x.label);

  const esLote = imgFiles.length >= 2;

  const upFaltantes = (() => {
    const arr = [];
    if (imgFiles.length === 0) arr.push("imagen");
    if (!upForm.coleccion_id) arr.push("colección");
    if (esLote) {
      if (imgFiles.some(f => !f.titulo.trim())) arr.push("títulos");
    } else if (imgFiles.length === 1 && !upForm.titulo.trim()) {
      arr.push("título");
    }
    return arr;
  })();

  const dupCol = newCol.titulo.trim() ? cols.find(c => norm(c.titulo) === norm(newCol.titulo.trim())) : null;
  const fotosVisibles = fotosFiltradas.slice(0, fotoLimit);
  const selSet = new Set(selIds);
  const todosSel = fotosVisibles.length > 0 && fotosVisibles.every(f => selSet.has(f.id));
  const todosFiltradosSel = fotosFiltradas.length > 0 && fotosFiltradas.every(f => selSet.has(f.id));

  const bulkDl = async value => {
    const ids = [...selIds];
    const { error } = await supabase.from("fotografias").update({ descargable: value }).in("id", ids);
    if (error) { err(error.message); } else { ok(`${ids.length} ${ids.length === 1 ? "fotografía actualizada" : "fotografías actualizadas"}`); setSelIds([]); load(); onRefresh(); }
  };

  const bulkDel = () => {
    const items = fotos.filter(f => selSet.has(f.id));
    setConfirmDlg({
      title: "Eliminar fotografías",
      message: `Se eliminarán ${items.length} ${items.length === 1 ? "fotografía" : "fotografías"} y sus archivos. Esta acción no se puede deshacer.`,
      confirmLabel: `Eliminar ${items.length}`,
      onConfirm: async () => {
        for (const f of items) await removeFotoFile(f);
        const { error } = await supabase.from("fotografias").delete().in("id", items.map(f => f.id));
        if (error) { err(error.message); } else { ok(`${items.length} ${items.length === 1 ? "fotografía eliminada" : "fotografías eliminadas"}`); setSelIds([]); load(); onRefresh(); }
      }
    });
  };

  const TABS = [
    { id: "stats",  label: "Estadísticas",    icon: "stats"  },
    { id: "upload", label: "Subir Imágenes",  icon: "upload" },
    { id: "newcol", label: "Nueva Colección", icon: "plus"   },
    { id: "cols",   label: "Colecciones",     icon: "cols"   },
    { id: "fotos",  label: "Fotografías",     icon: "photo"  },
  ];
  const TIPOS = ["Evento", "50 Aniversario", "Arquitectura", "Graduación", "Campus", "Laboratorio", "Historia", "Otro"];
  const sel = { ...INP, background: "white" };

  const ProgressBar = () => (saving && uploadProgress > 0 && uploadProgress < 100) ? (
    <div aria-label="Progreso de subida" style={{ flex: "1 1 120px", maxWidth: 220, height: 6, background: "#ebeeff", borderRadius: 3, overflow: "hidden", alignSelf: "center" }}>
      <div style={{ width: `${uploadProgress}%`, height: "100%", background: "linear-gradient(90deg,#1c146d,#679cbc)", transition: "width .2s ease" }} />
    </div>
  ) : null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 900, background: "rgba(10,8,35,.8)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 14 }}>
      <div style={{ background: "white", borderRadius: 16, width: "100%", maxWidth: 920, maxHeight: "93vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 30px 100px rgba(28,20,109,.35)" }}>

        <div style={{ background: "linear-gradient(135deg,#1c146d,#2e2580)", padding: "16px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={LOGO_NAV} alt="ITZ" height="46" style={{ objectFit: "contain", filter: "brightness(10) saturate(0)", opacity: .9 }} />
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 21, color: "white", fontWeight: 600 }}>Panel Administrativo</div>
              <div style={{ fontSize: 11, color: "rgba(235,238,255,.55)" }}>Supabase · PostgreSQL · ITZ Fototeca</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn" onClick={() => { load(); onRefresh(); }} aria-label="Refrescar" style={{ background: "rgba(255,255,255,.1)", color: "white", padding: "8px", borderRadius: 8 }} onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.2)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.1)"}><Icon name="refresh" size={16} /></button>
            <button className="btn" onClick={onClose} aria-label="Cerrar sesión y panel" title="Cerrar sesión" style={{ background: "rgba(193,23,32,.3)", color: "white", padding: "8px", borderRadius: 8 }} onMouseEnter={e => e.currentTarget.style.background = "rgba(193,23,32,.6)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(193,23,32,.3)"}><Icon name="close" size={18} /></button>
          </div>
        </div>

        <div style={{ display: "flex", borderBottom: "2px solid #ebeeff", padding: "0 14px", background: "#f7f8ff", overflowX: "auto", flexShrink: 0 }}>
          {TABS.map(t => (
            <button key={t.id} className="btn" onClick={() => setTab(t.id)}
              style={{ padding: "10px 14px", fontSize: 12, color: tab === t.id ? "#1c146d" : "#7a7590", fontWeight: tab === t.id ? 600 : 400, background: tab === t.id ? "rgba(28,20,109,.06)" : "transparent", borderBottom: tab === t.id ? "2px solid #1c146d" : "2px solid transparent", borderRadius: "8px 8px 0 0", marginBottom: -2, display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", transition: "all 0.2s" }}
              onMouseEnter={e => { if(tab !== t.id) e.currentTarget.style.background = "#eef0f7"; }}
              onMouseLeave={e => { if(tab !== t.id) e.currentTarget.style.background = "transparent"; }}>
              <Icon name={t.icon} size={13} color={tab === t.id ? "#1c146d" : "#7a7590"} /> {t.label}
            </button>
          ))}
        </div>

        <div ref={bodyRef} style={{ flex: 1, overflowY: "auto", padding: 22 }}>

          {tab === "stats" && (
            <div className="fade-in">
              <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, color: "#1c146d", margin: 0, marginBottom: 4 }}>Dashboard</h3>
              <p style={{ fontSize: 13, color: "#7a7590", margin: "0 0 22px" }}>Resumen general de la fototeca en tiempo real</p>
              {stats ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
                    {[
                      { label: "Colecciones", val: stats.colecciones, icon: "cols", bg: "linear-gradient(135deg, #1c146d, #2e2580)", shadow: "rgba(28,20,109,.25)" },
                      { label: "Fotografías", val: stats.fotografias, icon: "photo", bg: "linear-gradient(135deg, #679cbc, #88b4cf)", shadow: "rgba(103,156,188,.25)" },
                      { label: "Descargas Totales", val: stats.descargas, icon: "download", bg: "linear-gradient(135deg, #916c3f, #b08a58)", shadow: "rgba(145,108,63,.25)" }
                    ].map((kpi, i) => (
                      <div key={i} style={{ background: kpi.bg, borderRadius: 16, padding: 24, color: "white", position: "relative", overflow: "hidden", boxShadow: `0 10px 24px ${kpi.shadow}`, transition: "transform 0.2s", cursor: "default" }}
                        onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                        onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                        <div style={{ position: "absolute", right: -10, top: -10, opacity: 0.15 }}><Icon name={kpi.icon} size={100} color="white" /></div>
                        <div style={{ position: "relative", zIndex: 1 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                            <Icon name={kpi.icon} size={20} color="white" />
                            <span style={{ fontSize: 13, fontWeight: 500, letterSpacing: ".05em", textTransform: "uppercase", opacity: 0.9 }}>{kpi.label}</span>
                          </div>
                          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 48, fontWeight: 700, lineHeight: 1 }}>{kpi.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ background: "white", border: "1px solid #ebeeff", borderRadius: 16, padding: 20 }}>
                    <h4 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 20, color: "#1c146d", marginBottom: 16 }}>Resumen de la Fototeca</h4>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 12 }}>
                      {[
                        ["Autores", autoresN, "edit", "#916c3f"], ["Edificios", edificiosN, "grid", "#2e2580"], ["Descargables", dlN, "unlock", "#679cbc"], ["Solo vista", soloVistaN, "lock", "#c11720"], ["Palabras clave", kwSet.size, "key", "#916c3f"], ["Subidas (30d)", recientesN, "upload", "#679cbc"], ["Rango de años", rangoAnios, "calendar", "#1c146d"], ["Sin keywords", sinKwN, "info", "#c11720"], ["Col. vacías", colsVaciasN, "cols", "#c11720"]
                      ].map(([label, val, icon, color]) => (
                        <div key={label} style={{ background: "#f7f8ff", border: "1px solid #ebeeff", borderRadius: 10, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 6, transition: "border-color 0.2s" }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = color}
                          onMouseLeave={e => e.currentTarget.style.borderColor = "#ebeeff"}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <Icon name={icon} size={14} color={color} />
                            <span style={{ fontSize: 10, color: "#7a7590", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".04em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
                          </div>
                          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: typeof val === "string" ? 20 : 26, color, fontWeight: 700, lineHeight: 1 }}>{val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))", gap: 16 }}>{[1, 2, 3].map(i => <div key={i} style={{ height: 140, background: "#f0f2fa", borderRadius: 16, animation: "pulse 1.5s infinite" }} />)}</div>
                  <div style={{ height: 180, background: "#f7f8ff", borderRadius: 16, animation: "pulse 1.5s infinite" }} />
                </div>
              )}
            </div>
          )}

          {tab === "upload" && (
            <div className="fade-in">
              <h3 style={{ fontFamily: SERIF, fontSize: 22, color: "#1c146d", marginBottom: 18 }}>
                {esLote ? `Subir ${imgFiles.length} fotografías` : "Subir nueva fotografía"}
              </h3>
              {cols.length === 0 && (
                <div style={{ marginBottom: 18 }}>
                  <EmptyState title="Primero crea una colección" text="Cada fotografía pertenece a una colección." action={<button className="btn" onClick={() => setTab("newcol")} style={{ ...BTN_PRIMARY, margin: "0 auto", padding: "9px 20px", fontSize: 13 }}><Icon name="plus" size={13} color="white" />Crear colección</button>} />
                </div>
              )}

              <FormSection title="Archivo(s)" hint={esLote ? "Modo lote: cada foto pide título, descripción y palabras clave individuales." : "Una sola foto: los datos se piden en el formulario."}>
                <ZonaCargaMultiple archivos={imgFiles} onChange={handleImgFilesChange} id="img-up-multi" />
              </FormSection>

              {/* Form de la foto (solo en modo 1 foto) */}
              {!esLote && (
                <FormSection title="Datos de la fotografía" hint="Título obligatorio. Descripción y palabras clave opcionales.">
                  <div style={{ display: "grid", gap: 12 }}>
                    <Field label="Título *">
                      <input value={upForm.titulo} onChange={e => setUpForm(f => ({ ...f, titulo: e.target.value }))} style={INP} />
                    </Field>
                    <Field label="Descripción">
                      <textarea value={upForm.descripcion} onChange={e => setUpForm(f => ({ ...f, descripcion: e.target.value }))} rows={3} style={{ ...INP, resize: "vertical" }} />
                    </Field>
                    <Field label="Palabras clave (separadas por coma)">
                      <KwEditor value={upForm.keywords} onChange={v => setUpForm(f => ({ ...f, keywords: v }))} sugerencias={topKw} placeholder="campus, graduación, 50 aniversario" />
                    </Field>
                  </div>
                </FormSection>
              )}

              <FormSection title="Datos compartidos" hint="Se aplican a todas las fotos del lote">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                  <Field label="Colección *"><select value={upForm.coleccion_id} onChange={e => setUpForm(f => ({ ...f, coleccion_id: e.target.value }))} style={sel}><option value="">— Selecciona —</option>{cols.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}</select></Field>
                  <Field label="Autor"><input value={upForm.autor} onChange={e => setUpForm(f => ({ ...f, autor: e.target.value }))} style={INP} /></Field>
                  <Field label="Año"><input type="number" value={upForm.anio} onChange={e => setUpForm(f => ({ ...f, anio: e.target.value }))} style={INP} /></Field>
                </div>
              </FormSection>

              <FormSection title="Origen" hint="Dónde y cuándo se tomó (se aplica a todas las fotos del lote)">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                  <Field label="Lugar"><input value={upForm.lugar} onChange={e => setUpForm(f => ({ ...f, lugar: e.target.value }))} style={INP} /></Field>
                  <Field label="Edificio"><input value={upForm.edificio} onChange={e => setUpForm(f => ({ ...f, edificio: e.target.value }))} style={INP} /></Field>
                  <Field label="Fecha de origen"><input type="date" value={upForm.fecha_origen} onChange={e => setUpForm(f => ({ ...f, fecha_origen: e.target.value }))} style={INP} /></Field>
                  <Field label="Tipo de archivo (fallback)"><select value={upForm.tipo_archivo} onChange={e => setUpForm(f => ({ ...f, tipo_archivo: e.target.value }))} style={sel}>{["TIFF", "JPG", "PNG", "WEBP", "GIF", "BMP", "HEIC"].map(t => <option key={t}>{t}</option>)}</select></Field>
                </div>
              </FormSection>

              <FormSection title="Derechos y descarga">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12, alignItems: "end" }}>
                  <Field label="Derechos de uso"><input value={upForm.derechos} onChange={e => setUpForm(f => ({ ...f, derechos: e.target.value }))} style={INP} /></Field>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, paddingBottom: 9 }}>
                    <input type="checkbox" id="dl-up" checked={upForm.descargable} onChange={e => setUpForm(f => ({ ...f, descargable: e.target.checked }))} style={{ width: 15, height: 15, cursor: "pointer" }} />
                    <label htmlFor="dl-up" style={{ fontSize: 13, color: "#1a1630", cursor: "pointer" }}>Permitir descarga pública (con marca de agua)</label>
                  </div>
                </div>
              </FormSection>

              <div style={{ boxShadow: "0 -4px 12px rgba(0,0,0,.03)", borderRadius: "0 0 12px 12px" }}>
                <ActionBar note={
                  saving && uploadProgress > 0 && uploadProgress < 100
                    ? `Subiendo ${imgFiles.length} ${imgFiles.length === 1 ? "imagen" : "imágenes"}… ${uploadProgress}%`
                    : upFaltantes.length
                      ? `Falta: ${upFaltantes.join(", ")}`
                      : esLote
                        ? `Se guardarán ${imgFiles.length} fotografías con la misma colección y datos compartidos.`
                        : "Todo listo para guardar."
                }>
                  <ProgressBar />
                  <button className="btn" onClick={doUpload} disabled={saving} style={{ ...BTN_PRIMARY, opacity: saving ? .6 : 1 }}>
                    {saving
                      ? <><Spinner small /> {uploadProgress > 0 ? `Guardando ${uploadProgress}%…` : "Guardando…"}</>
                      : <><Icon name="upload" size={14} color="white" /> {esLote ? `Guardar ${imgFiles.length} fotografías` : "Guardar fotografía"}</>}
                  </button>
                </ActionBar>
              </div>
            </div>
          )}

          {tab === "newcol" && (
            <div className="fade-in">
              <h3 style={{ fontFamily: SERIF, fontSize: 22, color: "#1c146d", marginBottom: 18 }}>Crear nueva colección</h3>
              <FormSection title="Portada" hint="Opcional. Es la imagen que representa a la colección en la fototeca.">
                <ZonaCarga archivo={portadaFile} onChange={setPortadaFile} label="Imagen de portada" accept="image/*" id="port-new" />
              </FormSection>
              <FormSection title="Información general">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                  <div style={{ gridColumn: "1/-1" }}>
                    <Field label="Título *"><input value={newCol.titulo} onChange={e => setNewCol(f => ({ ...f, titulo: e.target.value }))} style={INP} /></Field>
                    {dupCol && (
                      <div style={{ marginTop: 8, padding: "8px 12px", background: "rgba(145,108,63,.12)", color: "#916c3f", borderRadius: 8, fontSize: 12, display: "flex", alignItems: "center", gap: 7 }}>
                        <Icon name="info" size={14} color="#916c3f" /> Ya existe una colección con este nombre ({colN(dupCol)} fotos). Revisa que no sea la misma.
                      </div>
                    )}
                  </div>
                  <Field label="Tipo"><select value={newCol.tipo} onChange={e => setNewCol(f => ({ ...f, tipo: e.target.value }))} style={sel}>{TIPOS.map(t => <option key={t}>{t}</option>)}</select></Field>
                  <Field label="Año"><input type="number" value={newCol.anio} onChange={e => setNewCol(f => ({ ...f, anio: e.target.value }))} style={INP} /></Field>
                  <Field label="Autor"><input value={newCol.autor} onChange={e => setNewCol(f => ({ ...f, autor: e.target.value }))} style={INP} /></Field>
                </div>
              </FormSection>
              <FormSection title="Ubicación">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                  <Field label="Lugar"><input value={newCol.lugar} onChange={e => setNewCol(f => ({ ...f, lugar: e.target.value }))} style={INP} /></Field>
                  <Field label="Edificio"><input value={newCol.edificio} onChange={e => setNewCol(f => ({ ...f, edificio: e.target.value }))} style={INP} /></Field>
                </div>
              </FormSection>
              <FormSection title="Descripción y derechos">
                <div style={{ display: "grid", gap: 12 }}>
                  <Field label="Descripción"><textarea value={newCol.descripcion} onChange={e => setNewCol(f => ({ ...f, descripcion: e.target.value }))} rows={3} style={{ ...INP, resize: "vertical" }} /></Field>
                  <Field label="Derechos"><input value={newCol.derechos} onChange={e => setNewCol(f => ({ ...f, derechos: e.target.value }))} style={INP} /></Field>
                </div>
              </FormSection>
              <div style={{ boxShadow: "0 -4px 12px rgba(0,0,0,.03)", borderRadius: "0 0 12px 12px" }}>
                <ActionBar note={saving && uploadProgress > 0 && uploadProgress < 100 ? `Subiendo portada… ${uploadProgress}%` : newCol.titulo.trim() ? "Después de crearla podrás subir fotografías a esta colección." : "Falta: título"}>
                  <ProgressBar />
                  <button className="btn" onClick={doNewCol} disabled={saving} style={{ ...BTN_PRIMARY, opacity: saving ? .6 : 1 }}>
                    {saving ? <Spinner small /> : <Icon name="plus" size={14} color="white" />} {saving ? "Creando…" : "Crear colección"}
                  </button>
                </ActionBar>
              </div>
            </div>
          )}

          {tab === "cols" && (
            <div className="fade-in">
              {editCol ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, gap: 10 }}>
                    <h3 style={{ fontFamily: SERIF, fontSize: 22, color: "#1c146d" }}>Editar: {editCol.titulo}</h3>
                    <button className="btn" onClick={() => { setEditCol(null); setEditPortadaFile(null); }} style={{ color: "#7a7590", background: "transparent", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}><Icon name="x" size={13} /> Cancelar</button>
                  </div>
                  <FormSection title="Portada">
                    <ZonaCarga archivo={editPortadaFile} onChange={setEditPortadaFile} label="Nueva portada (opcional)" accept="image/*" id="port-edit" actual={storageUrl(editCol.portada_url)} actualLabel="Portada actual" />
                  </FormSection>
                  <FormSection title="Información general">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                      <div style={{ gridColumn: "1/-1" }}><Field label="Título"><input value={editCol.titulo || ""} onChange={e => setEditCol(f => ({ ...f, titulo: e.target.value }))} style={INP} /></Field></div>
                      <Field label="Tipo"><select value={editCol.tipo || ""} onChange={e => setEditCol(f => ({ ...f, tipo: e.target.value }))} style={sel}><option value="">— Sin tipo —</option>{[...new Set([editCol.tipo, ...TIPOS].filter(Boolean))].map(t => <option key={t}>{t}</option>)}</select></Field>
                      <Field label="Año"><input type="number" value={editCol.anio || ""} onChange={e => setEditCol(f => ({ ...f, anio: e.target.value }))} style={INP} /></Field>
                      <Field label="Autor"><input value={editCol.autor || ""} onChange={e => setEditCol(f => ({ ...f, autor: e.target.value }))} style={INP} /></Field>
                    </div>
                  </FormSection>
                  <FormSection title="Ubicación">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                      <Field label="Lugar"><input value={editCol.lugar || ""} onChange={e => setEditCol(f => ({ ...f, lugar: e.target.value }))} style={INP} /></Field>
                      <Field label="Edificio"><input value={editCol.edificio || ""} onChange={e => setEditCol(f => ({ ...f, edificio: e.target.value }))} style={INP} /></Field>
                    </div>
                  </FormSection>
                  <FormSection title="Descripción y derechos">
                    <div style={{ display: "grid", gap: 12 }}>
                      <Field label="Descripción"><textarea value={editCol.descripcion || ""} onChange={e => setEditCol(f => ({ ...f, descripcion: e.target.value }))} rows={3} style={{ ...INP, resize: "vertical" }} /></Field>
                      <Field label="Derechos"><input value={editCol.derechos || ""} onChange={e => setEditCol(f => ({ ...f, derechos: e.target.value }))} style={INP} /></Field>
                    </div>
                  </FormSection>
                  <div style={{ boxShadow: "0 -4px 12px rgba(0,0,0,.03)", borderRadius: "0 0 12px 12px" }}>
                    <ActionBar>
                      <ProgressBar />
                      <button className="btn" onClick={doSaveCol} disabled={saving} style={{ ...BTN_PRIMARY, opacity: saving ? .6 : 1 }}>
                        {saving ? <Spinner small /> : <Icon name="save" size={14} color="white" />} {saving ? "Guardando…" : "Guardar cambios"}
                      </button>
                      <button className="btn" onClick={() => { setEditCol(null); setEditPortadaFile(null); }} style={{ background: "#ebeeff", color: "#1c146d", padding: "11px 20px", borderRadius: 10, fontSize: 14 }}>Cancelar</button>
                    </ActionBar>
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                    <h3 style={{ fontFamily: SERIF, fontSize: 22, color: "#1c146d" }}>Colecciones ({colQuery.trim() ? `${colsFiltradas.length} de ${cols.length}` : cols.length})</h3>
                    <button className="btn" onClick={() => setTab("newcol")} style={{ background: "#ebeeff", color: "#1c146d", padding: "7px 14px", borderRadius: 8, fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}><Icon name="plus" size={12} color="#1c146d" />Nueva colección</button>
                  </div>
                  {cols.length > 0 && (
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                      <div style={{ position: "relative", flex: "2 1 220px" }}>
                        <div style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", display: "flex", pointerEvents: "none" }}><Icon name="search" size={15} color="#7a7590" /></div>
                        <input value={colQuery} onChange={e => setColQuery(e.target.value)} placeholder="Buscar por título, autor, lugar, edificio o tipo…" style={{ ...INP, paddingLeft: 34, paddingRight: colQuery ? 34 : 12 }} />
                        {colQuery && <button className="btn" onClick={() => setColQuery("")} aria-label="Limpiar búsqueda" style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "transparent", padding: 4, display: "flex" }}><Icon name="close" size={14} color="#7a7590" /></button>}
                      </div>
                      <select value={colSort} onChange={e => setColSort(e.target.value)} aria-label="Ordenar colecciones" style={{ ...sel, flex: "1 1 160px" }}>
                        <option value="anio">Más recientes primero</option>
                        <option value="titulo">Título (A–Z)</option>
                        <option value="fotos">Más fotografías primero</option>
                      </select>
                    </div>
                  )}
                  {cols.length === 0 && (<EmptyState title="Aún no hay colecciones" text="Crea la primera para empezar a organizar las fotografías." action={<button className="btn" onClick={() => setTab("newcol")} style={{ ...BTN_PRIMARY, margin: "0 auto", padding: "9px 20px", fontSize: 13 }}><Icon name="plus" size={13} color="white" />Crear colección</button>} />)}
                  {cols.length > 0 && colsFiltradas.length === 0 && (<EmptyState title="Sin resultados" text="Ninguna colección coincide con la búsqueda." />)}
                  {colsFiltradas.map(col => {
                    const n = colN(col);
                    return (
                      <div key={col.id} onMouseEnter={e => e.currentTarget.style.backgroundColor = "#f7f8ff"} onMouseLeave={e => e.currentTarget.style.backgroundColor = "white"}
                        style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", padding: "11px 13px", borderRadius: 10, border: "1px solid #ebeeff", marginBottom: 9, backgroundColor: "white", transition: "background-color 0.2s" }}>
                        <div style={{ width: 64, height: 46, borderRadius: 6, overflow: "hidden", flexShrink: 0, background: "#ebeeff", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #e0e4f5" }}>
                          {storageUrl(col.portada_url) ? <img src={storageUrl(col.portada_url)} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Icon name="photo" size={17} color="#7a7590" />}
                        </div>
                        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#1c146d", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{col.titulo}</div>
                          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6, marginTop: 3, fontSize: 11, color: "#7a7590" }}>
                            {col.tipo && <Badge>{col.tipo}</Badge>}
                            {n === 0 ? <Badge color="#c11720">Sin fotos</Badge> : <Badge color="#679cbc">{n} {n === 1 ? "foto" : "fotos"}</Badge>}
                            <span>{[col.anio, col.edificio || col.lugar].filter(Boolean).join(" · ")}</span>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                          <button className="btn" disabled={n === 0} onClick={() => verFotosDe(col)} style={{ background: "#ebeeff", color: "#1c146d", padding: "5px 11px", borderRadius: 6, fontSize: 12, display: "flex", alignItems: "center", gap: 4, opacity: n === 0 ? .45 : 1, cursor: n === 0 ? "default" : "pointer" }}><Icon name="photo" size={11} />Ver fotos</button>
                          <button className="btn" onClick={() => { setEditPortadaFile(null); setEditCol({ ...col }); }} style={{ background: "transparent", color: "#1c146d", padding: "5px 11px", borderRadius: 6, fontSize: 12, display: "flex", alignItems: "center", gap: 4 }} onMouseEnter={e => e.currentTarget.style.background = "#ebeeff"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}><Icon name="edit" size={11} />Editar</button>
                          <button className="btn" onClick={() => delCol(col.id)} style={{ background: "rgba(193,23,32,.08)", color: "#c11720", padding: "5px 11px", borderRadius: 6, fontSize: 12, display: "flex", alignItems: "center", gap: 4 }} onMouseEnter={e => e.currentTarget.style.background = "rgba(193,23,32,.15)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(193,23,32,.08)"}><Icon name="trash" size={11} />Eliminar</button>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {tab === "fotos" && (
            <div className="fade-in">
              {editFoto ? (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, gap: 10 }}>
                    <h3 style={{ fontFamily: SERIF, fontSize: 22, color: "#1c146d" }}>Editar foto</h3>
                    <button className="btn" onClick={() => { setEditFoto(null); setEditFotoFile(null); }} style={{ color: "#7a7590", background: "transparent", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}><Icon name="x" size={13} /> Cancelar</button>
                  </div>
                  <FormSection title="Archivo">
                    <ZonaCarga archivo={editFotoFile} onChange={setEditFotoFile} label="Reemplazar fotografía (opcional)" id="foto-edit" actual={storageUrl(editFoto.url_web || editFoto.url_original)} actualLabel="Fotografía actual" />
                  </FormSection>
                  <FormSection title="Datos principales">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                      <div style={{ gridColumn: "1/-1" }}><Field label="Título *"><input value={editFoto.titulo || ""} onChange={e => setEditFoto(f => ({ ...f, titulo: e.target.value }))} style={INP} /></Field></div>
                      <div style={{ gridColumn: "1/-1" }}><Field label="Colección *"><select value={editFoto.coleccion_id || ""} onChange={e => setEditFoto(f => ({ ...f, coleccion_id: e.target.value }))} style={sel}><option value="">— Selecciona —</option>{cols.map(c => <option key={c.id} value={c.id}>{c.titulo}</option>)}</select></Field></div>
                      <Field label="Autor"><input value={editFoto.autor || ""} onChange={e => setEditFoto(f => ({ ...f, autor: e.target.value }))} style={INP} /></Field>
                      <Field label="Año"><input type="number" value={editFoto.anio || ""} onChange={e => setEditFoto(f => ({ ...f, anio: e.target.value }))} style={INP} /></Field>
                    </div>
                  </FormSection>
                  <FormSection title="Origen">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
                      <Field label="Lugar"><input value={editFoto.lugar || ""} onChange={e => setEditFoto(f => ({ ...f, lugar: e.target.value }))} style={INP} /></Field>
                      <Field label="Edificio"><input value={editFoto.edificio || ""} onChange={e => setEditFoto(f => ({ ...f, edificio: e.target.value }))} style={INP} /></Field>
                      <Field label="Tipo de archivo"><select value={editFoto.tipo_archivo || "JPG"} onChange={e => setEditFoto(f => ({ ...f, tipo_archivo: e.target.value }))} style={sel}>{["TIFF", "JPG", "PNG", "WEBP", "GIF", "BMP", "HEIC"].map(t => <option key={t}>{t}</option>)}</select></Field>
                    </div>
                  </FormSection>
                  <FormSection title="Descripción y búsqueda">
                    <div style={{ display: "grid", gap: 12 }}>
                      <Field label="Descripción"><textarea value={editFoto.descripcion || ""} onChange={e => setEditFoto(f => ({ ...f, descripcion: e.target.value }))} rows={3} style={{ ...INP, resize: "vertical" }} /></Field>
                      <Field label="Palabras clave (separadas por coma)"><KwEditor value={editFoto.keywords || ""} onChange={v => setEditFoto(f => ({ ...f, keywords: v }))} sugerencias={topKw} /></Field>
                    </div>
                  </FormSection>
                  <FormSection title="Derechos y descarga">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12, alignItems: "end" }}>
                      <Field label="Derechos"><input value={editFoto.derechos || ""} onChange={e => setEditFoto(f => ({ ...f, derechos: e.target.value }))} style={INP} /></Field>
                      <div style={{ display: "flex", alignItems: "center", gap: 9, paddingBottom: 9 }}>
                        <input type="checkbox" id="dl-ef" checked={!!editFoto.descargable} onChange={e => setEditFoto(f => ({ ...f, descargable: e.target.checked }))} style={{ width: 15, height: 15, cursor: "pointer" }} />
                        <label htmlFor="dl-ef" style={{ fontSize: 13, color: "#1a1630", cursor: "pointer" }}>Permitir descarga pública</label>
                      </div>
                    </div>
                  </FormSection>
                  <div style={{ boxShadow: "0 -4px 12px rgba(0,0,0,.03)", borderRadius: "0 0 12px 12px" }}>
                    <ActionBar>
                      <ProgressBar />
                      <button className="btn" onClick={doSaveFoto} disabled={saving} style={{ ...BTN_PRIMARY, opacity: saving ? .6 : 1 }}>
                        {saving ? <Spinner small /> : <Icon name="save" size={14} color="white" />} {saving ? "Guardando…" : "Guardar cambios"}
                      </button>
                      <button className="btn" onClick={() => { setEditFoto(null); setEditFotoFile(null); }} style={{ background: "#ebeeff", color: "#1c146d", padding: "11px 20px", borderRadius: 10, fontSize: 14 }}>Cancelar</button>
                    </ActionBar>
                  </div>
                </>
              ) : (
                <>
                  <h3 style={{ fontFamily: SERIF, fontSize: 22, color: "#1c146d", marginBottom: 12 }}>Fotografías ({hayFiltros ? `${fotosFiltradas.length} de ${fotos.length}` : fotos.length})</h3>
                  <div style={{ position: "relative", marginBottom: 10 }}>
                    <div style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", display: "flex", pointerEvents: "none" }}><Icon name="search" size={15} color="#7a7590" /></div>
                    <input value={fotoQuery} onChange={e => { setFotoQuery(e.target.value); setFotoLimit(50); }} placeholder="Buscar por título, autor, año, colección o palabra clave…" style={{ ...INP, paddingLeft: 34, paddingRight: fotoQuery ? 34 : 12 }} />
                    {fotoQuery && <button className="btn" onClick={() => { setFotoQuery(""); setFotoLimit(50); }} aria-label="Limpiar búsqueda" style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "transparent", padding: 4, display: "flex" }}><Icon name="close" size={14} color="#7a7590" /></button>}
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
                    <select value={fotoCol} onChange={e => { setFotoCol(e.target.value); setFotoLimit(50); }} aria-label="Filtrar por colección" style={{ ...sel, flex: "2 1 200px" }}>
                      <option value="">Todas las colecciones</option>
                      {cols.map(c => <option key={c.id} value={String(c.id)}>{c.titulo}</option>)}
                    </select>
                    <select value={fotoEstado} onChange={e => { setFotoEstado(e.target.value); setFotoLimit(50); }} aria-label="Filtrar por estado" style={{ ...sel, flex: "1 1 160px" }}>
                      <option value="all">Todas</option>
                      <option value="dl">Descargables</option>
                      <option value="view">Solo vista</option>
                      <option value="sinkw">Sin palabras clave</option>
                    </select>
                    <select value={fotoSort} onChange={e => setFotoSort(e.target.value)} aria-label="Ordenar fotografías" style={{ ...sel, flex: "1 1 160px" }}>
                      <option value="recientes">Subidas recientemente</option>
                      <option value="titulo">Título (A–Z)</option>
                      <option value="anio">Año (más reciente)</option>
                    </select>
                    {hayFiltros && <button className="btn" onClick={limpiarFiltros} style={{ background: "transparent", color: "#679cbc", fontSize: 12, padding: "0 6px", display: "flex", alignItems: "center", gap: 4 }}><Icon name="x" size={12} color="#679cbc" />Quitar filtros</button>}
                  </div>
                  {fotosVisibles.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "8px 12px", marginBottom: 10, borderRadius: 10, background: selIds.length ? "#ebeeff" : "#f7f8ff", border: "1px solid #ebeeff" }}>
                      <input type="checkbox" id="sel-all" checked={todosSel} onChange={() => setSelIds(todosSel ? [] : fotosVisibles.map(f => f.id))} style={{ width: 15, height: 15, cursor: "pointer" }} />
                      <label htmlFor="sel-all" style={{ fontSize: 12, color: "#1c146d", cursor: "pointer", flex: "1 1 auto" }}>
                        {selIds.length ? `${selIds.length} ${selIds.length === 1 ? "seleccionada" : "seleccionadas"}` : `Seleccionar las ${fotosVisibles.length} visibles`}
                      </label>
                      {fotosFiltradas.length > fotosVisibles.length && !todosFiltradosSel && (
                        <button className="btn" onClick={() => setSelIds(fotosFiltradas.map(f => f.id))} style={{ background: "white", color: "#1c146d", border: "1px solid #ebeeff", padding: "5px 10px", borderRadius: 6, fontSize: 11 }}>Seleccionar las {fotosFiltradas.length} filtradas</button>
                      )}
                      {selIds.length > 0 && (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button className="btn" onClick={() => bulkDl(true)} style={{ background: "white", color: "#679cbc", padding: "5px 10px", borderRadius: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}><Icon name="unlock" size={11} />Permitir descarga</button>
                          <button className="btn" onClick={() => bulkDl(false)} style={{ background: "white", color: "#c11720", padding: "5px 10px", borderRadius: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}><Icon name="lock" size={11} />Solo vista</button>
                          <button className="btn" onClick={bulkDel} style={{ background: "#c11720", color: "white", padding: "5px 10px", borderRadius: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}><Icon name="trash" size={11} color="white" />Eliminar</button>
                          <button className="btn" onClick={() => setSelIds([])} style={{ background: "transparent", color: "#7a7590", padding: "5px 8px", fontSize: 11 }}>Cancelar</button>
                        </div>
                      )}
                    </div>
                  )}
                  {fotosFiltradas.length === 0 && (
                    fotos.length === 0
                      ? <EmptyState title="Aún no hay fotografías" text="Sube la primera para verla aquí." action={<button className="btn" onClick={() => setTab("upload")} style={{ ...BTN_PRIMARY, margin: "0 auto", padding: "9px 20px", fontSize: 13 }}><Icon name="upload" size={13} color="white" />Subir fotografía</button>} />
                      : <EmptyState title="Sin resultados" text="Ninguna fotografía coincide con la búsqueda o los filtros." action={<button className="btn" onClick={limpiarFiltros} style={{ background: "#ebeeff", color: "#1c146d", padding: "8px 18px", borderRadius: 8, fontSize: 13 }}>Quitar filtros</button>} />
                  )}
                  {fotosVisibles.map(foto => {
                    const kws = parseKw(foto.keywords);
                    const marcada = selSet.has(foto.id);
                    const thumb = storageUrl(foto.url_thumbnail || foto.url_web || foto.url_original);
                    return (
                      <div key={foto.id}
                        onMouseEnter={e => { if (!marcada) e.currentTarget.style.backgroundColor = "#f7f8ff"; }}
                        onMouseLeave={e => { if (!marcada) e.currentTarget.style.backgroundColor = "white"; }}
                        style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", padding: "10px 12px", borderRadius: 10, border: "1px solid " + (marcada ? "#1c146d" : "#ebeeff"), background: marcada ? "rgba(28,20,109,.04)" : "white", marginBottom: 8, transition: "all 0.2s" }}>
                        <input type="checkbox" checked={marcada} onChange={() => setSelIds(s => marcada ? s.filter(id => id !== foto.id) : [...s, foto.id])} aria-label={`Seleccionar ${foto.titulo || "fotografía"}`} style={{ width: 15, height: 15, flexShrink: 0, cursor: "pointer" }} />
                        <div style={{ width: 56, height: 42, borderRadius: 6, overflow: "hidden", flexShrink: 0, background: "#ebeeff", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #e0e4f5" }}>
                          {thumb ? <img src={thumb} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Icon name="photo" size={16} color="#7a7590" />}
                        </div>
                        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13, color: "#1c146d", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{foto.titulo}</div>
                          <div style={{ fontSize: 11, color: "#7a7590", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{[foto.autor, foto.anio, foto.coleccion_titulo].filter(Boolean).join(" · ")}</div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 5 }}>
                            {kws.length === 0 ? <Badge color="#916c3f">Sin palabras clave</Badge> : <>
                              {kws.slice(0, 3).map(k => <span key={k} style={{ background: "#ebeeff", color: "#1c146d", fontSize: 10, padding: "1px 8px", borderRadius: 10 }}>{k}</span>)}
                              {kws.length > 3 && <span style={{ fontSize: 10, color: "#7a7590", alignSelf: "center" }}>+{kws.length - 3}</span>}
                            </>}
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                          <button className="btn" onClick={() => { setEditFotoFile(null); setEditFoto({ ...foto, keywords: foto.keywords || "" }); }} onMouseEnter={e => e.currentTarget.style.background = "#ebeeff"} onMouseLeave={e => e.currentTarget.style.background = "transparent"} style={{ background: "transparent", color: "#1c146d", padding: "5px 9px", borderRadius: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}><Icon name="edit" size={11} />Editar</button>
                          <button className="btn" onClick={() => toggleDl(foto)} title={foto.descargable ? "Clic para dejar solo vista" : "Clic para permitir descarga"} style={{ background: foto.descargable ? "rgba(103,156,188,.1)" : "rgba(193,23,32,.08)", color: foto.descargable ? "#679cbc" : "#c11720", padding: "5px 9px", borderRadius: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                            <Icon name={foto.descargable ? "unlock" : "lock"} size={11} />{foto.descargable ? "Descargable" : "Solo vista"}
                          </button>
                          <button className="btn" onClick={() => delFoto(foto)} aria-label={`Eliminar ${foto.titulo || "fotografía"}`} onMouseEnter={e => e.currentTarget.style.background = "rgba(193,23,32,.15)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(193,23,32,.08)"} style={{ background: "rgba(193,23,32,.08)", color: "#c11720", padding: "6px", borderRadius: 6, display: "flex" }}><Icon name="trash" size={13} /></button>
                        </div>
                      </div>
                    );
                  })}
                  {fotosFiltradas.length > fotoLimit && (
                    <button className="btn" onClick={() => setFotoLimit(l => l + 50)} style={{ width: "100%", background: "#ebeeff", color: "#1c146d", padding: 11, borderRadius: 10, fontSize: 13, marginTop: 6 }}>Cargar más ({fotosFiltradas.length - fotoLimit} restantes)</button>
                  )}
                </>
              )}
            </div>
          )}

        </div>
      </div>
      {confirmDlg && <ConfirmDialog {...confirmDlg} onCancel={() => setConfirmDlg(null)} />}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <style>{`@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:.4 } }`}</style>
    </div>
  );
}