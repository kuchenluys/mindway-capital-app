import type { Brand, PromoData } from "../PromoVertical/types";

export const DENTALHUG: Brand = {
  name: ["DENTAL", "HUG"],
  tagline: "Odontología · @dentalhug_",
  colors: {
    background: "#f6f0e3",
    primary: "#1f4e9c",
    secondary: "#1c75bc",
    accent: "#e8742a",
    ink: "#1b1b1b",
    muted: "#6b6259",
  },
};

export const dentalhugAbril: PromoData = {
  id: "DentalHug-Abril",
  brand: DENTALHUG,
  audio: "audio/dentalhug-abril.m4a",
  cuts: [0, 3.5, 7.5, 11, 14.5, 16.75, 20.5, 25.25, 29.75, 34.75, 40.6],
  scenes: [
    { eyebrow: "DENTALHUG · ODONTOLOGÍA", line1: "¿YA FUISTE A TU", line2: "LIMPIEZA DENTAL?",
      art: { type: "icon", icon: "tooth", sparkles: true } },
    { eyebrow: "CUIDADO PREVENTIVO", line1: "PREVENIR ES", line2: "MEJOR QUE CURAR",
      art: { type: "icon", icon: "shield" } },
    { eyebrow: "PROMOCIÓN", line1: "RESINAS", line2: "20% DESCUENTO",
      art: { type: "count", value: 20, suffix: "%", caption: "en resinas dentales" } },
    { eyebrow: "PRÓTESIS", line1: "PRÓTESIS", line2: "ACCESIBLES",
      art: { type: "price", above: "Removibles o totales", label: "desde", amount: "$1,500" } },
    { eyebrow: "PAGOS", line1: "TARJETA A", line2: "MENSUALIDADES",
      art: { type: "card", label: "Pago a meses" } },
    { eyebrow: "MEMBRESÍA DENTAL", line1: "LIMPIEZAS DE", line2: "RUTINA",
      art: { type: "icon", icon: "tooth", pill: "Membresía dental" } },
    { eyebrow: "MEMBRESÍA DENTAL", line1: "DESCUENTOS Y", line2: "CITAS PRIORITARIAS",
      art: { type: "chips", items: [
        "Resinas", "Carillas", "Coronas", "Incrustaciones", "Prótesis totales",
        "Prótesis removibles", "Prótesis fija", "Aclaramiento", "Ortodoncia",
        "Retenedores", "Implantes dentales", "Extracciones",
        "Cirugía de tercer molar", "Endodoncia", "Tratamientos periodontales",
      ] } },
    { eyebrow: "UBICACIÓN", line1: "EN CALLE", line2: "LAURELES",
      art: { type: "icon", icon: "pin", pill: "Calle Laureles" } },
    { eyebrow: "AGENDA TU CITA", line1: "ESCRÍBENOS", line2: "POR WHATSAPP",
      art: { type: "whatsapp", label: "Agenda tu cita", phone: "228 335 1577" } },
    { eyebrow: "DENTALHUG", line1: "LUCE SANO,", line2: "LUCE BIEN",
      art: { type: "endcard", icon: "tooth", phone: "228 335 1577" } },
  ],
};
