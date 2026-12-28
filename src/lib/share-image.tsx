import { readFontFile } from "@/lib/font-assets";
import { ImageResponse } from "next/og";
import { isHex, legible } from "@/lib/color";
import { LOOKS, type LookId } from "@/lib/looks";

export const SHARE_SIZE = { width: 1200, height: 630 };

// Fonts come from the @fontsource packages (font-assets.ts), never from a
// src/app/fonts/ folder — that folder never existed and silently disabled
// the branded share images.
const font = (file: string) => readFontFile(file).catch(() => null);

/** The picture chat apps and social sites show next to a link. */
export async function shareImage({
  lines,
  caption,
  look,
  accent,
}: {
  /** Set as large as they'll fit, with the accent dot after the last one. */
  lines: string[];
  caption: string;
  look: LookId;
  accent?: string | null;
}) {
  const [heavy, medium] = await Promise.all([
    font("mona-sans-800.woff"),
    font("mona-sans-500.woff"),
  ]);
  const hasFonts = Boolean(heavy && medium);
  const { bg, ink, band, accent: standard } = LOOKS[look];
  const dot = legible(isHex(accent) ? accent : standard, bg, 3);
  const longest = Math.max(...lines.map((line) => line.length), 1);
  const size = Math.min(210, 1010 / (longest * 0.6), 430 / lines.length);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: bg,
        color: ink,
        ...(hasFonts ? { fontFamily: "Mona" } : {}),
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 72px",
        }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              fontSize: size,
              fontWeight: hasFonts ? 800 : 700,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
            }}
          >
            {line}
            {i === lines.length - 1 && <span style={{ color: dot }}>.</span>}
          </div>
        ))}
        {caption && (
          <div style={{ marginTop: 34, fontSize: 40, fontWeight: hasFonts ? 500 : 400 }}>
            {caption}
          </div>
        )}
      </div>
      <div style={{ height: 56, background: band }} />
    </div>,
    {
      ...SHARE_SIZE,
      ...(heavy && medium
        ? {
            fonts: [
              { name: "Mona", data: heavy, weight: 800 },
              { name: "Mona", data: medium, weight: 500 },
            ],
          }
        : {}),
    },
  );
}
