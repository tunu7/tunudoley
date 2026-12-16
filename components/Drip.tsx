/*
 * The edge where one section melts into the next. Sits on top of the section below, filled with
 * the colour of the section above.
 */
const DRIPS: [x: number, width: number, length: number][] = [
  [60, 34, 70], [190, 22, 38], [300, 46, 118], [430, 26, 56], [540, 38, 92], [650, 20, 34],
  [745, 52, 132], [880, 28, 64], [985, 40, 104], [1110, 22, 44], [1215, 48, 122], [1355, 30, 72],
];

const BASE = 14;
const PATH = (() => {
  let d = `M0 0H1440V${BASE}`;
  for (const [x, w, len] of [...DRIPS].reverse()) {
    const r = w / 2, neck = r * 0.62, tip = BASE + len - r;
    d += `H${x + r + 30}C${x + r} ${BASE} ${x + neck} ${BASE + 8} ${x + neck} ${BASE + 34}`;
    d += `C${x + neck} ${tip - r} ${x + r} ${tip - r} ${x + r} ${tip}`;
    d += `A${r} ${r} 0 0 1 ${x - r} ${tip}`;
    d += `C${x - r} ${tip - r} ${x - neck} ${tip - r} ${x - neck} ${BASE + 34}`;
    d += `C${x - neck} ${BASE + 8} ${x - r} ${BASE} ${x - r - 30} ${BASE}`;
  }
  return d + "H0Z";
})();

export function Drip({ from }: { from: "black" | "bone" }) {
  return (
    <svg
      aria-hidden="true"
      className={`drip ${from === "black" ? "text-paper" : "text-ink"}`}
      viewBox="0 0 1440 160"
      preserveAspectRatio="xMidYMin slice"
    >
      <path d={PATH} fill="currentColor" />
    </svg>
  );
}
