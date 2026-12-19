import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", borderRadius: 14, color: "#04150d", background: "#34d399", fontFamily: "sans-serif", fontSize: 38, fontWeight: 700, letterSpacing: -3 }}>
      s.
    </div>,
    size,
  );
}
