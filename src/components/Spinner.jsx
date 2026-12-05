export default function Spinner({ small }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: small ? 0 : "60px",
      }}
    >
      <div
        style={{
          width: small ? 18 : 34,
          height: small ? 18 : 34,
          border: "3px solid #ebeeff",
          borderTopColor: "#1c146d",
          borderRadius: "50%",
          animation: "spin .8s linear infinite",
        }}
      />
    </div>
  );
}