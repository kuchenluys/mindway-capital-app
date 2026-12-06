import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Art, Brand, IconName, PromoData } from "./types";

export * from "./types";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const durationOf = (d: PromoData) => Math.round(d.cuts[d.cuts.length - 1] * FPS);

const SERIF = "Georgia, 'DejaVu Serif', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const WA_GREEN = "#25d366";

const BrandCtx = createContext<Brand | null>(null);
const useBrand = () => {
  const b = useContext(BrandCtx);
  if (!b) throw new Error("PromoVertical: brand missing");
  return b;
};

const useEnter = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

// ---------- Icons ----------
const Icon: React.FC<{ name: IconName; size: number }> = ({ name, size }) => {
  const { colors } = useBrand();
  const c = colors.secondary;
  switch (name) {
    case "tooth":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <path
            d="M30 8c-14 0-22 12-20 28 2 14 8 20 10 34 2 12 4 24 12 24 7 0 7-16 10-24 2-6 4-8 8-8s6 2 8 8c3 8 3 24 10 24 8 0 10-12 12-24 2-14 8-20 10-34 2-16-6-28-20-28-10 0-14 6-20 6S40 8 30 8z"
            fill="white" stroke={c} strokeWidth={5} strokeLinejoin="round"
          />
        </svg>
      );
    case "shield":
      return (
        <svg width={size} height={size * 1.18} viewBox="0 0 100 118">
          <path d="M50 4 L92 20 V56 C92 84 72 104 50 114 C28 104 8 84 8 56 V20 Z" fill={c} />
          <path d="M30 60 L45 75 L72 44" fill="none" stroke="white" strokeWidth={9}
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "pin":
      return (
        <svg width={size * 0.75} height={size} viewBox="0 0 60 80">
          <path d="M30 2C15 2 4 13 4 28c0 20 26 48 26 48s26-28 26-48C56 13 45 2 30 2z"
            fill={colors.accent} />
          <circle cx={30} cy={28} r={11} fill="white" />
        </svg>
      );
    case "heart":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <path d="M50 88 C20 66 6 50 6 32 6 18 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 18-14 34-44 56z"
            fill={colors.accent} />
        </svg>
      );
    case "star":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <path d="M50 5 L62 38 L97 38 L69 59 L79 93 L50 73 L21 93 L31 59 L3 38 L38 38 Z" fill={c} />
        </svg>
      );
    case "check":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill={c} />
          <path d="M28 52 L44 68 L74 36" fill="none" stroke="white" strokeWidth={9}
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "card":
      return <CreditCard label="" />;
  }
};

const Sparkle: React.FC<{ x: number; y: number; delay: number; size?: number }> = ({
  x, y, delay, size = 60,
}) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  const t = (frame - delay) / 20;
  const s = t <= 0 ? 0 : t < 1 ? Math.sin(t * Math.PI / 2) : 0.75 + 0.25 * Math.sin(t * 3);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40"
      style={{ position: "absolute", left: x, top: y, transform: `scale(${s})` }}>
      <path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill={colors.accent} />
    </svg>
  );
};

const CreditCard: React.FC<{ label: string }> = ({ label }) => {
  const { colors } = useBrand();
  return (
    <div style={{
      width: 620, height: 380, borderRadius: 36, padding: 50, boxSizing: "border-box",
      background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
      color: "white", fontFamily: SANS, boxShadow: "0 30px 60px rgba(0,0,0,0.25)",
      display: "flex", flexDirection: "column", justifyContent: "space-between",
    }}>
      <div style={{ width: 110, height: 80, borderRadius: 14, background: "#f5c96b" }} />
      <div style={{ fontSize: 44, letterSpacing: 6 }}>•••• •••• •••• ••••</div>
      <div style={{ fontSize: 34, fontWeight: 700 }}>{label}</div>
    </div>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg }) => {
  const { colors } = useBrand();
  return (
    <div style={{ background: bg ?? colors.primary, color: "white", fontFamily: SANS,
      fontWeight: 800, fontSize: 48, padding: "22px 54px", borderRadius: 999, marginTop: 40 }}>
      {children}
    </div>
  );
};

const Logo: React.FC<{ size: number }> = ({ size }) => {
  const { name, colors } = useBrand();
  return (
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: size / 9,
      color: colors.primary }}>
      {name[0]}<span style={{ color: colors.secondary }}>{name[1]}</span>
    </div>
  );
};

// ---------- Art renderers ----------
const CountUp: React.FC<Extract<Art, { type: "count" }>> = ({ value, prefix = "", suffix = "", caption }) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  const n = Math.round(interpolate(frame, [12, 45], [0, value], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  }));
  return (
    <>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 340, color: colors.secondary, lineHeight: 1 }}>
        {prefix}{n}{suffix}
      </div>
      {caption && (
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, color: colors.primary }}>{caption}</div>
      )}
    </>
  );
};

const Chips: React.FC<{ items: string[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = useBrand();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, padding: "0 60px" }}>
      {items.map((t, i) => {
        const s = spring({ frame: frame - 10 - i * 4, fps, config: { damping: 14 } });
        const solid = i % 3 === 0;
        return (
          <div key={t} style={{
            fontFamily: SANS, fontSize: 36, fontWeight: 700,
            color: solid ? "white" : colors.primary, background: solid ? colors.secondary : "white",
            border: `3px solid ${colors.secondary}`, borderRadius: 999, padding: "12px 28px",
            transform: `scale(${s})`,
          }}>{t}</div>
        );
      })}
    </div>
  );
};

