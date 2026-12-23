// @ts-nocheck
// Datos y componentes de apoyo. Cada dato clínico indica su fuente en FUENTES_MODULO.
import React, { useState } from "react";

// Presentaciones del Compendio/Cuadro Básico IMSS, grupo Anestesia. c = concentración por mL.
export const PRESENTACIONES = {
  "Propofol": [["200 mg/20 mL", 10]],
  "Etomidato": [["20 mg/10 mL", 2]],
  "Ketamina": [["500 mg/10 mL", 50]],
  "Midazolam": [["5 mg/5 mL", 1], ["15 mg/3 mL", 5], ["50 mg/10 mL", 5]],
  "Fentanilo": [["0.5 mg/10 mL", 50]],
  "Lidocaína": [["1%", 10], ["2%", 20]],
  "Rocuronio": [["50 mg/5 mL", 10]],
  "Vecuronio": [["4 mg/1 mL", 4]],
  "Succinilcolina": [["40 mg/2 mL", 20]],
};

export const CONC_AL = {
  "Lidocaína": [["1%", 10], ["2%", 20]],
  "Bupivacaína": [["0.25%", 2.5], ["0.5%", 5]],
  "Ropivacaína": [["0.2%", 2], ["0.75%", 7.5]],
};

const redondea = (x) => (x < 10 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10);

export function aMl(dosis, conc) {
  return redondea(dosis / conc);
}

