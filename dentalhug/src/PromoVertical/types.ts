// Data model for one promo video or presentation. A new video = a new PromoData object.

export type Brand = {
  /** Logo text split in two so the second half can be a different colour, e.g. ["DENTAL", "HUG"] */
  name: [string, string];
  /** Shown under the logo on the closing card, e.g. "Odontología · @dentalhug_" */
  tagline?: string;
  colors: {
    background: string; // page colour, e.g. cream
    primary: string; // logo / dark accent, e.g. navy
    secondary: string; // icons / numbers, e.g. sky blue
    accent: string; // second headline line, rules, progress bar
    ink: string; // first headline line
    muted: string; // eyebrows and small text
  };
};

export type IconName = "tooth" | "shield" | "card" | "pin" | "heart" | "star" | "check";

export type CompareSide = { title: string; items: string[] };

/** The illustration next to / under the headline. Pick one type per scene. */
export type Art =
  | { type: "icon"; icon: IconName; sparkles?: boolean; pill?: string }
  | { type: "count"; value: number; suffix?: string; prefix?: string; caption?: string }
  | { type: "price"; above?: string; label?: string; amount: string }
  | { type: "chips"; items: string[] }
  | { type: "card"; label: string }
  | { type: "whatsapp"; label?: string; phone: string }
  | { type: "endcard"; icon?: IconName; phone?: string }
  /**
   * Photo. `src` is a file under public/ (e.g. "img/doctora.jpg") or an https URL.
   * background: true → the photo fills the whole screen behind the headline (dark overlay).
   */
  | { type: "image"; src: string; background?: boolean; caption?: string; fit?: "cover" | "contain" }
  /** 2–6 points that appear one after another */
  | { type: "bullets"; items: string[]; numbered?: boolean }
  /** Bar or line chart, 2–8 values */
  | {
      type: "chart";
      kind: "bar" | "line";
      data: { label: string; value: number }[];
      prefix?: string;
      suffix?: string;
      caption?: string;
    }
  /** Two columns side by side: before/after, plan A/plan B. `winner` gets the highlight (default right). */
  | { type: "compare"; left: CompareSide; right: CompareSide; winner?: "left" | "right" };

export type PromoScene = {
  eyebrow: string; // small caps label above the rule
  line1: string; // dark headline line
  line2: string; // accent headline line
  art?: Art;
};

export type Format = "vertical" | "horizontal";

export type PromoData = {
  /** Composition id: letters, numbers and dashes only */
  id: string;
  /** vertical = 1080x1920 (Reels/TikTok, default) · horizontal = 1920x1080 (presentations/YouTube) */
  format?: Format;
  brand: Brand;
  /** Audio file under public/, e.g. "audio/dentalhug-abril.m4a". Optional. */
  audio?: string;
  /**
   * Scene start times in seconds plus the end time as the last value,
   * so cuts.length === scenes.length + 1. Use the voiceover's timing.
   */
  cuts: number[];
  scenes: PromoScene[];
};
