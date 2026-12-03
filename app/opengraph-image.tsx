import { ImageResponse } from "next/og";

export const alt = "InSIGHT Management Group — Walmart & Sam’s Club broker in Bentonville, AR";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Default Open Graph / Twitter image, generated at build time.
 * Navy background, mono eyebrow, the locked tagline, and the contact line.
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#133051",
          color: "#fff",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#f4c542" }}>
          [ WALMART + SAM&apos;S CLUB BROKER — BENTONVILLE, AR ]
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          <span>Your product.</span>
          <span style={{ color: "#3d7bff" }}>Their shelves.</span>
          <span>Our people.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#b8c8de" }}>
          <span style={{ fontWeight: 700, color: "#fff" }}>InSIGHT Management Group</span>
          <span>insight-mg.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
