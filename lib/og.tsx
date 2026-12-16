import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogAlt = "Tunu Doley: I build AI that actually works. An exploded stack of layers with clouds seen from orbit, code, a neural network and a chip.";

const asset = (p: string) => readFile(join(process.cwd(), "assets", p));

const PAPER = "#f2f0eb";
const INK = "#1a1916";

/**
 * Shared social card for Open Graph and X/Twitter: the homepage's exploded stack (a capture of
 * the real thing, since this renderer has no 3D transforms) beside the name. The stack and the
 * name sit inside the central 630×630 square, which is what most phone chat apps show.
 */
export async function renderOgImage() {
  const [photo, serif, serifItalic] = await Promise.all([
    asset("og-stack.jpg"),
    asset("fonts/InstrumentSerif-Regular.ttf"),
    asset("fonts/InstrumentSerif-Italic.ttf"),
  ]);
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const mono = { fontFamily: "sans-serif", fontSize: 17, letterSpacing: 4, color: "rgba(26,25,22,0.55)" };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER, color: INK, fontFamily: "Instrument Serif" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={342} height={440} style={{ position: "absolute", left: 280, top: 95 }} />

        <div style={{ position: "absolute", left: 632, top: 168, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 118, lineHeight: 0.84, letterSpacing: -1 }}>TUNU</span>
          <span style={{ fontSize: 118, lineHeight: 0.84, letterSpacing: -1 }}>DOLEY</span>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontSize: 39, lineHeight: 1.05 }}>
            <span>I build AI that</span>
            <span>
              <span style={{ fontStyle: "italic" }}>actually</span>&nbsp;works.
            </span>
          </div>
        </div>

        {/* Margins: wordmark, URL and the line */}
        <div style={{ position: "absolute", left: 56, top: 48, display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 38, lineHeight: 1 }}>Tunu Doley</span>
          <span style={{ ...mono, fontSize: 13, marginTop: 8 }}>TECH ENTREPRENEUR</span>
        </div>
        <span style={{ ...mono, position: "absolute", right: 56, top: 58 }}>TUNUDOLEY.IN</span>
        <span style={{ ...mono, position: "absolute", right: 56, bottom: 52 }}>BUILDING IN AI · INDIA</span>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "Instrument Serif", data: serifItalic, style: "italic", weight: 400 },
      ],
    },
  );
}
