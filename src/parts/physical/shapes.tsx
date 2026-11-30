import { memo, type CSSProperties, type ReactNode } from "react";

/** Outline width for every shape, in drawing units (the 1600 × 900 stage). Always black (`--ink`). */
export const SW = 2;
export const WOMEN = "var(--women)";
export const MEN = "var(--men)";
const sans: CSSProperties = { fontFamily: "var(--font-sans)" };

const HEART =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

/** Heart icon, 24×24 units scaled by `size`, centered on (0,0). */
export function Heart({ size = 24, fill = "currentColor" }: { size?: number; fill?: string }) {
  const s = size / 24;
  return <path d={HEART} fill={fill} transform={`scale(${s}) translate(-12 -12)`} />;
}

/** A positioned, fadable group. */
export function Actor({
  x = 0,
  y = 0,
  scale = 1,
  opacity = 1,
  grayscale = 0,
  children,
}: {
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  /** 0 = full color, 1 = gray. */
  grayscale?: number;
  children: ReactNode;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={opacity}
      display={opacity < 0.001 ? "none" : undefined}
      style={grayscale > 0.001 ? { filter: `grayscale(${grayscale})` } : undefined}
    >
      {children}
    </g>
  );
}

/** Lab result card, centered on x = 0, top at y = 0. 200 × 118. */
export function LabCard({ value, badge }: { value: number; badge?: { text: string; solid?: boolean } }) {
  return (
    <g>
      <rect x={-100} y={0} width={200} height={118} rx={14} fill="#fff" stroke="var(--ink)" strokeWidth={SW} />
      <g transform="translate(-78 24)" style={{ color: "var(--ink)" }}>
        <Heart size={20} />
      </g>
      <text x={-60} y={29} fontSize={15} letterSpacing={1.5} fill="var(--text-soft)" style={sans}>
        TROPONIN
      </text>
      <text x={-82} y={88} fontSize={50} fontWeight={700} fill="var(--ink)" style={sans}>
        {value}
      </text>
      <text x={-82 + String(value).length * 29 + 8} y={88} fontSize={17} fill="var(--text-soft)" style={sans}>
        ng/L
      </text>
      {badge && (
        <g transform="translate(0 132)">
          <rect
            x={-100}
            y={0}
            width={200}
            height={30}
            rx={15}
            fill={badge.solid ? "var(--ink)" : "#fff"}
            stroke="var(--ink)"
            strokeWidth={SW}
          />
          <text
            x={0}
            y={20}
            fontSize={13}
            letterSpacing={1}
            textAnchor="middle"
            fill={badge.solid ? "#fff" : "var(--ink)"}
            style={sans}
          >
            {badge.text}
          </text>
        </g>
      )}
    </g>
  );
}

