import { ImageResponse } from "next/og";
import { MARK_PATH } from "@/components/Mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#060607" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path transform="translate(8 8) scale(0.75)" d={MARK_PATH} fill="#eceae4" />
        </svg>
      </div>
    ),
    size,
  );
}
