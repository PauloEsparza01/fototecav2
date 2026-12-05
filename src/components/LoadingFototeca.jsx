import { LOGO_BIG } from "../assets/logos";

export default function LoadingFototeca({ mensaje = "Preparando la fototeca…" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={mensaje}
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        padding: 40,
        textAlign: "center",
      }}
    >
      <div style={{ position: "relative", width: 96, height: 96 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "3px solid #ebeeff",
            borderTopColor: "#1c146d",
            animation: "spin 1s linear infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 10,
            borderRadius: "50%",
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 18px rgba(28,20,109,.12)",
          }}
        >
          <img
            src={LOGO_BIG}
            alt="ITZ"
            height="46"
            style={{ objectFit: "contain", display: "block" }}
          />
        </div>
      </div>

      <div>
        <div
          style={{
            fontFamily: "'Cormorant Garamond',serif",
            fontSize: 22,
            color: "#1c146d",
            fontWeight: 600,
            marginBottom: 6,
          }}
        >
          {mensaje}
        </div>
        <div
          style={{
            fontSize: 12,
            color: "#7a7590",
            letterSpacing: ".08em",
            textTransform: "uppercase",
          }}
        >
          Fototeca Digital · ITZ
        </div>
      </div>

      <div
        style={{
          width: 160,
          height: 3,
          borderRadius: 2,
          background: "#ebeeff",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            height: "100%",
            width: "40%",
            background: "linear-gradient(90deg,#1c146d,#679cbc)",
            borderRadius: 2,
            animation: "loadingBar 1.4s ease-in-out infinite",
          }}
        />
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes loadingBar {
          0%   { left: -40%; }
          50%  { left: 30%;  }
          100% { left: 100%; }
        }
      `}</style>
    </div>
  );
}