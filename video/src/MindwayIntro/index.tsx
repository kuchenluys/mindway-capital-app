import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Brand palette, taken from design/mindway-unified.html
const NAVY = "#0f172a";
const NAVY_2 = "#1a1f35";
const GOLD = "#fbbf24";
const EMERALD = "#10b981";
const SLATE = "#94a3b8";
const LIGHT = "#f1f5f9";
const FONT =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const PILLARS = [
  { title: "Inversiones", text: "Trading, posiciones y estrategias", color: GOLD },
  { title: "Desarrollo Personal", text: "Crecimiento consciente", color: "#8b5cf6" },
  { title: "Biohacking", text: "Rendimiento físico", color: EMERALD },
  { title: "Educación", text: "Cursos y metodologías", color: "#06b6d4" },
  { title: "Comunidad", text: "Traders y emprendedores", color: "#ec4899" },
];

// Gold diamond logo, drawn stroke by stroke
const Diamond: React.FC<{ size: number; progress: number }> = ({ size, progress }) => {
  const len = 1000;
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 200 170">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <path
        d="M40 10 H160 L195 55 L100 165 L5 55 Z M5 55 H195 M40 10 L70 55 L100 165 L130 55 L160 10 M70 55 L100 10 L130 55"
        fill="none"
        stroke="url(#gold)"
        strokeWidth={6}
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - progress)}
      />
      <path
        d="M40 10 H160 L195 55 L100 165 L5 55 Z"
        fill="url(#gold)"
        opacity={interpolate(progress, [0.7, 1], [0, 0.18], {
          extrapolateLeft: "clamp",
        })}
      />
    </svg>
  );
};

// Rising market line in the background
const GrowthLine: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const pts = Array.from({ length: 40 }, (_, i) => {
    const x = (i / 39) * width;
    const trend = height * 0.85 - (i / 39) * height * 0.55;
    const noise = Math.sin(i * 1.7) * 40 + Math.cos(i * 0.9) * 25;
    return `${x},${trend + noise}`;
  });
  const draw = interpolate(frame, [0, durationInFrames * 0.8], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <svg width={width} height={height} style={{ position: "absolute", opacity: 0.25 }}>
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={EMERALD}
        strokeWidth={5}
        strokeDasharray={4000}
        strokeDashoffset={4000 * (1 - draw)}
      />
    </svg>
  );
};

const fadeOut = (frame: number, end: number) =>
  interpolate(frame, [end - 15, end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const LogoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [0, 45], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const title = spring({ frame: frame - 30, fps, config: { damping: 200 } });
  const tag = spring({ frame: frame - 50, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill
      style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut(frame, 110) }}
    >
      <Diamond size={260} progress={draw} />
      <div
        style={{
          marginTop: 40,
          fontSize: 130,
          fontWeight: 800,
          color: LIGHT,
          letterSpacing: -2,
          opacity: title,
          transform: `translateY(${(1 - title) * 40}px)`,
        }}
      >
        Mindway <span style={{ color: GOLD }}>Capital</span>
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 44,
          color: SLATE,
          opacity: tag,
          transform: `translateY(${(1 - tag) * 20}px)`,
        }}
      >
        Plataforma Integral de Crecimiento
      </div>
    </AbsoluteFill>
  );
};

const PillarsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const head = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 100,
        opacity: fadeOut(frame, 150),
      }}
    >
      <div style={{ fontSize: 70, fontWeight: 800, color: LIGHT, opacity: head, marginBottom: 70 }}>
        Mente, cuerpo y <span style={{ color: GOLD }}>capital</span>
      </div>
      <div style={{ display: "flex", gap: 30 }}>
        {PILLARS.map((p, i) => {
          const s = spring({ frame: frame - 15 - i * 8, fps, config: { damping: 14 } });
          return (
            <div
              key={p.title}
              style={{
                width: 310,
                height: 340,
                background: NAVY_2,
                borderRadius: 24,
                borderTop: `8px solid ${p.color}`,
                padding: 34,
                boxSizing: "border-box",
                transform: `translateY(${(1 - s) * 120}px) scale(${0.8 + s * 0.2})`,
                opacity: Math.min(1, s * 1.5),
                boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
              }}
            >
              <div style={{ fontSize: 60, fontWeight: 800, color: p.color }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <div style={{ fontSize: 38, fontWeight: 700, color: LIGHT, marginTop: 20 }}>
                {p.title}
              </div>
              <div style={{ fontSize: 26, color: SLATE, marginTop: 12 }}>{p.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  const cta = spring({ frame: frame - 25, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ opacity: s, transform: `scale(${0.9 + s * 0.1})`, textAlign: "center" }}>
        <Diamond size={150} progress={1} />
        <div style={{ fontSize: 96, fontWeight: 800, color: LIGHT, marginTop: 30 }}>
          Invierte en ti.
        </div>
        <div style={{ fontSize: 96, fontWeight: 800, color: GOLD }}>Haz crecer tu capital.</div>
      </div>
      <div
        style={{
          marginTop: 60,
          padding: "22px 60px",
          borderRadius: 999,
          background: GOLD,
          color: NAVY,
          fontSize: 40,
          fontWeight: 800,
          transform: `scale(${cta})`,
        }}
      >
        Únete a Mindway Capital
      </div>
    </AbsoluteFill>
  );
};

export const MindwayIntro: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 40%, ${NAVY_2} 0%, ${NAVY} 70%)`,
        fontFamily: FONT,
      }}
    >
      <GrowthLine />
      <Sequence durationInFrames={110}>
        <LogoScene />
      </Sequence>
      <Sequence from={110} durationInFrames={150}>
        <PillarsScene />
      </Sequence>
      <Sequence from={260}>
        <OutroScene />
      </Sequence>
    </AbsoluteFill>
  );
};