export function DrugTable({ title, lista, peso }) {
  const [elegida, setElegida] = useState({});
  return (
    <div className="mb-6">
      <div className="text-xs font-semibold text-slate-300 mb-2">{title}</div>
      <div className="space-y-2">
        {(peso ?? lista).map((f) => {
          const pres = PRESENTACIONES[f.nombre.split(" (")[0]] ?? [];
          const i = elegida[f.nombre] ?? 0;
          return (
            <div key={f.nombre} className="border-b border-slate-800/70 pb-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-slate-200">{f.nombre}</span>
                <span className="font-mono text-emerald-300 tabular-nums text-sm text-right">
                  {peso ? `${f.lowVal} – ${f.highVal} ${f.unidad}` : `${f.low} – ${f.high} ${f.unidad}/kg`}
                </span>
              </div>
              {peso && pres.length > 0 && (
                <div className="flex items-center justify-between gap-2 mt-1">
                  {pres.length > 1 ? (
                    <select value={i} onChange={(e) => setElegida((s) => ({ ...s, [f.nombre]: Number(e.target.value) }))} className="bg-slate-900 border border-slate-700 rounded text-xs text-slate-300 px-1 py-0.5">
                      {pres.map(([n], k) => <option key={n} value={k}>{n}</option>)}
                    </select>
                  ) : (
                    <span className="text-xs text-slate-400">{pres[0][0]}</span>
                  )}
                  <span className="font-mono text-cyan-300 text-sm">{aMl(f.lowVal, pres[i][1])} – {aMl(f.highVal, pres[i][1])} mL</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Dosis habituales: Keech, Anestesia. Secretos 6a ed, tabla 19.1.
export const AMINAS = [
  { nombre: "Norepinefrina", min: 0.02, max: 0.5, dil: [[4, 250], [8, 250]] },
  { nombre: "Adrenalina", min: 0.02, max: 0.5, dil: [[4, 250]] },
  { nombre: "Dopamina", min: 0.5, max: 20, dil: [[200, 250], [400, 250]] },
  { nombre: "Dobutamina", min: 2, max: 20, dil: [[250, 250], [500, 250]] },
  { nombre: "Fenilefrina", min: 0.5, max: 1.4, nota: "En choque vasodilatador, hasta 6.", dil: [] },
  { nombre: "Milrinona", min: 0.125, max: 0.75, dil: [] },
];

export function Aviso({ children, fuerte }) {
  if (!children) return null;
  return (
    <div role="alert" className={`rounded-md border px-3 py-2 text-xs leading-relaxed mb-4 ${fuerte ? "border-red-500/70 bg-red-500/10 text-red-200" : "border-amber-500/60 bg-amber-500/10 text-amber-200"}`}>
      ⚠️ {children}
    </div>
  );
}

export function Formula({ children }) {
  return (
    <details className="mt-1">
      <summary className="text-xs text-slate-400 cursor-pointer underline">Ver fórmula</summary>
      <div className="text-xs text-slate-300 mt-1">{children}</div>
    </details>
  );
}

// Caprini 2005 (formulario de la American Society of Plastic Surgeons).
export const CAPRINI = [
  { pts: 1, items: ["Edad 41–60 años", "Cirugía menor programada", "Cirugía mayor en el último mes", "Várices", "Enfermedad inflamatoria intestinal", "Edema actual de piernas", "IMC mayor de 25", "Infarto agudo de miocardio", "Insuficiencia cardiaca (<1 mes)", "Sepsis (<1 mes)", "Enfermedad pulmonar grave o neumonía (<1 mes)", "EPOC o función pulmonar anormal", "Paciente médico en reposo en cama", "Anticonceptivos o reemplazo hormonal", "Embarazo o puerperio (<1 mes)", "Antecedente obstétrico (óbito, abortos recurrentes, parto pretérmino con toxemia o restricción del crecimiento)", "Otro factor de riesgo"] },
  { pts: 2, items: ["Edad 60–74 años", "Cirugía artroscópica", "Cáncer actual o previo", "Cirugía mayor de más de 45 min", "Laparoscopia de más de 45 min", "En cama más de 72 h", "Yeso o inmovilizador (<1 mes)", "Acceso venoso central"] },
  { pts: 3, items: ["Edad de 75 años o más", "TVP o TEP previa", "Antecedente familiar de trombosis", "Factor V Leiden", "Protrombina 20210A", "Homocisteína elevada", "Anticoagulante lúpico", "Anticardiolipinas elevadas", "Trombocitopenia por heparina", "Otra trombofilia"] },
  { pts: 5, items: ["Artroplastia mayor electiva de extremidad inferior", "Fractura de cadera, pelvis o pierna (<1 mes)", "EVC (<1 mes)", "Politrauma (<1 mes)", "Lesión medular aguda con parálisis (<1 mes)"] },
];

export function Caprini({ sel, setSel }) {
  const total = CAPRINI.reduce((s, g) => s + g.items.filter((t) => sel[t]).length * g.pts, 0);
  const riesgo = total === 0 ? "Muy bajo" : total <= 2 ? "Bajo" : total <= 4 ? "Moderado" : "Alto";
  return (
    <div>
      <div className="py-2 mb-2 border-b border-emerald-400/40 flex justify-between items-center">
        <span className="text-sm text-slate-200">Caprini: <b className="text-emerald-300">{total} {total === 1 ? "pt" : "pts"}</b></span>
        <span className="text-sm text-emerald-300">Riesgo {riesgo.toLowerCase()}</span>
      </div>
      {CAPRINI.map((g) => (
        <details key={g.pts} className="mb-2 border border-slate-800 rounded-md">
          <summary className="px-3 py-2.5 text-sm text-slate-200 cursor-pointer">Factores de {g.pts} {g.pts === 1 ? "punto" : "puntos"} ({g.items.filter((t) => sel[t]).length} marcados)</summary>
          {g.items.map((t) => (
            <label key={t} className="flex items-start gap-3 px-3 py-2 border-t border-slate-800/60">
              <input type="checkbox" className="accent-emerald-400 w-4 h-4 mt-0.5 shrink-0" checked={!!sel[t]} onChange={(e) => setSel((s) => ({ ...s, [t]: e.target.checked }))} />
              <span className="text-sm text-slate-300">{t}</span>
            </label>
          ))}
        </details>
      ))}
    </div>
  );
}

export function anionGap(na, cl, hco3, alb) {
  const n = parseFloat(na), c = parseFloat(cl), h = parseFloat(hco3), a = parseFloat(alb);
  if ([n, c, h].some((x) => isNaN(x))) return null;
  const ag = n - (c + h);
  const corregido = isNaN(a) ? null : ag + 2 * (4 - a);
  const usado = corregido ?? ag;
  let delta = null;
  // Delta-delta solo con brecha elevada (>13) y HCO3 < 24. Brecha normal 12 (supuesto, no viene de Barash).
  if (usado > 13 && h < 24) delta = (usado - 12) / (24 - h);
  const r = (x) => (x == null ? null : Math.round(x * 10) / 10);
  return { ag: r(ag), corregido: r(corregido), usado: r(usado), delta: r(delta) };
}

const SIN = "Sin fuente verificada todavía.";
export const FUENTES_MODULO = {
  peso: ["Peso predicho: Barash, Anestesia Clínica 8a ed, PDF p. 2041.", "Peso ideal y corregido: Márquez Cabrera A., Guía de valoración preanestésica, p. 8."],
  ett: ["Fórmula pediátrica: Barash 8a ed, PDF p. 1984 (con globo, mayores de 2 años).", "Menores de 1 año y adulto: " + SIN],
  ventmec: ["Vt con peso predicho y valores de referencia: " + SIN],
  aminas: ["Rangos: Keech, Anestesia. Secretos 6a ed, tabla 19.1 (PDF p. 402).", "Fenilefrina: etiqueta FDA (DailyMed): 0.5–1.4 en perioperatorio, hasta 6 en choque vasodilatador.", "Las diluciones sugeridas son de uso común, sin fuente formal: confirma la de tu hospital."],
  induccion: ["Barash 8a ed, PDF p. 1847; Secretos 6a ed, PDF pp. 330 y 356.", "Vecuronio difiere: Secretos da 0.1–0.2 mg/kg.", "Fentanilo y lidocaína: fuentes secundarias en línea.", "Presentaciones: Cuadro Básico IMSS, grupo Anestesia."],
  anestlocales: ["mg/kg: Secretos 6a ed, PDF p. 1315; NCBI Bookshelf NBK574554.", "Ropivacaína sin epinefrina difiere: otra fuente da 2.5 mg/kg.", "Topes absolutos: fuentes en línea; el de ropivacaína con epinefrina, sin confirmar."],
  balance: ["Holliday-Segar: Pocket Anesthesia Reference Card, p. 1.", "Tercer espacio: Márquez Cabrera, p. 7; Barash y Secretos lo cuestionan."],
  gasometria: ["Winter: Barash 8a ed, PDF p. 2242.", "Brecha aniónica y delta-delta: Barash 8a ed, PDF p. 619."],
  hco3: ["0.2 × peso × déficit: drugs.com, dosis de bicarbonato de sodio."],
  calcio: ["Secretos 6a ed, PDF p. 215. Preferir calcio iónico."],
  apfel: ["Score: Barash 8a ed, PDF p. 972.", "Profilaxis y dosis: Gan TJ y cols., Fifth Consensus Guidelines for PONV, Anesth Analg 2026;143(3):497-513 (tabla 1 y figura 2)."],
  sangrado: ["Volemia y sangrado permisible: Barash 8a ed, PDF p. 1998."],
  viaaerea: [SIN],
  scores: ["Caprini 2005: formulario de la American Society of Plastic Surgeons. Cortes de riesgo: " + SIN, "ASA: " + SIN],
  referencia: ["VPP: Barash 8a ed, PDF p. 1665.", "Resto de valores hemodinámicos: " + SIN],
  potasio: ["Barash 8a ed, PDF p. 693."],
};

export function Fuentes({ id }) {
  const f = FUENTES_MODULO[id];
  if (!f) return null;
  return (
    <details key={id} className="mt-8 border border-slate-800 rounded-md max-w-2xl">
      <summary className="px-3 py-2.5 text-sm text-slate-200 cursor-pointer">📚 Fuentes de este módulo</summary>
      <ul className="px-3 pb-3 space-y-1.5 text-xs text-slate-300 list-disc list-inside">
        {f.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </details>
  );
}
