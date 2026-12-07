import { ImageResponse } from "next/og";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

export const alt = `${PORTFOLIO_CONFIG.displayName} — Portfolio`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "#171b19",
          color: "#f4f1e9",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "12px",
              border: "2px solid #b1e8ca",
              background: "#25372b",
              color: "#b1e8ca",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            {PORTFOLIO_CONFIG.initials}
          </div>
          <span style={{ color: "#b1e8ca", fontSize: "22px", fontWeight: 600 }}>
            Personal Portfolio
          </span>
        </div>
        <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.1 }}>
          {PORTFOLIO_CONFIG.displayName}
        </div>
        <div
          style={{
            marginTop: "20px",
            fontSize: "28px",
            color: "#c1cbbf",
            maxWidth: "960px",
          }}
        >
          {PORTFOLIO_CONFIG.headline}
        </div>
      </div>
    ),
    { ...size }
  );
}
