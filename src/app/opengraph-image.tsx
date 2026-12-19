import { ImageResponse } from "next/og";

export const alt = "Suman Sorav — Data Engineering & Analytics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#09090b", color: "#fafafa", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", width: "84%", height: "76%", flexDirection: "column", justifyContent: "space-between", padding: 48, border: "1px solid #27272a", borderRadius: 18, background: "linear-gradient(145deg,#12151a,#0c100e)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#34d399", fontSize: 24 }}>suman<span style={{ color: "#fafafa" }}>.</span><span style={{ marginLeft: 18, color: "#a1a1aa", fontSize: 15 }}>DATA ENGINEERING · ANALYTICS</span></div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 66, fontWeight: 700, letterSpacing: -4 }}>Suman Sorav</div>
          <div style={{ marginTop: 16, color: "#a1a1aa", fontSize: 25 }}>Building data pipelines that make insight possible.</div>
        </div>
        <div style={{ color: "#71717a", fontSize: 17 }}>Python · SQL · PostgreSQL · Data Quality</div>
      </div>
    </div>,
    size,
  );
}
