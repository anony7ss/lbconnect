import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";

export const size = { width: 1200, height: 630 };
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
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#FFFFFF",
          color: "#0A0A0A",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: 22, color: "#5A5A62", fontWeight: 600 }}>
            <span style={{ width: 12, height: 12, borderRadius: 999, background: "#0A83CD" }} />
            <span>{`PORTO ALEGRE · DESDE ${brand.foundedYear}`}</span>
          </div>
          <span style={{ fontSize: 20, color: "#0870B2", fontWeight: 700 }}>AV. ASSIS BRASIL, 3982</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 98, fontWeight: 800, letterSpacing: "-0.055em", lineHeight: 0.94 }}>
            {brand.name}
          </div>
          <div style={{ fontSize: 32, color: "#5A5A62", maxWidth: 820, lineHeight: 1.35 }}>
            {`${brand.slogan} iPhones novos, seminovos selecionados e assistência técnica.`}
          </div>
        </div>

        <div style={{ width: "100%", height: 3, background: "linear-gradient(90deg, #0A0A0A 0%, #0A83CD 40%, #F5F5F7 100%)" }} />
      </div>
    ),
    { ...size },
  );
}
