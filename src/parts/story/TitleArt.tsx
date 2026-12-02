import styles from "./TitleArt.module.css";

/**
 * Title artwork (Figma "TITLE PAGE", 1672 × 941): a hospital slab seen in isometric view that casts a long black
 * shadow over the page. Redrawn as SVG; the whole drawing is scaled by `--zoom` (set while scrolling, see StoryTone)
 * around a point inside the shadow, so the reader zooms into the shadow until the screen is black.
 */

/** Face of the slab, in the face's own units (x right, y down); the group below shears it into the isometric view. */
const FACE_W = 277;
const FACE_H = 323;
const COLS = 8;
const ROWS = 4;
const WIN_W = 15.3;
const WIN_H = 31;
const WIN_X0 = 19.7; // left edge of the first window
const WIN_Y0 = 101; //  top edge of the first row
const WIN_DX = 31;
const WIN_DY = 51.7;
/** The face's top edge falls 131 over 277: tan of the isometric angle. */
const SLOPE = 0.4735;

const TITLE_LINES = ["Women’s Health", "in the Blind Spot", "of Medical Care"];

const windows = Array.from({ length: ROWS * COLS }, (_, i) => ({
  x: WIN_X0 + (i % COLS) * WIN_DX,
  y: WIN_Y0 + Math.floor(i / COLS) * WIN_DY,
}));

/** Centre of the cross, above the middle of the windows. */
const CROSS = { x: 136, y: 54, w: 40, h: 54, arm: 19 };
const [cx, cy, ca] = [CROSS.w / 2, CROSS.h / 2, CROSS.arm / 2];
const CROSS_POINTS = [
  [-ca, -cy], [ca, -cy], [ca, -ca], [cx, -ca], [cx, ca], [ca, ca],
  [ca, cy], [-ca, cy], [-ca, ca], [-cx, ca], [-cx, -ca], [-ca, -ca],
]
  .map((point) => point.join(","))
  .join(" ");

export function TitleArt() {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 1672 941"
      preserveAspectRatio="xMinYMid slice"
      role="img"
      aria-label="A hospital building casting a long black shadow"
    >
      <defs>
        <linearGradient id="title-art-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className={styles.sideA} />
          <stop offset="1" className={styles.sideB} />
        </linearGradient>
      </defs>

      <g className={styles.zoom}>
        {/* the shadow: from the top of the slab to the top right, back down past the foot of the slab */}
        <polygon
          className={styles.shadow}
          points="762,1 1674,1 1674,248 404,891 300,760 200,540 221,479"
        />

        {/* the title, in the shadow (drawn here so it keeps its place on the shadow at every screen shape) */}
        <text className={styles.title} textAnchor="middle" aria-hidden="true">
          {TITLE_LINES.map((line, i) => (
            <tspan key={line} x={846} y={312 + i * 72}>
              {line}
            </tspan>
          ))}
        </text>

        {/* top edge of the slab */}
        <polygon className={styles.top} points="93,462 133,441 404,577 370,593" />
        {/* right side of the slab */}
        <polygon className={styles.side} points="370,593 404,577 404,891 370,916" />

        {/* front face, sheared along the isometric slope */}
        <g transform={`matrix(1 ${SLOPE} 0 1 93.3 461.7)`}>
          <rect className={styles.face} x="0" y="0" width={FACE_W} height={FACE_H} />
          <polygon className={styles.cross} transform={`translate(${CROSS.x} ${CROSS.y})`} points={CROSS_POINTS} />
          {windows.map((w) => (
            <path
              key={`${w.x}-${w.y}`}
              className={styles.window}
              d={`M${w.x} ${w.y + WIN_H} V${w.y + WIN_W / 2} A${WIN_W / 2} ${WIN_W / 2} 0 0 1 ${w.x + WIN_W} ${w.y + WIN_W / 2} V${w.y + WIN_H} Z`}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
