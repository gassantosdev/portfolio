import { ImageResponse } from "next/og";
import { brandColors, brandMarkDataUri } from "@/lib/brand";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  // ImageResponse não lê classes: o estilo aqui precisa ser inline.
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // Fundo claro: a metade escura do símbolo some numa aba escura.
          background: brandColors["bg-primary"],
          borderRadius: 6,
        }}
      >
        <img src={brandMarkDataUri()} width={30} height={15} alt="" />
      </div>
    ),
    { ...size }
  );
}