/** Door standing on the floor line `floorY`. `hospital` adds a red cross sign (the treatment room). */
export function Door({
  x,
  floorY,
  label,
  active = true,
  hospital = false,
}: {
  x: number;
  floorY: number;
  label: string;
  active?: boolean;
  hospital?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${floorY - 210})`} opacity={active ? 1 : 0.35}>
      <rect x={-45} y={0} width={90} height={210} rx={4} fill="var(--gray-100)" stroke="var(--ink)" strokeWidth={SW} />
      <circle cx={25} cy={120} r={5} fill="var(--ink)" />
      {hospital && (
        <g transform="translate(0 52)">
          <rect x={-24} y={-24} width={48} height={48} rx={8} fill="#c4161c" />
          <rect x={-5} y={-16} width={10} height={32} fill="#fff" />
          <rect x={-16} y={-5} width={32} height={10} fill="#fff" />
        </g>
      )}
      <text x={0} y={-20} fontSize={15} letterSpacing={1.5} textAnchor="middle" fill="var(--ink)" style={sans}>
        {label}
      </text>
    </g>
  );
}

const TUBE_BODY = "M-20 14H20V128A20 20 0 0 1 -20 128Z";
/** Blood inside the plastic, with a small gap along the sides and bottom (Figma node 341:19624). */
const tubeBlood = (top: number) => `M-18.33 ${top}H18.33V127.8A18.33 18.53 0 0 1 -18.33 127.8Z`;
const BAR = { top: 54, bottom: 110 }; // sticker bar track (local units), 0–60 ng/L
const BAR_K = (BAR.bottom - BAR.top) / 60;

/**
 * Blood test tube with a sticker. Local units: tube is 44 wide, 148 tall, centered on x = 0, top at y = 0.
 * The sticker shows the troponin value as a bar graph plus number and unit.
 * `content` fades the sticker markings in and `grow` fills the bar (both 0 → 1).
 */
export function StickerTube({
  value,
  color,
  content,
  grow,
  strokePx,
  hideValue = false,
  bloodTop = 30.33,
}: {
  value: number;
  color: string;
  content: number;
  grow: number;
  /** Outline width in screen pixels. The tube is scaled, so it uses non-scaling strokes to keep the stage-wide outline width. */
  strokePx: number;
  /** Hide the number and unit (a generic, non-patient level). */
  hideValue?: boolean;
  /** Fill level of the blood (local y of its surface). */
  bloodTop?: number;
}) {
  const ns = { vectorEffect: "non-scaling-stroke", strokeWidth: strokePx } as const;
  const h = value * BAR_K * grow;
  return (
    <g>
      <rect x={-22} y={0} width={44} height={14} rx={3} fill="var(--gray-600)" />
      <path d={TUBE_BODY} fill="#fff" />
      <path d={tubeBlood(bloodTop)} fill="#c4161c" />
      <path d={TUBE_BODY} fill="none" stroke="var(--ink)" {...ns} />
      <rect x={-21} y={34} width={42} height={84} rx={2.5} fill="#fff" stroke="var(--ink)" {...ns} />
      <g opacity={content}>
        <g>
          <g transform="translate(-14 46)" style={{ color: "var(--ink)" }}>
            <Heart size={7} />
          </g>
          <text x={-9} y={48.2} fontSize={5} letterSpacing={0.5} fill="var(--text-soft)" style={sans}>
            TROPONIN
          </text>
          {[0, 20, 40, 60].map((t) => (
            <line key={t} x1={-3} x2={-0.5} y1={BAR.bottom - t * BAR_K} y2={BAR.bottom - t * BAR_K} stroke="var(--text-soft)" strokeWidth={0.5} />
          ))}
          {!hideValue && (
            <>
              <text x={1.5} y={89} fontSize={13} fontWeight={700} fill="var(--ink)" style={sans}>
                {value}
              </text>
              <text x={2} y={98} fontSize={5.5} fill="var(--text-soft)" style={sans}>
                ng/L
              </text>
            </>
          )}
        </g>
        <rect x={-15} y={BAR.top} width={12} height={BAR.bottom - BAR.top} fill="var(--gray-100)" stroke="var(--ink)" {...ns} />
        <rect
          x={-15}
          y={BAR.bottom - h}
          width={12}
          height={h}
          fill={color}
          stroke="var(--ink)"
          {...ns}
          opacity={grow > 0 ? 1 : 0}
        />
      </g>
    </g>
  );
}

/** Hospital wristband name tag, 80 × 60 (plus a 9-unit strap tab on top), top-left at (0, 0) of its own space. */
export const TAG = { w: 80, h: 60 };
/** Outlines keep a constant screen width however small the tag is scaled. */
const NS = { vectorEffect: "non-scaling-stroke" } as const;

/** `from` → `to` by `v` (0 → 1), for colors. */
export const blend = (from: string, to: string, v: number) =>
  v <= 0 ? from : v >= 1 ? to : `color-mix(in srgb, ${to} ${Math.round(v * 100)}%, ${from})`;

/**
 * One tag, top-left at (0, 0). The frame color carries the group; the label is simplified:
 * a person icon, two text lines and a barcode. `chart` (0 → 1) cross-fades it into the trend chart tag.
 */
export const NameTag = memo(function NameTag({ fill, chart = 0 }: { fill: string; chart?: number }) {
  if (chart >= 1) return <ChartTag fill={fill} />;
  return (
    <>
      {/* white plastic body, colored frame, white label */}
      <rect x={0} y={0} width={TAG.w} height={TAG.h} rx={11} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1} {...NS} />
      <rect x={5} y={5} width={TAG.w - 10} height={TAG.h - 10} rx={7} style={{ fill }} stroke="var(--ink)" strokeWidth={0.6} {...NS} />
      <rect x={10} y={10} width={TAG.w - 20} height={TAG.h - 20} rx={3.5} fill="var(--paper)" />
      <g opacity={1 - chart}>
        {/* strap tab with a slot */}
        <rect x={28} y={-9} width={24} height={14} rx={5} fill="var(--paper)" stroke="var(--ink)" strokeWidth={1} {...NS} />
        <rect x={34} y={-5} width={12} height={4} rx={2} style={{ fill }} />
        <TagLabel />
      </g>
      {chart > 0 && (
        <g opacity={chart}>
          <ChartTag fill={fill} />
        </g>
      )}
    </>
  );
});

/** The Figma tag is 72 × 54 (same 4 : 3 shape as `TAG`). */
export const CHART_TAG = { w: 72, h: 54 };

/**
 * Name tag of the trend chart (Figma node 341:20682): light rim, solid group-color band, lighter center
 * with a white person icon and two white lines. Fills the same 80 × 60 box as `NameTag`.
 * Its outlines scale with the tag, as in Figma, so they stay thin on phones.
 */
export const ChartTag = memo(function ChartTag({ fill }: { fill: string }) {
  return (
    <g transform={`scale(${TAG.w / CHART_TAG.w})`}>
      <rect width={CHART_TAG.w} height={CHART_TAG.h} rx={10} style={{ fill: blend("var(--paper)", fill, 0.6) }} stroke="var(--ink)" strokeWidth={1} />
      <rect x={4.5} y={4.5} width={63} height={45} rx={6.3} style={{ fill }} stroke="var(--ink)" strokeWidth={0.6} />
      <rect x={9} y={9} width={54} height={36} rx={3.15} fill="var(--paper)" fillOpacity={0.4} />
      <g fill="var(--paper)">
        <circle cx={19.8} cy={17.1} r={4.5} />
        <path d="M11.7 27.9C11.7 22.5 15.1 19.8 19.8 19.8S27.9 22.5 27.9 27.9Z" />
      </g>
      <path d="M33.2 16H56.2M33.3 22.5H52.2" stroke="var(--paper)" strokeWidth={2.25} strokeLinecap="round" />
    </g>
  );
});

function TagLabel() {
  return (
    <>
      {/* person icon */}
      <g fill="var(--gray-600)">
        <circle cx={22} cy={19} r={5} />
        <path d="M13 31c0-6 3.8-9 9-9s9 3 9 9z" />
      </g>
      <line x1={37} x2={66} y1={18} y2={18} stroke="var(--gray-400)" strokeWidth={2.5} strokeLinecap="round" />
      <line x1={37} x2={58} y1={25} y2={25} stroke="var(--gray-400)" strokeWidth={2.5} strokeLinecap="round" />
      {Array.from({ length: 15 }, (_, i) => (
        <line key={i} x1={13 + i * 3.6} x2={13 + i * 3.6} y1={36} y2={47} stroke="var(--ink)" strokeWidth={i % 3 === 0 ? 2 : 1} />
      ))}
    </>
  );
}