const WhatsApp: React.FC<{ label?: string; phone: string }> = ({ label, phone }) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  return (
    <>
      {label && <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: colors.muted }}>{label}</div>}
      <div style={{
        marginTop: 40, background: WA_GREEN, color: "white", borderRadius: 999, padding: "36px 70px",
        fontFamily: SANS, fontWeight: 900, fontSize: 90, transform: `scale(${1 + 0.04 * Math.sin(frame / 5)})`,
        boxShadow: "0 20px 50px rgba(37,211,102,0.4)",
      }}>{phone}</div>
    </>
  );
};

const ArtView: React.FC<{ art: Art }> = ({ art }) => {
  const { colors, tagline } = useBrand();
  switch (art.type) {
    case "icon":
      return (
        <>
          <div style={{ position: "relative" }}>
            <Icon name={art.icon} size={art.pill ? 360 : 440} />
            {art.sparkles && (
              <>
                <Sparkle x={-40} y={20} delay={20} />
                <Sparkle x={380} y={-10} delay={28} size={80} />
                <Sparkle x={360} y={300} delay={36} size={50} />
              </>
            )}
          </div>
          {art.pill && <Pill bg={art.icon === "pin" ? colors.accent : undefined}>{art.pill}</Pill>}
        </>
      );
    case "count":
      return <CountUp {...art} />;
    case "price":
      return (
        <>
          {art.above && <div style={{ fontFamily: SANS, fontSize: 56, fontWeight: 700, color: colors.muted }}>{art.above}</div>}
          {art.label && <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: colors.primary, marginTop: 30 }}>{art.label}</div>}
          <div style={{ fontFamily: SANS, fontSize: 230, fontWeight: 900, color: colors.primary, lineHeight: 1 }}>{art.amount}</div>
        </>
      );
    case "chips":
      return <Chips items={art.items} />;
    case "card":
      return <CreditCard label={art.label} />;
    case "whatsapp":
      return <WhatsApp label={art.label} phone={art.phone} />;
    case "endcard":
      return (
        <>
          <Icon name={art.icon ?? "star"} size={260} />
          <div style={{ marginTop: 30 }}><Logo size={90} /></div>
          {tagline && <div style={{ fontFamily: SANS, fontSize: 48, color: colors.muted, marginTop: 10 }}>{tagline}</div>}
          {art.phone && <Pill bg={WA_GREEN}>WhatsApp {art.phone}</Pill>}
        </>
      );
  }
};

// ---------- Layout ----------
const Headline: React.FC<{ eyebrow: string; line1: string; line2: string }> = ({ eyebrow, line1, line2 }) => {
  const { colors } = useBrand();
  const a = useEnter(0);
  const b = useEnter(5, 14);
  const c = useEnter(10, 14);
  // Shrink long lines so each one stays on a single row
  const fit = (text: string, max: number) => Math.min(max, Math.floor(1250 / Math.max(1, text.length)));
  return (
    <div style={{ textAlign: "center", marginTop: 230 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: colors.muted, opacity: a }}>
        {eyebrow}
      </div>
      <div style={{ width: 420 * a, height: 4, background: colors.accent, margin: "24px auto 50px" }} />
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: fit(line1, 104), lineHeight: 1.05,
        whiteSpace: "nowrap", color: colors.ink, opacity: b, transform: `translateY(${(1 - b) * 60}px)` }}>
        {line1}
      </div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: fit(line2, 112), lineHeight: 1.1,
        whiteSpace: "nowrap", color: colors.accent, opacity: c, transform: `translateY(${(1 - c) * 60}px)` }}>
        {line2}
      </div>
    </div>
  );
};

const Scene: React.FC<{ eyebrow: string; line1: string; line2: string; art?: Art }> = ({ art, ...h }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const s = useEnter(12, 15);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Headline {...h} />
      {art && (
        <div style={{
          position: "absolute", top: 900, left: 0, right: 0, bottom: 120, display: "flex",
          alignItems: "center", justifyContent: "center", flexDirection: "column",
          opacity: Math.min(1, s * 1.4), transform: `scale(${0.7 + s * 0.3})`,
        }}>
          <ArtView art={art} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const Progress: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  return <div style={{ position: "absolute", bottom: 0, left: 0, height: 14, background: colors.accent,
    width: `${(frame / total) * 100}%` }} />;
};

export const PromoVertical: React.FC<{ data: PromoData }> = ({ data }) => {
  const { brand, cuts, scenes, audio } = data;
  if (cuts.length !== scenes.length + 1) {
    throw new Error(`${data.id}: cuts needs ${scenes.length + 1} values (one per scene plus the end), got ${cuts.length}`);
  }
  return (
    <BrandCtx.Provider value={brand}>
      <AbsoluteFill style={{ background: brand.colors.background }}>
        {audio && <Audio src={staticFile(audio)} />}
        <div style={{ position: "absolute", top: 60, left: 0, right: 0, textAlign: "center" }}>
          <Logo size={52} />
        </div>
        {scenes.map((s, i) => {
          const from = Math.round(cuts[i] * FPS);
          const to = Math.round(cuts[i + 1] * FPS);
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <Scene {...s} />
            </Sequence>
          );
        })}
        <Progress total={durationOf(data)} />
      </AbsoluteFill>
    </BrandCtx.Provider>
  );
};
