import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file));

/** Link preview card: title on the left, a product capture running off the right edge. */
export function ogCard({ title, detail, image }: { title: string; detail: string; image: string }) {
  const png = read(path.join("public", image));
  const shot = `data:image/png;base64,${png.toString("base64")}`;
  // Width and height sit at fixed offsets in a PNG header.
  const height = Math.round((1100 * png.readUInt32BE(20)) / png.readUInt32BE(16));
  const mark = `data:image/svg+xml;base64,${read("src/app/icon.svg").toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          background: "linear-gradient(115deg, #090b0c 45%, #0e2a1d)",
          color: "#f0f2f1",
          fontFamily: "Geist",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 730,
            top: 90,
            width: 700,
            height: 600,
            borderRadius: 18,
            border: "1px solid #3a4245",
            background: "#1e1e1e",
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img src={shot} width={1100} height={height} style={{ flexShrink: 0 }} />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 690,
            height: "100%",
            padding: "60px 0 60px 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, letterSpacing: "-0.03em" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={mark} width={52} height={52} />
            Stormlog
          </div>
          <div style={{ display: "flex", fontSize: title.length > 60 ? 54 : 66, lineHeight: 1.08, letterSpacing: "-0.04em" }}>{title}</div>
          <div style={{ display: "flex", fontSize: 26, color: "#a9b1b5" }}>{detail}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Geist", data: read("src/app/fonts/Geist-Medium.ttf"), weight: 500 }] }
  );
}
