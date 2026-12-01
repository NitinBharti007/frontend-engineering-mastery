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
        background: "#faf9f5",
        color: "#151b27",
        padding: "56px 64px",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 22,
          fontWeight: 700,
          color: "#2255ce",
        }}
      >
        <div style={{ display: "flex", width: 28, height: 4, background: "#2255ce" }} />
        THE FRONTEND HANDBOOK
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 754, gap: 18 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 64,
              lineHeight: 1.08,
              fontWeight: 700,
              letterSpacing: -2,
            }}
          >
            <div>Frontend Engineering</div>
            <div style={{ color: "#2255ce" }}>Mastery</div>
          </div>
          <div style={{ display: "flex", fontSize: 31, color: "#515b6b" }}>
            Build things. Understand why.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            width: 248,
            height: 248,
            borderRadius: 38,
            background: "#2255ce",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width="184"
            height="184"
            viewBox="0 0 28 28"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 6H5v16h5m8-16h5v16h-5M16 8l-4 12" />
            <circle cx="23" cy="5" r="2.2" fill="#ffffff" stroke="none" />
          </svg>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #d8dce3",
          paddingTop: 24,
          fontSize: 24,
          color: "#515b6b",
        }}
      >
        <div style={{ display: "flex" }}>Handbook · Interactive examples · Roadmap</div>
        <div style={{ display: "flex", color: "#2255ce", fontWeight: 700 }}>Learn by doing.</div>
      </div>
    </div>,
    size,
  );
}
