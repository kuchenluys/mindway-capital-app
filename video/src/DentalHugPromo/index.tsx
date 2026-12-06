import React from "react";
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

// Brand colours taken from the client's original promo
const CREAM = "#f6f0e3";
const BLUE = "#1f4e9c";
const SKY = "#1c75bc";
const ORANGE = "#e8742a";
const INK = "#1b1b1b";
const GREY = "#6b6259";
const WA_GREEN = "#25d366";
const SERIF = "Georgia, 'DejaVu Serif', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

export const FPS = 30;
export const DENTALHUG_DURATION = Math.round(40.6 * FPS);

// Scene cuts, in seconds, measured from the original video so the voice stays in sync
const CUTS = [0, 3.5, 7.5, 11, 14.5, 16.75, 20.5, 25.25, 29.75, 34.75, 40.6];

const TREATMENTS = [
  "Resinas", "Carillas", "Coronas", "Incrustaciones", "Prótesis totales",
  "Prótesis removibles", "Prótesis fija", "Aclaramiento", "Ortodoncia",
  "Retenedores", "Implantes dentales", "Extracciones",
  "Cirugía de tercer molar", "Endodoncia", "Tratamientos periodontales",
];

const useEnter = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

// ---------- Icons ----------
const Tooth: React.FC<{ size: number; color?: string }> = ({ size, color = SKY }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M30 8c-14 0-22 12-20 28 2 14 8 20 10 34 2 12 4 24 12 24 7 0 7-16 10-24 2-6 4-8 8-8s6 2 8 8c3 8 3 24 10 24 8 0 10-12 12-24 2-14 8-20 10-34 2-16-6-28-20-28-10 0-14 6-20 6S40 8 30 8z"
      fill="white"
      stroke={color}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  </svg>
);

const Sparkle: React.FC<{ x: number; y: number; delay: number; size?: number }> = ({
  x, y, delay, size = 60,
}) => {
  const frame = useCurrentFrame();
  const t = (frame - delay) / 20;
  const s = Math.max(0, Math.sin(Math.max(0, t) * Math.PI)) * (t < 1 ? 1 : 0.6 + 0.4 * Math.sin(t * 3));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      style={{ position: "absolute", left: x, top: y, transform: `scale(${s})` }}
    >
      <path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill={ORANGE} />
    </svg>
  );
};

const Shield: React.FC = () => (
  <svg width={340} height={400} viewBox="0 0 100 118">
    <path d="M50 4 L92 20 V56 C92 84 72 104 50 114 C28 104 8 84 8 56 V20 Z" fill={SKY} />
    <path d="M30 60 L45 75 L72 44" fill="none" stroke="white" strokeWidth={9}
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Card: React.FC = () => (
  <div
    style={{
      width: 620, height: 380, borderRadius: 36, padding: 50, boxSizing: "border-box",
      background: `linear-gradient(135deg, ${BLUE}, ${SKY})`, color: "white",
      fontFamily: SANS, boxShadow: "0 30px 60px rgba(31,78,156,0.35)",
      display: "flex", flexDirection: "column", justifyContent: "space-between",
    }}
  >
    <div style={{ width: 110, height: 80, borderRadius: 14, background: "#f5c96b" }} />
    <div style={{ fontSize: 44, letterSpacing: 6 }}>•••• •••• •••• 2026</div>
    <div style={{ fontSize: 34, fontWeight: 700 }}>Pago a meses</div>
  </div>
);

const Pin: React.FC = () => (
  <svg width={300} height={400} viewBox="0 0 60 80">
    <path d="M30 2C15 2 4 13 4 28c0 20 26 48 26 48s26-28 26-48C56 13 45 2 30 2z" fill={ORANGE} />
    <circle cx={30} cy={28} r={11} fill="white" />
  </svg>
);

// ---------- Layout pieces ----------
const Header: React.FC = () => (
  <div
    style={{
      position: "absolute", top: 60, left: 0, right: 0, textAlign: "center",
      fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: 6, color: BLUE,
    }}
  >
    DENTAL<span style={{ color: SKY }}>HUG</span>
  </div>
);

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", bottom: 0, left: 0, height: 14, background: ORANGE,
      width: `${(frame / DENTALHUG_DURATION) * 100}%` }} />
  );
};

const Headline: React.FC<{ eyebrow: string; line1: string; line2: string }> = ({
  eyebrow, line1, line2,
}) => {
  const a = useEnter(0);
  const b = useEnter(5, 14);
  const c = useEnter(10, 14);
  // Shrink long lines so each one stays on a single row
  const fit = (text: string, max: number) => Math.min(max, Math.floor(1250 / text.length));
  return (
    <div style={{ textAlign: "center", marginTop: 230 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, letterSpacing: 5,
        color: GREY, opacity: a }}>
        {eyebrow}
      </div>
      <div style={{ width: 420 * a, height: 4, background: ORANGE, margin: "24px auto 50px" }} />
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: fit(line1, 104), lineHeight: 1.05, whiteSpace: "nowrap",
        color: INK, opacity: b, transform: `translateY(${(1 - b) * 60}px)` }}>
        {line1}
      </div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: fit(line2, 112), lineHeight: 1.1, whiteSpace: "nowrap",
        color: ORANGE, opacity: c, transform: `translateY(${(1 - c) * 60}px)` }}>
        {line2}
      </div>
    </div>
  );
};

