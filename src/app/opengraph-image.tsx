import { ImageResponse } from "next/og";

export const alt = "Frontend Engineering Mastery — Build things. Understand why.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#f7f7f3",
        color: "#202733",
        padding: 72,
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, color: "#284ec7", fontWeight: 700 }}>
        FRONTEND ENGINEERING MASTERY
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 84,
          lineHeight: 1.08,
          fontWeight: 700,
        }}
      >
        <div>Build things.</div>
        <div style={{ color: "#284ec7" }}>Understand why.</div>
      </div>
      <div style={{ display: "flex", fontSize: 27 }}>
        Handbook · Roadmap · Coding lab · Interviews
      </div>
    </div>,
    size,
  );
}
