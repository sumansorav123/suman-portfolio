"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Portfolio global rendering error.", error.digest ?? error.name); }, [error]);
  return (
    <html lang="en">
      <body style={{ minHeight: "100vh", margin: 0, display: "grid", placeItems: "center", padding: 24, color: "#fafafa", background: "#09090b", fontFamily: "Arial, sans-serif" }}>
        <main style={{ maxWidth: 620 }}>
          <p style={{ color: "#34d399", fontSize: 12, letterSpacing: 2 }}>PORTFOLIO · ERROR</p>
          <h1 style={{ fontSize: 40, letterSpacing: -2 }}>Something went wrong.</h1>
          <p style={{ color: "#a1a1aa", lineHeight: 1.7 }}>The page could not be rendered. Please try again or return to the homepage.</p>
          <button type="button" onClick={() => reset()} style={{ padding: "11px 16px", border: 0, borderRadius: 6, color: "#04150d", background: "#34d399", fontWeight: 600, cursor: "pointer" }}>Try again</button>
        </main>
      </body>
    </html>
  );
}