const Scene: React.FC<{
  eyebrow: string; line1: string; line2: string; children?: React.ReactNode;
}> = ({ eyebrow, line1, line2, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const art = useEnter(12, 15);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Headline eyebrow={eyebrow} line1={line1} line2={line2} />
      <div
        style={{
          position: "absolute", top: 900, left: 0, right: 0, bottom: 120,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column", opacity: Math.min(1, art * 1.4),
          transform: `scale(${0.7 + art * 0.3})`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const Pill: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({
  children, bg = BLUE, color = "white",
}) => (
  <div style={{ background: bg, color, fontFamily: SANS, fontWeight: 800, fontSize: 48,
    padding: "22px 54px", borderRadius: 999, marginTop: 40 }}>
    {children}
  </div>
);

// ---------- Scene-specific art ----------
const CountUp: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [12, 45], [0, 20], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  }));
  return (
    <>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 340, color: SKY, lineHeight: 1 }}>
        {n}%
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, color: BLUE }}>
        en resinas dentales
      </div>
    </>
  );
};

const Price: React.FC = () => (
  <>
    <div style={{ fontFamily: SANS, fontSize: 56, fontWeight: 700, color: GREY }}>
      Removibles o totales
    </div>
    <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: BLUE, marginTop: 30 }}>
      desde
    </div>
    <div style={{ fontFamily: SANS, fontSize: 230, fontWeight: 900, color: BLUE, lineHeight: 1 }}>
      $1,500
    </div>
  </>
);

const TreatmentList: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18,
      padding: "0 60px" }}>
      {TREATMENTS.map((t, i) => {
        const s = spring({ frame: frame - 10 - i * 4, fps, config: { damping: 14 } });
        return (
          <div key={t} style={{
            fontFamily: SANS, fontSize: 36, fontWeight: 700,
            color: i % 3 === 0 ? "white" : BLUE,
            background: i % 3 === 0 ? SKY : "white",
            border: `3px solid ${SKY}`, borderRadius: 999, padding: "12px 28px",
            transform: `scale(${s})`,
          }}>
            {t}
          </div>
        );
      })}
    </div>
  );
};

const WhatsApp: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  return (
    <>
      <div style={{ fontFamily: SANS, fontSize: 60, fontWeight: 700, color: GREY }}>
        Agenda tu cita
      </div>
      <div style={{
        marginTop: 40, background: WA_GREEN, color: "white", borderRadius: 999,
        padding: "36px 70px", fontFamily: SANS, fontWeight: 900, fontSize: 90,
        transform: `scale(${pulse})`, boxShadow: "0 20px 50px rgba(37,211,102,0.4)",
      }}>
        228 335 1577
      </div>
    </>
  );
};

const EndCard: React.FC = () => (
  <>
    <Tooth size={260} />
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 90, color: BLUE, letterSpacing: 6,
      marginTop: 30 }}>
      DENTAL<span style={{ color: SKY }}>HUG</span>
    </div>
    <div style={{ fontFamily: SANS, fontSize: 48, color: GREY, marginTop: 10 }}>
      Odontología · @dentalhug_
    </div>
    <Pill bg={WA_GREEN}>WhatsApp 228 335 1577</Pill>
  </>
);

// ---------- Composition ----------
const SCENES: Array<{ eyebrow: string; line1: string; line2: string; art: React.ReactNode }> = [
  {
    eyebrow: "DENTALHUG · ODONTOLOGÍA", line1: "¿YA FUISTE A TU", line2: "LIMPIEZA DENTAL?",
    art: (
      <div style={{ position: "relative" }}>
        <Tooth size={460} />
        <Sparkle x={-40} y={20} delay={20} />
        <Sparkle x={400} y={-10} delay={28} size={80} />
        <Sparkle x={380} y={300} delay={36} size={50} />
      </div>
    ),
  },
  { eyebrow: "CUIDADO PREVENTIVO", line1: "PREVENIR ES", line2: "MEJOR QUE CURAR", art: <Shield /> },
  { eyebrow: "PROMOCIÓN", line1: "RESINAS", line2: "20% DESCUENTO", art: <CountUp /> },
  { eyebrow: "PRÓTESIS", line1: "PRÓTESIS", line2: "ACCESIBLES", art: <Price /> },
  { eyebrow: "PAGOS", line1: "TARJETA A", line2: "MENSUALIDADES", art: <Card /> },
  {
    eyebrow: "MEMBRESÍA DENTAL", line1: "LIMPIEZAS DE", line2: "RUTINA",
    art: (
      <>
        <Tooth size={360} />
        <Pill>Membresía dental</Pill>
      </>
    ),
  },
  { eyebrow: "MEMBRESÍA DENTAL", line1: "DESCUENTOS Y", line2: "CITAS PRIORITARIAS", art: <TreatmentList /> },
  {
    eyebrow: "UBICACIÓN", line1: "EN CALLE", line2: "LAURELES",
    art: (
      <>
        <Pin />
        <Pill bg={ORANGE}>Calle Laureles</Pill>
      </>
    ),
  },
  { eyebrow: "AGENDA TU CITA", line1: "ESCRÍBENOS", line2: "POR WHATSAPP", art: <WhatsApp /> },
  { eyebrow: "DENTALHUG", line1: "LUCE SANO,", line2: "LUCE BIEN", art: <EndCard /> },
];

export const DentalHugPromo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Audio src={staticFile("dentalhug/voz.m4a")} />
      <Header />
      {SCENES.map((s, i) => {
        const from = Math.round(CUTS[i] * FPS);
        const to = Math.round(CUTS[i + 1] * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Scene eyebrow={s.eyebrow} line1={s.line1} line2={s.line2}>
              {s.art}
            </Scene>
          </Sequence>
        );
      })}
      <Progress />
    </AbsoluteFill>
  );
};
