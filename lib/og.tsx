import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_PATH } from "@/components/Mark";

export const ogSize = { width: 1200, height: 630 };
export const ogAlt = "Tunu Doley, tech entrepreneur: I latch onto hard problems and don't let go. A glossy mass of black liquid reaching out with tendrils.";

const asset = (p: string) => readFile(join(process.cwd(), "assets", p));

const PAPER = "#060607";
const INK = "#eceae4";

/**
 * Shared social card for Open Graph and X/Twitter. The creature is a capture of the real WebGL
 * hero, since this renderer can't run shaders.
 */
export async function renderOgImage() {
  const [photo, anton, serifItalic] = await Promise.all([
    asset("og-creature.jpg"),
    asset("fonts/Anton-Regular.ttf"),
    asset("fonts/InstrumentSerif-Italic.ttf"),
  ]);
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const small = { fontFamily: "sans-serif", fontSize: 16, letterSpacing: 4, color: "rgba(236,234,228,0.55)" };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER, color: INK, fontFamily: "Anton" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={600} height={600} style={{ position: "absolute", right: -10, top: 15 }} />

        <div style={{ position: "absolute", left: 64, top: 160, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 178, lineHeight: 0.9 }}>TUNU</span>
          <span style={{ fontSize: 178, lineHeight: 0.9 }}>DOLEY</span>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontSize: 40, lineHeight: 1.12 }}>
            <span>I LATCH ONTO HARD PROBLEMS</span>
            <div style={{ display: "flex", alignItems: "baseline" }}>
              AND&nbsp;<span style={{ fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: 49 }}>don’t</span>&nbsp;LET GO.
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", left: 64, top: 52, display: "flex", alignItems: "center" }}>
          <svg width="66" height="66" viewBox="0 0 64 64">
            <path d={MARK_PATH} fill={INK} />
          </svg>
          <span style={{ ...small, marginLeft: 20 }}>TECH ENTREPRENEUR</span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Anton", data: anton, style: "normal", weight: 400 },
        { name: "Instrument Serif", data: serifItalic, style: "italic", weight: 400 },
      ],
    },
  );
}
