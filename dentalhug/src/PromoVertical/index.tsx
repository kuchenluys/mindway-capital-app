import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Art, Brand, CompareSide, Format, IconName, PromoData } from "./types";

export * from "./types";

export const FPS = 30;
export const sizeOf = (d: PromoData) =>
  d.format === "horizontal" ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 };
export const durationOf = (d: PromoData) => Math.round(d.cuts[d.cuts.length - 1] * FPS);

const SERIF = "Georgia, 'DejaVu Serif', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const WA_GREEN = "#25d366";
// The art area is about 960 x 900 px in both formats, so every art type is drawn at one size.
const ART_W = 940;

type Ctx = { brand: Brand; format: Format };
const PromoCtx = createContext<Ctx | null>(null);
const usePromo = () => {
  const c = useContext(PromoCtx);
  if (!c) throw new Error("PromoVertical: context missing");
  return c;
};
const useBrand = () => usePromo().brand;

const useEnter = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

const src = (s: string) => (/^https?:\/\//.test(s) ? s : staticFile(s));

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
  const s = t <= 0 ? 0 : t < 1 ? Math.sin((t * Math.PI) / 2) : 0.75 + 0.25 * Math.sin(t * 3);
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

const Logo: React.FC<{ size: number; onDark?: boolean }> = ({ size, onDark }) => {
  const { name, colors } = useBrand();
  return (
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: size / 9,
      color: onDark ? "white" : colors.primary }}>
      {name[0]}<span style={{ color: onDark ? colors.accent : colors.secondary }}>{name[1]}</span>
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
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, width: ART_W }}>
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

// Photo in a rounded frame with a slow zoom
const Photo: React.FC<Extract<Art, { type: "image" }>> = ({ src: s, caption, fit = "cover" }) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  return (
    <>
      <div style={{ width: ART_W - 80, height: caption ? 680 : 780, borderRadius: 40, overflow: "hidden",
        boxShadow: "0 30px 70px rgba(0,0,0,0.25)", background: "white" }}>
        <Img src={src(s)} style={{ width: "100%", height: "100%", objectFit: fit,
          transform: `scale(${1 + frame * 0.0008})` }} />
      </div>
      {caption && (
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: colors.muted, marginTop: 30 }}>
          {caption}
        </div>
      )}
    </>
  );
};

