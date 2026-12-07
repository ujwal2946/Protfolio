import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#171b19",
          border: "2px solid #b1e8ca",
          borderRadius: 8,
          color: "#b1e8ca",
          fontSize: 14,
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        US
      </div>
    ),
    { ...size }
  );
}
