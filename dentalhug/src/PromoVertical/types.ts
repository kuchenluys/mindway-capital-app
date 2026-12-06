// Data model for one vertical promo video. A new video = a new PromoData object.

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

/** The illustration under the headline. Pick one type per scene. */
export type Art =
  | { type: "icon"; icon: IconName; sparkles?: boolean; pill?: string }
  | { type: "count"; value: number; suffix?: string; prefix?: string; caption?: string }
  | { type: "price"; above?: string; label?: string; amount: string }
  | { type: "chips"; items: string[] }
  | { type: "card"; label: string }
  | { type: "whatsapp"; label?: string; phone: string }
  | { type: "endcard"; icon?: IconName; phone?: string };

export type PromoScene = {
  eyebrow: string; // small caps label above the rule
  line1: string; // dark headline line
  line2: string; // accent headline line
  art?: Art;
};

export type PromoData = {
  /** Composition id: letters, numbers and dashes only */
  id: string;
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
