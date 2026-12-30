import { ImageResponse } from "next/og";
import { brandColors, brandMarkDataUri } from "@/lib/brand";
import { heroContent, siteConfig } from "@/lib/content";

export const runtime = "edge";
export const alt = `${siteConfig.name} — ${heroContent.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  // ImageResponse não lê classes: o estilo aqui precisa ser inline.
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 60px",
          background: brandColors["bg-primary"],
          color: brandColors["text-primary"],
          textAlign: "center",
        }}
      >
        <img src={brandMarkDataUri()} width={420} height={211} alt="" />
        <div style={{ marginTop: 56, fontSize: 72, letterSpacing: "-0.045em" }}>
          {siteConfig.name}
        </div>
        <div style={{ marginTop: 16, fontSize: 34, color: brandColors["text-secondary"] }}>
          {heroContent.tagline}
        </div>
      </div>
    ),
    { ...size }
  );
}
