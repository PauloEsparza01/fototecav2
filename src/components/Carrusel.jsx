import { useCallback, useEffect, useRef, useState } from "react";
import { CARRUSEL } from "../data/constants";
import Icon from "./Icon";

export default function Carrusel() {
  const [idx, setIdx] = useState(0);
  const [startX, setStartX] = useState(0);
  const timer = useRef(null);
  const next = useCallback(() => setIdx(i => (i + 1) % CARRUSEL.length), []);
  const prev = () => setIdx(i => (i - 1 + CARRUSEL.length) % CARRUSEL.length);
  const reset = () => { clearInterval(timer.current); timer.current = setInterval(next, 5500); };

  useEffect(() => {
    timer.current = setInterval(next, 5500);
    return () => clearInterval(timer.current);
  }, [next]);

  const slide = CARRUSEL[idx];

  return (
    <div style={{ position: "relative", height: "clamp(180px,28vw,400px)", overflow: "hidden", background: "#1c146d" }}
      onTouchStart={e => setStartX(e.touches[0].clientX)}
      onTouchEnd={e => { const d = startX - e.changedTouches[0].clientX; if (Math.abs(d) > 50) { d > 0 ? next() : prev(); reset(); } }}>
      <div key={idx} style={{ position: "absolute", inset: 0, animation: "fadeIn .7s ease" }}>
        <img src={slide.src} alt={slide.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => e.target.style.display = "none"} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(28,20,109,.8),rgba(46,37,128,.6),rgba(103,156,188,.4))", zIndex: 0 }} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(10,8,35,.75) 0%,rgba(10,8,35,.2) 60%,transparent 100%)", zIndex: 1 }} />
      <div style={{ position: "absolute", bottom: 42, left: 0, right: 0, textAlign: "center", padding: "0 20px", zIndex: 2 }}>
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(16px,2.5vw,32px)", color: "white", fontWeight: 700, textShadow: "0 2px 12px rgba(0,0,0,.6)" }}>{slide.titulo}</div>
        <div style={{ fontSize: "clamp(11px,1.1vw,14px)", color: "rgba(255,255,255,.75)", marginTop: 6 }}>{slide.sub}</div>
      </div>
      {[["chevL", prev, "left"], ["chevR", next, "right"]].map(([icon, fn, side]) => (
        <button key={icon} className="btn" onClick={() => { fn(); reset(); }} style={{ position: "absolute", [side]: 14, top: "50%", transform: "translateY(-50%)", zIndex: 3, background: "rgba(255,255,255,.18)", backdropFilter: "blur(8px)", color: "white", padding: "9px", borderRadius: "50%", display: "flex" }}>
          <Icon name={icon} size={20} />
        </button>
      ))}
      <div style={{ position: "absolute", bottom: 14, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 6, zIndex: 3 }}>
        {CARRUSEL.map((_, i) => (
          <button key={i} className="btn" onClick={() => { setIdx(i); reset(); }} style={{ width: i === idx ? 20 : 6, height: 6, borderRadius: 3, background: i === idx ? "white" : "rgba(255,255,255,.38)", padding: 0, transition: "all .3s" }} />
        ))}
      </div>
    </div>
  );
}