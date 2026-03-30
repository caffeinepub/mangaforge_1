import type {
  MangaPanel as MangaPanelType,
  TextStyle,
} from "../utils/mangaGenerator";

interface MangaPanelProps {
  panel: MangaPanelType;
  styleIntensity: number;
  textStyle: TextStyle;
  width?: number;
  height?: number;
}

function getSpeedLines(
  cx: number,
  cy: number,
  intensity: number,
): React.ReactElement {
  const lines: React.ReactElement[] = [];
  const count = 24 + intensity * 3;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x1 = cx + Math.cos(angle) * 20;
    const y1 = cy + Math.sin(angle) * 20;
    const x2 = cx + Math.cos(angle) * 350;
    const y2 = cy + Math.sin(angle) * 350;
    const strokeW = (0.5 + (i % 3) * 0.4) * (intensity / 5);
    lines.push(
      <line
        key={`sl-${i}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#1a1a1a"
        strokeWidth={strokeW}
        opacity={0.5 + (i % 2) * 0.2}
      />,
    );
  }
  return <g className="speed-lines-animated">{lines}</g>;
}

function getCharacterSilhouette(
  type: string,
  cx: number,
  cy: number,
  size: number,
  variant: number,
): React.ReactElement {
  const strokeW = 2 + (variant % 2);
  if (type === "closeup") {
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <ellipse
          cx={0}
          cy={-size * 0.15}
          rx={size * 0.45}
          ry={size * 0.5}
          fill="none"
          stroke="#0B0B0B"
          strokeWidth={strokeW + 1}
        />
        <ellipse
          cx={-size * 0.15}
          cy={-size * 0.05}
          rx={size * 0.1}
          ry={size * 0.13}
          fill="#0B0B0B"
        />
        <ellipse
          cx={size * 0.15}
          cy={-size * 0.05}
          rx={size * 0.1}
          ry={size * 0.13}
          fill="#0B0B0B"
        />
        <circle
          cx={-size * 0.15}
          cy={-size * 0.05}
          r={size * 0.05}
          fill="white"
        />
        <circle
          cx={size * 0.15}
          cy={-size * 0.05}
          r={size * 0.05}
          fill="white"
        />
        <path
          d={`M${-size * 0.05},${size * 0.1} Q0,${size * 0.2} ${size * 0.05},${size * 0.1}`}
          fill="none"
          stroke="#0B0B0B"
          strokeWidth={strokeW}
        />
        <path
          d={`M${-size * 0.15},${size * 0.25} Q0,${size * 0.35} ${size * 0.15},${size * 0.25}`}
          fill="none"
          stroke="#0B0B0B"
          strokeWidth={strokeW}
        />
        {variant % 2 === 0 ? (
          <path
            d={`M${-size * 0.45},${-size * 0.15} Q${-size * 0.3},${-size * 0.65} 0,${-size * 0.65} Q${size * 0.3},${-size * 0.65} ${size * 0.45},${-size * 0.15}`}
            fill="#0B0B0B"
          />
        ) : (
          <path
            d={`M${-size * 0.45},${-size * 0.15} Q${-size * 0.2},${-size * 0.8} 0,${-size * 0.7} Q${size * 0.1},${-size * 0.55} ${size * 0.45},${-size * 0.15}`}
            fill="#0B0B0B"
          />
        )}
      </g>
    );
  }

  const headR = size * 0.12;
  const bodyH = size * 0.35;
  return (
    <g
      transform={`translate(${cx}, ${cy - size * 0.35})`}
      stroke="#0B0B0B"
      strokeWidth={strokeW}
      fill="none"
    >
      <circle
        cx={0}
        cy={-bodyH * 0.9}
        r={headR}
        fill="#f5e6d3"
        stroke="#0B0B0B"
        strokeWidth={strokeW}
      />
      <circle
        cx={-headR * 0.3}
        cy={-bodyH * 0.9}
        r={headR * 0.18}
        fill="#0B0B0B"
      />
      <circle
        cx={headR * 0.3}
        cy={-bodyH * 0.9}
        r={headR * 0.18}
        fill="#0B0B0B"
      />
      <line x1={0} y1={-bodyH * 0.75} x2={0} y2={0} strokeWidth={strokeW + 1} />
      {type === "action" ? (
        <>
          <line
            x1={0}
            y1={-bodyH * 0.5}
            x2={-size * 0.25}
            y2={-bodyH * 0.1}
            strokeWidth={strokeW + 1}
          />
          <line
            x1={0}
            y1={-bodyH * 0.5}
            x2={size * 0.3}
            y2={-bodyH * 0.6}
            strokeWidth={strokeW + 1}
          />
        </>
      ) : (
        <>
          <line
            x1={0}
            y1={-bodyH * 0.5}
            x2={-size * 0.2}
            y2={-bodyH * 0.1}
            strokeWidth={strokeW}
          />
          <line
            x1={0}
            y1={-bodyH * 0.5}
            x2={size * 0.2}
            y2={-bodyH * 0.1}
            strokeWidth={strokeW}
          />
        </>
      )}
      <line
        x1={0}
        y1={0}
        x2={-size * 0.12}
        y2={bodyH * 0.6}
        strokeWidth={strokeW + 1}
      />
      <line
        x1={0}
        y1={0}
        x2={size * 0.12}
        y2={bodyH * 0.6}
        strokeWidth={strokeW + 1}
      />
      {variant % 3 === 0 && (
        <path
          d={`M${-headR},${-bodyH * 0.7} Q${-size * 0.28},${bodyH * 0.3} ${-size * 0.18},${bodyH * 0.55} L0,${bodyH * 0.1} L${size * 0.18},${bodyH * 0.55} Q${size * 0.28},${bodyH * 0.3} ${headR},${-bodyH * 0.7}`}
          fill="#1a1a1a"
          opacity={0.8}
          stroke="#0B0B0B"
          strokeWidth={strokeW}
        />
      )}
    </g>
  );
}

function SpeechBubble({
  text,
  cx,
  cy,
  w,
  h,
  thought,
}: {
  text: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  thought?: boolean;
}) {
  const tailX = cx + w * 0.3;
  const tailY = cy + h / 2;
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx={w / 2}
        ry={h / 2}
        fill="white"
        stroke="#0B0B0B"
        strokeWidth={2}
      />
      {thought ? (
        <>
          <circle
            cx={tailX}
            cy={tailY + 8}
            r={5}
            fill="white"
            stroke="#0B0B0B"
            strokeWidth={1.5}
          />
          <circle
            cx={tailX + 6}
            cy={tailY + 18}
            r={4}
            fill="white"
            stroke="#0B0B0B"
            strokeWidth={1.5}
          />
          <circle
            cx={tailX + 10}
            cy={tailY + 27}
            r={3}
            fill="white"
            stroke="#0B0B0B"
            strokeWidth={1.5}
          />
        </>
      ) : (
        <path
          d={`M${cx + 8},${cy + h / 2 - 4} L${tailX},${tailY + 18} L${cx + 22},${cy + h / 2 - 4}`}
          fill="white"
          stroke="#0B0B0B"
          strokeWidth={2}
        />
      )}
      <foreignObject
        x={cx - w / 2 + 8}
        y={cy - h / 2 + 6}
        width={w - 16}
        height={h - 12}
      >
        <div
          style={{
            fontSize: "10px",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 700,
            color: "#0B0B0B",
            textAlign: "center",
            lineHeight: "1.2",
            wordWrap: "break-word",
          }}
        >
          {text}
        </div>
      </foreignObject>
    </g>
  );
}

export default function MangaPanel({
  panel,
  styleIntensity,
  textStyle,
}: MangaPanelProps) {
  const W = 300;
  const H = 250;
  const cx = W / 2;
  const cy = H / 2;
  const charSize = H * 0.4;
  const lineWeight = 1 + styleIntensity * 0.2;

  const bgGradients: Record<string, [string, string]> = {
    forest: ["#c8e6c9", "#a5d6a7"],
    city: ["#b0bec5", "#90a4ae"],
    school: ["#fff9c4", "#fff59d"],
    castle: ["#d7ccc8", "#bcaaa4"],
    space: ["#1a1a2e", "#16213e"],
    ocean: ["#b3e5fc", "#81d4fa"],
    mountain: ["#e8eaf6", "#c5cae9"],
    underground: ["#4a4a4a", "#2a2a2a"],
    rooftop: ["#fce4ec", "#f8bbd9"],
    arena: ["#fffde7", "#fff9c4"],
    cave: ["#3d3d3d", "#1a1a1a"],
    temple: ["#efebe9", "#d7ccc8"],
  };

  const bg = Object.entries(bgGradients).find(([key]) =>
    panel.background.toLowerCase().includes(key),
  );
  const [bgFrom, bgTo] = bg ? bg[1] : ["#e8e8e8", "#d0d0d0"];

  const fontStyle = textStyle === "Dramatic" ? "italic" : "normal";

  return (
    <svg
      role="img"
      aria-label={`Manga panel: ${panel.type} - ${panel.scene}`}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height="100%"
      style={{ display: "block" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{`${panel.type} panel: ${panel.scene}`}</title>
      <defs>
        <linearGradient id={`bg-${panel.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bgFrom} />
          <stop offset="100%" stopColor={bgTo} />
        </linearGradient>
        <pattern
          id={`halftone-${panel.id}`}
          x="0"
          y="0"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="4" cy="4" r="1" fill="#888" opacity="0.3" />
        </pattern>
        <clipPath id={`clip-${panel.id}`}>
          <rect x="0" y="0" width={W} height={H} />
        </clipPath>
      </defs>

      <g clipPath={`url(#clip-${panel.id})`}>
        <rect x={0} y={0} width={W} height={H} fill={`url(#bg-${panel.id})`} />

        {panel.type !== "establishing" && (
          <rect
            x={0}
            y={H * 0.5}
            width={W}
            height={H * 0.5}
            fill={`url(#halftone-${panel.id})`}
          />
        )}

        {panel.type === "action" && getSpeedLines(cx, cy, styleIntensity)}

        {panel.type === "establishing" && (
          <g stroke="#0B0B0B" strokeWidth={lineWeight * 0.8} opacity={0.4}>
            <line x1={0} y1={H * 0.65} x2={W} y2={H * 0.65} />
            <line x1={0} y1={H * 0.5} x2={W * 0.4} y2={H * 0.5} />
            <line x1={W * 0.6} y1={H * 0.52} x2={W} y2={H * 0.52} />
            {[0.1, 0.25, 0.75, 0.9].map((x) => (
              <rect
                key={`tree-${x}`}
                x={x * W - 8}
                y={H * 0.35}
                width={16}
                height={H * 0.3}
                fill="#0B0B0B"
                opacity={0.15}
              />
            ))}
          </g>
        )}

        {getCharacterSilhouette(
          panel.type,
          panel.type === "action" ? cx - 30 : cx,
          cy + 20,
          charSize,
          panel.id,
        )}

        {(panel.type === "action" || panel.type === "dialogue") && (
          <g transform={`scale(-1,1) translate(${-W}, 0)`}>
            {getCharacterSilhouette(
              panel.type,
              cx - 50,
              cy + 20,
              charSize * 0.9,
              panel.id + 1,
            )}
          </g>
        )}

        {panel.onomatopoeia && panel.type === "action" && (
          <text
            x={cx - 10}
            y={cy - 30}
            fontSize={28 + styleIntensity * 1.5}
            fontFamily="'Bricolage Grotesque', sans-serif"
            fontWeight="800"
            fontStyle={fontStyle}
            fill="#F28C3A"
            stroke="#0B0B0B"
            strokeWidth={3}
            paintOrder="stroke"
            textAnchor="middle"
            transform="rotate(-8, 150, 100)"
          >
            {panel.onomatopoeia}
          </text>
        )}

        {panel.type === "reaction" && (
          <g stroke="#0B0B0B" strokeWidth={lineWeight * 1.5} opacity={0.7}>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const angle = (i / 8) * Math.PI * 2;
              return (
                <line
                  key={`r${i}`}
                  x1={cx + Math.cos(angle) * 30}
                  y1={cy - 20 + Math.sin(angle) * 30}
                  x2={cx + Math.cos(angle) * 80}
                  y2={cy - 20 + Math.sin(angle) * 80}
                />
              );
            })}
          </g>
        )}

        {panel.dialogue && panel.type !== "action" && (
          <SpeechBubble
            text={panel.dialogue.replace(/"/g, "")}
            cx={cx + 40}
            cy={30}
            w={130}
            h={50}
          />
        )}

        {panel.thought && panel.type === "closeup" && (
          <SpeechBubble
            text={panel.thought}
            cx={cx - 50}
            cy={25}
            w={110}
            h={44}
            thought
          />
        )}

        <text
          x={8}
          y={H - 8}
          fontSize={8}
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fill="#0B0B0B"
          opacity={0.3}
        >
          {panel.type.toUpperCase()}
        </text>

        <rect
          x={0}
          y={0}
          width={W}
          height={H}
          fill="none"
          stroke="#0B0B0B"
          strokeWidth={3 + lineWeight}
        />
      </g>
    </svg>
  );
}