const Bullets: React.FC<{ items: string[]; numbered?: boolean }> = ({ items, numbered }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { colors } = useBrand();
  const big = items.length <= 4;
  return (
    <div style={{ width: ART_W - 40, display: "flex", flexDirection: "column", gap: big ? 34 : 24 }}>
      {items.map((t, i) => {
        const s = spring({ frame: frame - 12 - i * 9, fps, config: { damping: 16 } });
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 30, opacity: s,
            transform: `translateX(${(1 - s) * -80}px)`, background: "white", borderRadius: 28,
            padding: big ? "30px 36px" : "22px 32px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
            <div style={{ flex: "none", width: big ? 84 : 68, height: big ? 84 : 68, borderRadius: 999,
              background: i % 2 ? colors.accent : colors.secondary, color: "white", display: "flex",
              alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900,
              fontSize: big ? 44 : 36 }}>
              {numbered ? i + 1 : "✓"}
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: big ? 50 : 42, color: colors.ink,
              lineHeight: 1.15 }}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};

const fmt = (n: number) => n.toLocaleString("es-MX", { maximumFractionDigits: 1 });

const Chart: React.FC<Extract<Art, { type: "chart" }>> = ({ kind, data, prefix = "", suffix = "", caption }) => {
  const frame = useCurrentFrame();
  const { colors } = useBrand();
  const W = ART_W - 40;
  const H = caption ? 600 : 680;
  const max = Math.max(...data.map((d) => d.value)) || 1;
  const grow = interpolate(frame, [12, 50], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const labelFont = data.length > 5 ? 30 : 38;
  const valueFont = data.length > 5 ? 36 : 46;
  const plotH = H - 150;

  let body: React.ReactNode;
  if (kind === "bar") {
    const slot = W / data.length;
    const bw = Math.min(150, slot * 0.62);
    body = (
      <div style={{ position: "relative", width: W, height: H }}>
        {data.map((d, i) => {
          const h = (d.value / max) * plotH * grow;
          const x = i * slot + (slot - bw) / 2;
          const last = i === data.length - 1;
          return (
            <React.Fragment key={d.label}>
              <div style={{ position: "absolute", left: x, width: bw, bottom: 70, height: h,
                background: last ? colors.accent : colors.secondary, borderRadius: "16px 16px 0 0" }} />
              <div style={{ position: "absolute", left: i * slot, width: slot, bottom: 80 + h, textAlign: "center",
                fontFamily: SANS, fontWeight: 900, fontSize: valueFont, color: colors.primary, opacity: grow }}>
                {prefix}{fmt(d.value * grow)}{suffix}
              </div>
              <div style={{ position: "absolute", left: i * slot, width: slot, bottom: 0, height: 60, textAlign: "center",
                fontFamily: SANS, fontWeight: 700, fontSize: labelFont, color: colors.muted }}>
                {d.label}
              </div>
            </React.Fragment>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 68, height: 4, background: colors.muted, opacity: 0.4 }} />
      </div>
    );
  } else {
    const pad = 70;
    const min = Math.min(0, ...data.map((d) => d.value));
    const pts = data.map((d, i) => ({
      x: pad + (i / Math.max(1, data.length - 1)) * (W - pad * 2),
      y: 80 + (1 - (d.value - min) / (max - min || 1)) * (plotH - 40),
      d,
    }));
    const len = pts.reduce((a, p, i) => (i ? a + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
    body = (
      <svg width={W} height={H}>
        <line x1={0} x2={W} y1={plotH + 60} y2={plotH + 60} stroke={colors.muted} strokeOpacity={0.4} strokeWidth={4} />
        <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={colors.secondary}
          strokeWidth={10} strokeLinejoin="round" strokeLinecap="round"
          strokeDasharray={len} strokeDashoffset={len * (1 - grow)} />
        {pts.map((p, i) => {
          const on = grow >= i / Math.max(1, data.length - 1) - 0.01;
          const last = i === pts.length - 1;
          return (
            <g key={p.d.label} opacity={on ? 1 : 0}>
              <circle cx={p.x} cy={p.y} r={last ? 20 : 14} fill={last ? colors.accent : colors.secondary}
                stroke="white" strokeWidth={5} />
              <text x={p.x} y={p.y - 34} textAnchor="middle" fontFamily={SANS} fontWeight={900}
                fontSize={valueFont} fill={colors.primary}>{prefix}{fmt(p.d.value)}{suffix}</text>
              <text x={p.x} y={plotH + 115} textAnchor="middle" fontFamily={SANS} fontWeight={700}
                fontSize={labelFont} fill={colors.muted}>{p.d.label}</text>
            </g>
          );
        })}
      </svg>
    );
  }
  return (
    <>
      {body}
      {caption && (
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: colors.muted, marginTop: 20 }}>{caption}</div>
      )}
    </>
  );
};

const Compare: React.FC<Extract<Art, { type: "compare" }>> = ({ left, right, winner = "right" }) => {
  const { colors } = useBrand();
  const a = useEnter(12, 16);
  const b = useEnter(22, 16);
  const col = (side: CompareSide, win: boolean, s: number, from: number) => (
    <div style={{ width: 420, borderRadius: 32, overflow: "hidden", background: "white",
      boxShadow: win ? `0 24px 60px rgba(0,0,0,0.22)` : "0 10px 30px rgba(0,0,0,0.08)",
      border: win ? `6px solid ${colors.accent}` : "6px solid transparent",
      opacity: s, transform: `translateX(${(1 - s) * from}px) scale(${win ? 1.04 : 0.98})` }}>
      <div style={{ background: win ? colors.primary : colors.muted, color: "white", textAlign: "center",
        fontFamily: SANS, fontWeight: 900, fontSize: 46, padding: "28px 16px" }}>{side.title}</div>
      <div style={{ padding: "26px 28px", display: "flex", flexDirection: "column", gap: 22 }}>
        {side.items.map((t) => (
          <div key={t} style={{ display: "flex", gap: 18, alignItems: "flex-start", fontFamily: SANS,
            fontWeight: 700, fontSize: 36, color: win ? colors.ink : colors.muted, lineHeight: 1.2 }}>
            <span style={{ color: win ? colors.secondary : "#c0392b", fontWeight: 900 }}>{win ? "✓" : "✕"}</span>
            <span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div style={{ position: "relative", display: "flex", gap: 60, alignItems: "center" }}>
      {col(left, winner === "left", a, -120)}
      {col(right, winner === "right", b, 120)}
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${b})`,
        width: 96, height: 96, borderRadius: 999, background: colors.accent, color: "white", display: "flex",
        alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40,
        boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>VS</div>
    </div>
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
    case "image":
      return art.background ? null : <Photo {...art} />;
    case "bullets":
      return <Bullets items={art.items} numbered={art.numbered} />;
    case "chart":
      return <Chart {...art} />;
    case "compare":
      return <Compare {...art} />;
  }
};

// ---------- Layout ----------
const Headline: React.FC<{ eyebrow: string; line1: string; line2: string; onDark: boolean }> = ({
  eyebrow, line1, line2, onDark,
}) => {
  const { brand: { colors }, format } = usePromo();
  const h = format === "horizontal";
  const a = useEnter(0);
  const b = useEnter(5, 14);
  const c = useEnter(10, 14);
  // Shrink long lines so each one stays on a single row of the available width
  const budget = h ? 940 : 1250;
  const fit = (text: string, max: number) => Math.min(max, Math.floor(budget / Math.max(1, text.length)));
  return (
    <div style={{ textAlign: h ? "left" : "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: 5, opacity: a,
        color: onDark ? "rgba(255,255,255,0.85)" : colors.muted }}>
        {eyebrow}
      </div>
      <div style={{ width: 420 * a, height: 4, background: colors.accent,
        margin: h ? "24px 0 50px" : "24px auto 50px" }} />
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: fit(line1, 104), lineHeight: 1.05,
        whiteSpace: "nowrap", color: onDark ? "white" : colors.ink, opacity: b,
        transform: `translateY(${(1 - b) * 60}px)` }}>
        {line1}
      </div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: fit(line2, 112), lineHeight: 1.1,
        whiteSpace: "nowrap", color: colors.accent, opacity: c, transform: `translateY(${(1 - c) * 60}px)` }}>
        {line2}
      </div>
    </div>
  );
};

const BackgroundPhoto: React.FC<{ s: string }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { format } = usePromo();
  const shade = format === "horizontal"
    ? "linear-gradient(90deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0.1) 100%)"
    : "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.2) 100%)";
  return (
    <AbsoluteFill>
      <Img src={src(s)} style={{ width: "100%", height: "100%", objectFit: "cover",
        transform: `scale(${1.05 + frame * 0.0008})` }} />
      <AbsoluteFill style={{ background: shade }} />
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ eyebrow: string; line1: string; line2: string; art?: Art }> = ({ art, ...hl }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { format } = usePromo();
  const h = format === "horizontal";
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const s = useEnter(12, 15);
  const bg = art?.type === "image" && art.background ? art.src : null;
  const textBox: React.CSSProperties = h
    ? { position: "absolute", left: 110, top: 0, bottom: 0, width: bg ? 1100 : 760,
        display: "flex", flexDirection: "column", justifyContent: "center" }
    : { position: "absolute", left: 0, right: 0, top: bg ? 560 : 230 };
  const artBox: React.CSSProperties = h
    ? { position: "absolute", left: 900, right: 60, top: 100, bottom: 80 }
    : { position: "absolute", left: 0, right: 0, top: 900, bottom: 120 };
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {bg && <BackgroundPhoto s={bg} />}
      <div style={textBox}>
        <Headline {...hl} onDark={!!bg} />
      </div>
      {art && !bg && (
        <div style={{ ...artBox, display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column", opacity: Math.min(1, s * 1.4), transform: `scale(${0.7 + s * 0.3})` }}>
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

// The logo turns white while a full-screen photo is behind it
const TopLogo: React.FC<{ data: PromoData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const i = data.cuts.findIndex((c, k) => t >= c && t < data.cuts[k + 1]);
  const art = data.scenes[Math.max(0, i)]?.art;
  const onDark = art?.type === "image" && !!art.background;
  const h = data.format === "horizontal";
  return (
    <div style={{ position: "absolute", top: h ? 50 : 60, left: h ? 110 : 0, right: h ? undefined : 0,
      textAlign: h ? "left" : "center" }}>
      <Logo size={h ? 44 : 52} onDark={onDark} />
    </div>
  );
};

export const PromoVertical: React.FC<{ data: PromoData }> = ({ data }) => {
  const { brand, cuts, scenes, audio } = data;
  if (cuts.length !== scenes.length + 1) {
    throw new Error(`${data.id}: cuts needs ${scenes.length + 1} values (one per scene plus the end), got ${cuts.length}`);
  }
  return (
    <PromoCtx.Provider value={{ brand, format: data.format ?? "vertical" }}>
      <AbsoluteFill style={{ background: brand.colors.background }}>
        {audio && <Audio src={staticFile(audio)} />}
        {scenes.map((s, i) => {
          const from = Math.round(cuts[i] * FPS);
          const to = Math.round(cuts[i + 1] * FPS);
          return (
            <Sequence key={i} from={from} durationInFrames={to - from}>
              <Scene {...s} />
            </Sequence>
          );
        })}
        <TopLogo data={data} />
        <Progress total={durationOf(data)} />
      </AbsoluteFill>
    </PromoCtx.Provider>
  );
};
