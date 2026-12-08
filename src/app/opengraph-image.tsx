/**
 * opengraph-image.tsx → /opengraph-image (1200×630)
 * Generated social-share card in the light iridescent style (no image files needed).
 */

import { ImageResponse } from "next/og";
import { profile } from "@/data/resume";

export const alt = `${profile.name} — ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "linear-gradient(135deg, #F8FAFC 0%, #E0F2FE 45%, #EDE9FE 100%)",
        color: "#0F172A",
      }}
    >
      <div style={{ fontSize: 26, letterSpacing: 6, color: "#3B82F6", fontWeight: 700 }}>PORTFOLIO</div>
      <div style={{ fontSize: 88, fontWeight: 800, marginTop: 18 }}>{profile.name}</div>
      <div style={{ fontSize: 34, marginTop: 18, color: "#334155", maxWidth: 1000 }}>{profile.title}</div>
      <div
        style={{
          marginTop: 40,
          height: 8,
          width: 360,
          borderRadius: 8,
          background: "linear-gradient(90deg, #3B82F6, #06B6D4, #8B5CF6)",
        }}
      />
    </div>,
    size,
  );
}
