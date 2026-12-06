import type { PromoData, PromoScene } from "../PromoVertical/types";
import { DENTALHUG } from "./dentalhug-abril";

// Demo of the presentation scene types (photo, bullets, chart, comparison) in both formats.
// The chart numbers are EXAMPLE data, not real figures — replace them before publishing.
const scenes: PromoScene[] = [
  { eyebrow: "PROMOCIONES DE ABRIL", line1: "TU SONRISA,", line2: "NUESTRA PRIORIDAD",
    art: { type: "image", src: "img/promo-abril.jpg", background: true } },
  { eyebrow: "MEMBRESÍA DENTAL", line1: "¿QUÉ INCLUYE", line2: "TU MEMBRESÍA?",
    art: { type: "bullets", items: [
      "Limpiezas de rutina",
      "Descuentos en tratamientos",
      "Citas prioritarias",
      "Pago con tarjeta a mensualidades",
    ] } },
  { eyebrow: "EJEMPLO DE GRÁFICA", line1: "PACIENTES", line2: "POR MES",
    art: { type: "chart", kind: "bar", caption: "Datos de ejemplo",
      data: [
        { label: "Ene", value: 120 }, { label: "Feb", value: 150 }, { label: "Mar", value: 190 },
        { label: "Abr", value: 260 },
      ] } },
  { eyebrow: "EJEMPLO DE GRÁFICA", line1: "CRECIMIENTO", line2: "CONSTANTE",
    art: { type: "chart", kind: "line", suffix: "%", caption: "Datos de ejemplo",
      data: [
        { label: "T1", value: 8 }, { label: "T2", value: 12 }, { label: "T3", value: 15 },
        { label: "T4", value: 22 },
      ] } },
  { eyebrow: "MEMBRESÍA DENTAL", line1: "SIN MEMBRESÍA", line2: "VS CON MEMBRESÍA",
    art: { type: "compare",
      left: { title: "Sin", items: ["Precio normal", "Esperas por cita", "Pago de contado"] },
      right: { title: "Con", items: ["Descuentos", "Citas prioritarias", "Limpiezas de rutina"] } } },
  { eyebrow: "PRÓTESIS", line1: "PRÓTESIS", line2: "ACCESIBLES",
    art: { type: "image", src: "img/protesis.jpg", fit: "contain", caption: "Removibles o totales desde $1,500" } },
  { eyebrow: "AGENDA TU CITA", line1: "LUCE SANO,", line2: "LUCE BIEN",
    art: { type: "endcard", icon: "tooth", phone: "228 335 1577" } },
];

const cuts = [0, 4, 9, 13.5, 18, 22.5, 27, 31];

export const ejemploHorizontal: PromoData = {
  id: "Ejemplo-Presentacion-Horizontal", format: "horizontal", brand: DENTALHUG, cuts, scenes,
};

export const ejemploVertical: PromoData = {
  id: "Ejemplo-Presentacion-Vertical", format: "vertical", brand: DENTALHUG, cuts, scenes,
};
