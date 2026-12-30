// @ts-nocheck
import React, { useState, useMemo } from "react";
import { DrugTable, CAPRINI, AMINAS, CONC_AL, aMl, Aviso, Formula, Caprini, anionGap, Fuentes } from "./extras";

// ---------- Fórmulas y datos clínicos ----------

function pesoIdealBMI(alturaCm, sexo) {
  if (!alturaCm || alturaCm <= 0) return null;
  const alturaM = alturaCm / 100;
  const factor = sexo === "M" ? 23 : 21.5;
  return Math.round(alturaM * alturaM * factor * 100) / 100;
}

function pesoPredichoDevine(alturaCm, sexo) {
  if (!alturaCm || alturaCm <= 0) return null;
  const base = sexo === "M" ? 50 : 45.5;
  const peso = (alturaCm - 152.4) * 0.91 + base;
  return Math.round(peso * 10) / 10;
}

function pesoCorregido(pesoRealKg, pesoIdealKg, factor = 0.5) {
  const real = parseFloat(pesoRealKg);
  if (isNaN(real) || real <= 0 || pesoIdealKg == null) return null;
  return Math.round((pesoIdealKg + factor * (real - pesoIdealKg)) * 10) / 10;
}

function tuboETT(edadAnios) {
  if (edadAnios === "" || edadAnios === null) return null;
  const edad = parseFloat(edadAnios);
  if (isNaN(edad) || edad < 0) return null;
  if (edad < 1) {
    return { diametro: "3.0 – 3.5", profundidad: "9 – 10", nota: "Neonato/lactante: usar tabla por peso al nacer si <1 mes." };
  }
  if (edad <= 12) {
    const diamNC = (edad / 4 + 4).toFixed(1);
    const diamC = (edad / 4 + 3.5).toFixed(1);
    const prof = (edad / 2 + 12).toFixed(1);
    return { diametro: `${diamC} (con globo) / ${diamNC} (sin globo)`, profundidad: prof, nota: "Fórmula pediátrica (Cole / Motoyama)." };
  }
  return { diametro: "7.0 – 7.5 (♀) / 7.5 – 8.0 (♂)", profundidad: "21 (♀) / 23 (♂)", nota: "Adulto: valores estándar, ajustar por talla." };
}

function aminasMcgKgMinToMlHr(dosis, peso, mgEnBolsa, volMl) {
  const d = parseFloat(dosis), p = parseFloat(peso), mg = parseFloat(mgEnBolsa), v = parseFloat(volMl);
  if ([d, p, mg, v].some((x) => isNaN(x) || x <= 0)) return null;
  const concMcgMl = (mg * 1000) / v;
  return Math.round(((d * p * 60) / concMcgMl) * 100) / 100;
}

function aminasMlHrToMcgKgMin(mlHr, peso, mgEnBolsa, volMl) {
  const r = parseFloat(mlHr), p = parseFloat(peso), mg = parseFloat(mgEnBolsa), v = parseFloat(volMl);
  if ([r, p, mg, v].some((x) => isNaN(x) || x <= 0)) return null;
  const concMcgMl = (mg * 1000) / v;
  return Math.round(((r * concMcgMl) / (p * 60)) * 1000) / 1000;
}

const INDUCCION_DRUGS = [
  { nombre: "Propofol", low: 1.5, high: 2.5, unidad: "mg" },
  { nombre: "Etomidato", low: 0.2, high: 0.3, unidad: "mg" },
  { nombre: "Ketamina", low: 1, high: 2, unidad: "mg" },
  { nombre: "Midazolam", low: 0.1, high: 0.3, unidad: "mg" },
  { nombre: "Fentanilo", low: 1, high: 3, unidad: "mcg" },
  { nombre: "Lidocaína (adyuvante)", low: 1, high: 1.5, unidad: "mg" },
  { nombre: "Rocuronio", low: 0.6, high: 1.2, unidad: "mg" },
  { nombre: "Vecuronio", low: 0.08, high: 0.1, unidad: "mg" },
  { nombre: "Succinilcolina", low: 1, high: 1.5, unidad: "mg" },
];

const SEDACION_DRUGS = [
  { nombre: "Midazolam (sedación)", low: 0.02, high: 0.05, unidad: "mg" },
  { nombre: "Ketamina (sedación)", low: 0.2, high: 0.5, unidad: "mg" },
  { nombre: "Propofol (bolo sedación)", low: 0.5, high: 1, unidad: "mg" },
  { nombre: "Rocuronio (mantenimiento)", low: 0.1, high: 0.2, unidad: "mg" },
  { nombre: "Vecuronio (mantenimiento)", low: 0.01, high: 0.015, unidad: "mg" },
];

function dosisPorPeso(pesoKg, lista) {
  const p = parseFloat(pesoKg);
  if (isNaN(p) || p <= 0) return null;
  return lista.map((f) => ({ ...f, lowVal: Math.round(f.low * p * 100) / 100, highVal: Math.round(f.high * p * 100) / 100 }));
}

function hollidaySegar(pesoKg) {
  const p = parseFloat(pesoKg);
  if (isNaN(p) || p <= 0) return null;
  let ml = 0;
  if (p <= 10) ml = p * 4;
  else if (p <= 20) ml = 40 + (p - 10) * 2;
  else ml = 60 + (p - 20) * 1;
  return { ratoHr: Math.round(ml * 10) / 10, total24h: Math.round(ml * 24 * 10) / 10 };
}

function balanceIO(ivAdmin, hemoderivados, otrosIn, diuresis, sangrado, insensibles, otrosOut) {
  const vals = [ivAdmin, hemoderivados, otrosIn, diuresis, sangrado, insensibles, otrosOut].map((v) => parseFloat(v) || 0);
  const [iv, hemo, oin, diu, sang, ins, oout] = vals;
  const ingresos = iv + hemo + oin;
  const egresos = diu + sang + ins + oout;
  return { ingresos, egresos, balance: Math.round((ingresos - egresos) * 10) / 10 };
}

const TERCER_ESPACIO = { menor: 2, moderado: 4, severo: 6 };

function reposicionPerioperatoria(pesoKg, horasAyuno, severidad) {
  const p = parseFloat(pesoKg), h = parseFloat(horasAyuno);
  if (isNaN(p) || p <= 0 || isNaN(h) || h < 0) return null;
  const mant = hollidaySegar(p);
  if (!mant) return null;
  const mantHr = mant.ratoHr;
  const deficit = Math.round(mantHr * h * 10) / 10;
  const factor = TERCER_ESPACIO[severidad] ?? 2;
  const tercerEsp = Math.round(factor * p * 10) / 10;
  const hora1 = Math.round((deficit / 2 + mantHr + tercerEsp) * 10) / 10;
  const hora2 = Math.round((deficit / 4 + mantHr + tercerEsp) * 10) / 10;
  const hora3 = Math.round((deficit / 4 + mantHr + tercerEsp) * 10) / 10;
  return { mantHr, deficit, tercerEsp, hora1, hora2, hora3 };
}

const AL_MAX = [
  { nombre: "Lidocaína", sinEpi: 4.5, conEpi: 7, maxAbsSinEpi: 300, maxAbsConEpi: 500 },
  { nombre: "Bupivacaína", sinEpi: 2.5, conEpi: 3, maxAbsSinEpi: 175, maxAbsConEpi: 225 },
  { nombre: "Ropivacaína", sinEpi: 3, conEpi: 3, maxAbsSinEpi: 200, maxAbsConEpi: 250 },
];

function dosisMaxAL(pesoKg, conEpi) {
  const p = parseFloat(pesoKg);
  if (isNaN(p) || p <= 0) return null;
  return AL_MAX.map((f) => {
    const factor = conEpi ? f.conEpi : f.sinEpi;
    const maxAbs = conEpi ? f.maxAbsConEpi : f.maxAbsSinEpi;
    const mg = Math.min(factor * p, maxAbs);
    return { nombre: f.nombre, mg: Math.round(mg * 10) / 10, tope: maxAbs };
  });
}

function interpretarGasometria(phStr, pco2Str, hco3Str, pao2Str) {
  const pH = parseFloat(phStr), pco2 = parseFloat(pco2Str), hco3 = parseFloat(hco3Str);
  if ([pH, pco2, hco3].some((x) => isNaN(x))) return null;

  let estado = pH < 7.35 ? "Acidemia" : pH > 7.45 ? "Alcalemia" : "pH normal";
  let primario = "";
  let compensacion = "";
  let esperado = null;

  if (pH < 7.35) {
    if (hco3 < 22) {
      primario = "Acidosis metabólica";
      esperado = Math.round((1.5 * hco3 + 8) * 10) / 10;
      const diff = pco2 - esperado;
      if (Math.abs(diff) <= 2) compensacion = `Compensación respiratoria adecuada (Winter: PCO2 esperado ${esperado} ± 2)`;
      else if (diff > 2) compensacion = `PCO2 más alto de lo esperado (${esperado}) → acidosis respiratoria agregada`;
      else compensacion = `PCO2 más bajo de lo esperado (${esperado}) → alcalosis respiratoria agregada`;
    } else if (pco2 > 45) {
      primario = "Acidosis respiratoria";
      compensacion = "Aguda: HCO3 sube ~1 por cada 10 mmHg de PCO2. Crónica: HCO3 sube ~3.5–4 por cada 10 mmHg.";
    } else {
      primario = "Acidemia con componentes mixtos — valorar en contexto clínico";
    }
  } else if (pH > 7.45) {
    if (hco3 > 26) {
      primario = "Alcalosis metabólica";
      esperado = Math.round((0.7 * (hco3 - 24) + 40) * 10) / 10;
      const diff = pco2 - esperado;
      if (Math.abs(diff) <= 5) compensacion = `Compensación respiratoria adecuada (PCO2 esperado ≈ ${esperado})`;
      else compensacion = `PCO2 fuera de lo esperado (${esperado}) → trastorno respiratorio agregado`;
    } else if (pco2 < 35) {
      primario = "Alcalosis respiratoria";
      compensacion = "Aguda: HCO3 baja ~2 por cada 10 mmHg de PCO2. Crónica: HCO3 baja ~5 por cada 10 mmHg.";
    } else {
      primario = "Alcalemia con componentes mixtos — valorar en contexto clínico";
    }
  } else {
    primario = "pH normal — puede ser normalidad o un trastorno mixto compensado";
  }

  let oxigenacion = null;
  const pao2 = parseFloat(pao2Str);
  if (!isNaN(pao2)) {
    if (pao2 >= 80) oxigenacion = "Oxigenación normal";
    else if (pao2 >= 60) oxigenacion = "Hipoxemia leve";
    else oxigenacion = "Hipoxemia moderada-severa";
  }

  return { estado, primario, compensacion, oxigenacion };
}

const APFEL_ITEMS = [
  { id: "mujer", label: "Sexo femenino" },
  { id: "nofumador", label: "No fumador(a)" },
  { id: "antecedente", label: "Antecedente de NVPO o cinetosis" },
  { id: "opioides", label: "Uso de opioides postoperatorios" },
];
const APFEL_RIESGO = { 0: "~10%", 1: "~20%", 2: "~40%", 3: "~60%", 4: "~80%" };

const MALLAMPATI = [
  { clase: "I", desc: "Paladar blando, úvula y pilares amigdalinos visibles por completo." },
  { clase: "II", desc: "Paladar blando y úvula visibles, pilares parcialmente ocultos." },
  { clase: "III", desc: "Solo paladar blando y base de la úvula visibles." },
  { clase: "IV", desc: "Solo paladar duro visible." },
];

const ASA_CLASES = [
  { clase: "I", desc: "Paciente sano.", ej: {
    adulto: "Sano, no fumador, consumo nulo o mínimo de alcohol.",
    pediatrico: "Sano (sin enfermedad aguda ni crónica), percentil de IMC normal para la edad.",
  } },
  { clase: "II", desc: "Enfermedad sistémica leve, sin limitación funcional.", ej: {
    adulto: "Solo enfermedades leves, sin limitación funcional sustancial: fumador actual, bebedor social, embarazo, obesidad (30 < IMC < 40), DM/HTA bien controladas, enfermedad pulmonar leve.",
    pediatrico: "Cardiopatía congénita asintomática, arritmias bien controladas, asma sin exacerbación, epilepsia bien controlada, diabetes mellitus no insulinodependiente, percentil de IMC anormal para la edad, SAHOS leve/moderado, estado oncológico en remisión, autismo con limitaciones leves.",
    obstetrico: "Embarazo normal*, HTA gestacional bien controlada, preeclampsia controlada sin datos de severidad, DM gestacional controlada con dieta.",
  } },
  { clase: "III", desc: "Enfermedad sistémica grave, con limitación funcional.", ej: {
    adulto: "Limitación funcional sustancial; una o más enfermedades de moderadas a graves: DM o HTA mal controladas, EPOC, obesidad mórbida (IMC ≥ 40), hepatitis activa, dependencia o abuso de alcohol, marcapasos implantado, reducción moderada de la fracción de expulsión, ERC terminal en diálisis programada regular, antecedente (> 3 meses) de IAM, EVC, AIT o EAC/stents.",
    pediatrico: "Cardiopatía congénita estable no corregida, asma con exacerbación, epilepsia mal controlada, diabetes mellitus insulinodependiente, obesidad mórbida, desnutrición, SAHOS grave, estado oncológico, insuficiencia renal, distrofia muscular, fibrosis quística, antecedente de trasplante de órgano, malformación cerebral o medular, hidrocefalia sintomática, prematuro con edad posconcepcional < 60 semanas, autismo con limitaciones graves, enfermedad metabólica, vía aérea difícil, nutrición parenteral prolongada; recién nacido de término < 6 semanas.",
    obstetrico: "Preeclampsia con datos de severidad, DM gestacional con complicaciones o altos requerimientos de insulina, enfermedad trombofílica que requiere anticoagulación.",
  } },
  { clase: "IV", desc: "Enfermedad sistémica grave con amenaza constante a la vida.", ej: {
    adulto: "IAM, EVC, AIT o EAC/stents recientes (< 3 meses), isquemia cardiaca activa o disfunción valvular grave, reducción grave de la fracción de expulsión, choque, sepsis, CID, SDRA o ERC terminal sin diálisis programada regular.",
    pediatrico: "Cardiopatía congénita sintomática, insuficiencia cardiaca congestiva, secuelas activas de prematurez, encefalopatía hipóxico-isquémica aguda, choque, sepsis, CID, desfibrilador automático implantable, dependencia de ventilador, endocrinopatía, trauma grave, dificultad respiratoria grave, estado oncológico avanzado.",
    obstetrico: "Preeclampsia con datos de severidad complicada con HELLP u otro evento adverso, miocardiopatía periparto con FE < 40 %, cardiopatía descompensada o no corregida, adquirida o congénita.",
  } },
  { clase: "V", desc: "Paciente moribundo, no se espera sobreviva sin la cirugía.", ej: {
    adulto: "Aneurisma abdominal/torácico roto, trauma masivo, hemorragia intracraneal con efecto de masa, isquemia intestinal con patología cardiaca significativa o disfunción multiorgánica.",
    pediatrico: "Trauma masivo, hemorragia intracraneal con efecto de masa, paciente en ECMO, insuficiencia o paro respiratorio, hipertensión maligna, insuficiencia cardiaca congestiva descompensada, encefalopatía hepática, isquemia intestinal o disfunción multiorgánica.",
    obstetrico: "Rotura uterina.",
  } },
  { clase: "VI", desc: "Muerte cerebral, donador de órganos.", ej: {} },
];

const K_REF = [
  { grupo: "Objetivo y decisión de cirugía", filas: [
    ["Rango objetivo antes de cirugía electiva", "4.0 – 5.0 mEq/L"],
    ["Posponer cirugía electiva si", "K+ < 3.0 mEq/L"],
    ["Cirugía urgente/emergente con K+ bajo", "Reposición IV según severidad, no esperar corrección completa"],
  ]},
  { grupo: "Velocidad de infusión IV (según severidad)", filas: [
    ["Estándar, vía periférica", "10 mEq/hora habitual; hasta 20 mEq/hora con monitorización ECG"],
    ["Extrema (K+ < 1.5 mEq/L), con monitoreo cardiaco continuo / línea central", "Hasta 40 mEq/hora (límite FDA en urgencia con cambios en ECG)"],
    ["Máximo absoluto en cualquier escenario", "40 mEq/hora"],
  ]},
  { grupo: "Antes de reponer", filas: [
    ["Revisar y corregir magnesio primero", "La hipomagnesemia es la causa más común de hipokalemia refractaria — el potasio no se normaliza si el magnesio sigue bajo"],
  ]},
  { grupo: "Riesgos a tener en cuenta", filas: [
    ["Sobrecorrección", "Riesgo de hiperkalemia de rebote, especialmente en parálisis periódica tirotóxica u otros cuadros de redistribución transcelular"],
    ["Cloruro de potasio IV", "Medicamento de alto riesgo (ISMP) — historial de errores fatales por confusión de concentración o infusión IV rápida. Verificar dos veces concentración, vía y velocidad"],
  ]},
];

const REF_ROWS = [
  { grupo: "Presión arterial sistémica", filas: [["Sistólica", "90 – 140 mmHg"], ["Diastólica", "60 – 90 mmHg"], ["Media (PAM)", "70 – 105 mmHg"]] },
  { grupo: "Presión arterial pulmonar", filas: [["Sistólica", "15 – 30 mmHg"], ["Diastólica", "4 – 12 mmHg"], ["Media (mPAP)", "9 – 18 mmHg (>20 = HTP)"], ["Presión capilar pulmonar (PCP/wedge)", "4 – 12 mmHg"]] },
  { grupo: "Otros parámetros hemodinámicos", filas: [["Presión venosa central (PVC)", "2 – 8 mmHg"], ["Gasto cardíaco (GC)", "4 – 8 L/min"], ["Índice cardíaco (IC)", "2.5 – 4 L/min/m²"], ["Resistencia vascular sistémica (RVS)", "800 – 1200 dyn·s/cm⁵"], ["Resistencia vascular pulmonar (RVP)", "< 250 dyn·s/cm⁵"]] },
  { grupo: "Variables dinámicas de respuesta a volumen", filas: [["VPP – Variación de presión de pulso", "Normal < 13% · fórmula: (PPmax−PPmin)/PPmedia ×100"], ["VPS – Variación de presión sistólica", "Normal < 10%"]] },
];

const VENT_REF = [
  { grupo: "Frecuencia respiratoria", filas: [["Adulto", "12 – 20 rpm"], ["Niño", "20 – 30 rpm"], ["Lactante", "30 – 40 rpm"]] },
  { grupo: "Presiones", filas: [["Presión pico (Ppico)", "< 35 – 40 cmH2O"], ["Presión meseta (Pplat) — protección pulmonar", "< 30 cmH2O"], ["PEEP inicial habitual", "5 cmH2O (ajustar 5 – 15 según necesidad)"]] },
  { grupo: "Otros", filas: [["Relación I:E habitual", "1:2"], ["Volumen tidal protector", "6 – 8 ml/kg de peso predicho (PBW)"]] },
];

function volumenTidal(pesoPredicho, mlPorKg) {
  const p = parseFloat(pesoPredicho), f = parseFloat(mlPorKg);
  if (isNaN(p) || p <= 0 || isNaN(f) || f <= 0) return null;
  return Math.round(p * f);
}

function volumenMinuto(vtMl, frRpm) {
  const vt = parseFloat(vtMl), fr = parseFloat(frRpm);
  if (isNaN(vt) || vt <= 0 || isNaN(fr) || fr <= 0) return null;
  return Math.round(((vt * fr) / 1000) * 100) / 100;
}

function volumenSanguineo(pesoKg, sexo) {
  const p = parseFloat(pesoKg);
  if (isNaN(p) || p <= 0) return null;
  const factor = sexo === "M" ? 70 : 65;
  return Math.round(p * factor);
}

function sangradoPermisible(vsc, hctoRealPct, hctoCriticoPct) {
  const h = parseFloat(hctoRealPct);
  if (vsc == null || isNaN(h) || h <= 0) return null;
  return Math.round(vsc * (h - hctoCriticoPct) / h);
}

function volEritrocitario(vsc, hctoPct) {
  const h = parseFloat(hctoPct);
  if (vsc == null || isNaN(h)) return null;
  return Math.round(vsc * (h / 100));
}

function bicarbonatoNecesario(pesoKg, deficitBase) {
  const p = parseFloat(pesoKg), d = parseFloat(deficitBase);
  if (isNaN(p) || p <= 0 || isNaN(d) || d <= 0) return null;
  const total = 0.2 * p * d;
  const inicial = total / 2;
  return {
    total: Math.round(total * 10) / 10,
    inicial: Math.round(inicial * 10) / 10,
    ampolletas: Math.ceil(inicial / 8.9),
    frascos: Math.ceil(inicial / 44.5),
  };
}

function calcioCorregido(caMedido, albumina) {
  const ca = parseFloat(caMedido), alb = parseFloat(albumina);
  if (isNaN(ca) || isNaN(alb)) return null;
  return Math.round((ca + 0.8 * (4.0 - alb)) * 100) / 100;
}

function fueraDeRango(valor, min, max) {
  if (valor === "" || valor === null || valor === undefined) return false;
  const v = parseFloat(valor);
  if (isNaN(v)) return false;
  return v < min || v > max;
}

function distensibilidadEstatica(vtMl, pplat, peep) {
  const vt = parseFloat(vtMl), pp = parseFloat(pplat), pe = parseFloat(peep);
  if (isNaN(vt) || isNaN(pp) || isNaN(pe) || pp - pe <= 0) return null;
  return Math.round((vt / (pp - pe)) * 10) / 10;
}

// ---------- UI ----------

const MODULES = [
  { id: "peso", label: "Peso ideal / predicho / corregido", grupo: "Paciente" },
  { id: "ett", label: "Tubo endotraqueal", grupo: "Vía aérea y ventilación" },
  { id: "ventmec", label: "Ventilación mecánica", grupo: "Vía aérea y ventilación" },
  { id: "aminas", label: "Conversión de aminas", grupo: "Farmacología" },
  { id: "induccion", label: "Inducción y sedación", grupo: "Farmacología" },
  { id: "anestlocales", label: "Dosis máx. anestésicos locales", grupo: "Farmacología" },
  { id: "balance", label: "Balance de líquidos", grupo: "Líquidos y metabolismo" },
  { id: "gasometria", label: "Interpretación de gasometría", grupo: "Líquidos y metabolismo" },
  { id: "hco3", label: "Reposición de bicarbonato (HCO3)", grupo: "Líquidos y metabolismo" },
  { id: "calcio", label: "Calcio corregido por albúmina", grupo: "Líquidos y metabolismo" },
  { id: "apfel", label: "Score de Apfel (NVPO)", grupo: "Riesgo perioperatorio" },
  { id: "sangrado", label: "Volumen sanguíneo y sangrado permisible", grupo: "Riesgo perioperatorio" },
  { id: "viaaerea", label: "Vía aérea difícil", grupo: "Referencia" },
  { id: "scores", label: "ASA y Caprini", grupo: "Referencia" },
  { id: "referencia", label: "Hemodinámica", grupo: "Referencia" },
  { id: "potasio", label: "Reposición de potasio (K+)", grupo: "Referencia" },
];

function StarIcon({ active, onClick }) {
  return (
    <button onClick={onClick} className="p-1 -m-1 shrink-0" aria-label="Marcar favorito">
      <svg width="14" height="14" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" className={active ? "text-amber-400" : "text-slate-600"}>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    </button>
  );
}

function Readout({ value, unit, size = "text-5xl" }) {
  return (
    <div className={`font-mono ${size} tabular-nums text-emerald-300`} style={{ textShadow: "0 0 18px rgba(62,213,152,0.55), 0 0 2px rgba(62,213,152,0.8)" }}>
      {value ?? "—"}
      {unit && <span className="text-lg text-emerald-500/70 ml-2">{unit}</span>}
    </div>
  );
}

function RangoAviso({ mostrar, texto = "Este valor parece fuera de rango fisiológico habitual. Verifica antes de continuar." }) {
  if (!mostrar) return null;
  return <div className="text-[11px] text-amber-500/90 mt-1.5 flex items-start gap-1">⚠️ <span>{texto}</span></div>;
}

function Field({ label, children }) {
  return (
    <label className="block mb-4">
      <span className="block text-[13px] text-slate-200 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

const inputCls = "w-full bg-slate-900/80 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-md px-3 py-2 text-slate-100 font-mono tabular-nums";

function CalcSection({ title, children, resultado, maxW = "max-w-4xl" }) {
  return (
    <section className={maxW}>
      <h2 className="text-lg font-semibold text-slate-100 mb-5">{title}</h2>
      <div className="md:grid md:grid-cols-2 md:gap-10 md:items-start">
        <div>{children}</div>
        <div className="mt-6 pt-6 md:mt-0 md:pt-0 border-t md:border-t-0 md:border-l border-slate-800 md:pl-10 space-y-5">
          {resultado}
        </div>
      </div>
    </section>
  );
}

function RefTable({ rows }) {
  return (
    <div className="space-y-6">
      {rows.map((grupo) => (
        <div key={grupo.grupo}>
          <div className="text-[13px] font-semibold text-cyan-400 mb-2">{grupo.grupo}</div>
          <div className="border border-slate-800 rounded-md overflow-hidden">
            {grupo.filas.map(([nombre, valor], i) => (
              <div key={nombre} className={`flex items-center justify-between px-4 py-2.5 ${i % 2 === 0 ? "bg-slate-900/30" : ""}`}>
                <span className="text-sm text-slate-300">{nombre}</span>
                <span className="font-mono text-sm text-emerald-300 tabular-nums text-right">{valor}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("inicio");
  const [capriniSel, setCapriniSel] = useState({});
  const [na, setNa] = useState("");
  const [cl, setCl] = useState("");
  const [albGaso, setAlbGaso] = useState("");
  const [amina, setAmina] = useState("");
  const [asaAbierta, setAsaAbierta] = useState(null);

  const [altura, setAltura] = useState("");
  const [sexo, setSexo] = useState("F");
  const [pesoReal, setPesoReal] = useState("");
  const alturaOk = fueraDeRango(altura, 100, 230) ? "" : altura;
  const pesoOk = fueraDeRango(pesoReal, 1, 300) ? "" : pesoReal;
  const pesoIdeal = useMemo(() => pesoIdealBMI(parseFloat(alturaOk), sexo), [alturaOk, sexo]);
  const pesoPredicho = useMemo(() => (parseFloat(alturaOk) >= 130 ? pesoPredichoDevine(parseFloat(alturaOk), sexo) : null), [alturaOk, sexo]);
  const abw = useMemo(() => (parseFloat(pesoOk) > pesoIdeal ? pesoCorregido(pesoOk, pesoIdeal) : null), [pesoOk, pesoIdeal]);

  const [edad, setEdad] = useState("");
  const ett = useMemo(() => tuboETT(edad), [edad]);

  const [modo, setModo] = useState("mcg2ml");
  const [dosis, setDosis] = useState("");
  const [mlHr, setMlHr] = useState("");
  const [mgBolsa, setMgBolsa] = useState("");
  const [volBolsa, setVolBolsa] = useState("");
  const resultadoAminas = useMemo(() => {
    if (modo === "mcg2ml") return aminasMcgKgMinToMlHr(dosis, pesoOk, mgBolsa, volBolsa);
    return aminasMlHrToMcgKgMin(mlHr, pesoOk, mgBolsa, volBolsa);
  }, [modo, dosis, mlHr, pesoOk, mgBolsa, volBolsa]);

  const induccion = useMemo(() => dosisPorPeso(pesoOk, INDUCCION_DRUGS), [pesoOk]);
  const sedacion = useMemo(() => dosisPorPeso(pesoOk, SEDACION_DRUGS), [pesoOk]);

  const [conEpi, setConEpi] = useState(false);
  const dosisAL = useMemo(() => dosisMaxAL(pesoOk, conEpi), [pesoOk, conEpi]);

  const [gasoPh, setGasoPh] = useState("");
  const [gasoPco2, setGasoPco2] = useState("");
  const [gasoHco3, setGasoHco3] = useState("");
  const [gasoPao2, setGasoPao2] = useState("");
  const gaso = useMemo(() => (fueraDeRango(gasoPh, 6.5, 8) || fueraDeRango(gasoPco2, 5, 200) || fueraDeRango(gasoHco3, 1, 70) ? null : interpretarGasometria(gasoPh, gasoPco2, gasoHco3, gasoPao2)), [gasoPh, gasoPco2, gasoHco3, gasoPao2]);

  const [apfelSel, setApfelSel] = useState({});
  const apfelScore = Object.values(apfelSel).filter(Boolean).length;

  const [hctoReal, setHctoReal] = useState("");
  const [hctoCritico, setHctoCritico] = useState(30);
  const vsc = useMemo(() => volumenSanguineo(pesoOk, sexo), [pesoOk, sexo]);
  const sangradoPerm = useMemo(() => (fueraDeRango(hctoReal, 5, 70) ? null : (parseFloat(hctoReal) <= hctoCritico ? null : sangradoPermisible(vsc, hctoReal, hctoCritico))), [vsc, hctoReal, hctoCritico]);
  const volEritReal = useMemo(() => volEritrocitario(vsc, hctoReal), [vsc, hctoReal]);
  const volEritLimite = useMemo(() => volEritrocitario(vsc, hctoCritico), [vsc, hctoCritico]);
  const volPlasma = useMemo(() => (vsc != null && volEritReal != null ? vsc - volEritReal : null), [vsc, volEritReal]);

  const [deficitBase, setDeficitBase] = useState("");
  const bicarbonato = useMemo(() => (fueraDeRango(deficitBase, 0, 40) ? null : bicarbonatoNecesario(pesoOk, deficitBase)), [pesoOk, deficitBase]);

  const [caMedido, setCaMedido] = useState("");
  const [albumina, setAlbumina] = useState("");
  const caCorregido = useMemo(() => (fueraDeRango(caMedido, 3, 20) || fueraDeRango(albumina, 0.5, 6) ? null : calcioCorregido(caMedido, albumina)), [caMedido, albumina]);

  const [mlKg, setMlKg] = useState("6");
  const vt = useMemo(() => volumenTidal(pesoPredicho, mlKg), [pesoPredicho, mlKg]);
  const [vtVm, setVtVm] = useState("");
  const [frVm, setFrVm] = useState("");
  const vm = useMemo(() => (fueraDeRango(vtVm, 20, 1500) || fueraDeRango(frVm, 4, 80) ? null : volumenMinuto(vtVm, frVm)), [vtVm, frVm]);
  const [vtCst, setVtCst] = useState("");
  const [pplatCst, setPplatCst] = useState("");
  const [peepCst, setPeepCst] = useState("");
  const cst = useMemo(() => (fueraDeRango(vtCst, 20, 1500) || fueraDeRango(pplatCst, 5, 80) || fueraDeRango(peepCst, 0, 30) ? null : distensibilidadEstatica(vtCst, pplatCst, peepCst)), [vtCst, pplatCst, peepCst]);

  // Balance de líquidos
  const [ivAdmin, setIvAdmin] = useState("");
  const [hemoderivados, setHemoderivados] = useState("");
  const [otrosIn, setOtrosIn] = useState("");
  const [diuresis, setDiuresis] = useState("");
  const [sangrado, setSangrado] = useState("");
  const [insensibles, setInsensibles] = useState("");
  const [otrosOut, setOtrosOut] = useState("");
  const io = useMemo(
    () => balanceIO(ivAdmin, hemoderivados, otrosIn, diuresis, sangrado, insensibles, otrosOut),
    [ivAdmin, hemoderivados, otrosIn, diuresis, sangrado, insensibles, otrosOut]
  );

  const [horasAyuno, setHorasAyuno] = useState("");
  const [severidad, setSeveridad] = useState("menor");
  const repo = useMemo(() => (fueraDeRango(horasAyuno, 0, 48) ? null : reposicionPerioperatoria(pesoOk, horasAyuno, severidad)), [pesoOk, horasAyuno, severidad]);

  const [showIntro, setShowIntro] = useState(() => {
    try { return !window.localStorage.getItem("anestesiapp-intro-vista"); } catch (e) { return true; }
  });
  const cerrarIntro = () => {
    try { window.localStorage.setItem("anestesiapp-intro-vista", "1"); } catch (e) {}
    setShowIntro(false);
  };
  const [showTerminos, setShowTerminos] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
  const [favoritos, setFavoritos] = useState([]);
  const [recientes, setRecientes] = useState([]);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem("anestesiapp-favoritos");
      if (saved) setFavoritos(JSON.parse(saved));
      const savedR = window.localStorage.getItem("anestesiapp-recientes");
      if (savedR) setRecientes(JSON.parse(savedR));
    } catch (e) {}
  }, []);

  React.useEffect(() => {
    setRecientes((prev) => {
      if (active === "inicio") return prev;
      const next = [active, ...prev.filter((id) => id !== active)].slice(0, 4);
      try {
        window.localStorage.setItem("anestesiapp-recientes", JSON.stringify(next));
      } catch (err) {}
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const toggleFavorito = (id, e) => {
    e.stopPropagation();
    setFavoritos((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        window.localStorage.setItem("anestesiapp-favoritos", JSON.stringify(next));
      } catch (err) {}
      return next;
    });
  };

  const gruposNav = ["Paciente", "Vía aérea y ventilación", "Farmacología", "Líquidos y metabolismo", "Riesgo perioperatorio", "Referencia"];
  const modulosFiltrados = MODULES.filter((m) => m.label.toLowerCase().includes(searchQuery.toLowerCase()));
  const gruposVisibles = searchQuery
    ? [{ nombre: "Resultados", items: modulosFiltrados }]
    : [
        ...(favoritos.length ? [{ nombre: "Favoritos", items: MODULES.filter((m) => favoritos.includes(m.id)) }] : []),
        ...(recientes.filter((id) => id !== active).length
          ? [{ nombre: "Recientes", items: recientes.filter((id) => id !== active).map((id) => MODULES.find((m) => m.id === id)).filter(Boolean) }]
          : []),
        ...gruposNav.map((g) => ({ nombre: g, items: MODULES.filter((m) => m.grupo === g) })),
      ];
  const currentModule = MODULES.find((m) => m.id === active);

  const ag = fueraDeRango(na, 100, 190) || fueraDeRango(cl, 50, 160) || fueraDeRango(albGaso, 0.5, 6) || fueraDeRango(gasoHco3, 1, 70) ? null : anionGap(na, cl, gasoHco3, albGaso);
  const amSel = AMINAS.find((a) => a.nombre === amina);
  const dosisAmina = modo === "mcg2ml" ? parseFloat(dosis) : resultadoAminas;
  const imc = parseFloat(pesoOk) && parseFloat(alturaOk) ? parseFloat(pesoOk) / (alturaOk / 100) ** 2 : null;
  const pediatrico = (pesoOk !== "" && parseFloat(pesoOk) < 40) || (edad !== "" && parseFloat(edad) < 12);
  const fuera = (lista) => lista.filter(([v, a, b]) => fueraDeRango(v, a, b)).map(([, a, b, n]) => `${n} (${a}–${b})`);
  const malos = {
    ventmec: fuera([[vtVm, 20, 1500, "Vt mL"], [frVm, 4, 80, "Frecuencia"], [vtCst, 20, 1500, "Vt mL"], [pplatCst, 5, 80, "Pplat"], [peepCst, 0, 30, "PEEP"]]),
    balance: fuera([[ivAdmin, 0, 30000, "Líquidos IV"], [hemoderivados, 0, 30000, "Hemoderivados"], [otrosIn, 0, 30000, "Otros ingresos"], [diuresis, 0, 20000, "Diuresis"], [sangrado, 0, 20000, "Sangrado"], [insensibles, 0, 20000, "Insensibles"], [otrosOut, 0, 20000, "Otros egresos"], [horasAyuno, 0, 48, "Horas de ayuno"]]),
    hco3: fuera([[deficitBase, 0, 40, "Déficit de base"]]),
    calcio: fuera([[caMedido, 3, 20, "Calcio mg/dL"], [albumina, 0.5, 6, "Albúmina g/dL"]]),
    sangrado: fuera([[hctoReal, 5, 70, "Hematocrito %"]]),
    gasometria: fuera([[na, 100, 190, "Na"], [cl, 50, 160, "Cl"], [albGaso, 0.5, 6, "Albúmina g/dL"], [gasoPao2, 10, 700, "PaO2"]]),
  };
  const usaPeso = ["peso", "aminas", "induccion", "anestlocales", "balance", "sangrado", "hco3"].includes(active);

  const nuevoPaciente = () => {
    if (!window.confirm("¿Borrar todos los datos para un paciente nuevo?")) return;
    [setAltura, setPesoReal, setEdad, setDosis, setMlHr, setMgBolsa, setVolBolsa, setGasoPh, setGasoPco2, setGasoHco3, setGasoPao2,
      setHctoReal, setDeficitBase, setCaMedido, setAlbumina, setVtVm, setFrVm, setVtCst, setPplatCst, setPeepCst, setIvAdmin,
      setHemoderivados, setOtrosIn, setDiuresis, setSangrado, setInsensibles, setOtrosOut, setHorasAyuno, setNa, setCl, setAlbGaso, setAmina].forEach((f) => f(""));
    setSexo("F"); setModo("mcg2ml"); setSeveridad("menor"); setConEpi(false); setHctoCritico(30); setMlKg("6");
    setApfelSel({}); setCapriniSel({});
    setActive("inicio");
    setShareToast("Datos borrados: paciente nuevo");
    setTimeout(() => setShareToast(""), 2200);
  };

  const caprini = CAPRINI.reduce((t, g) => t + g.items.filter((i) => capriniSel[i]).length * g.pts, 0);

  const resumenResultado = (() => {
    switch (active) {
      case "peso": return pesoIdeal != null ? { label: "Peso ideal", value: pesoIdeal, unit: "kg" } : null;
      case "aminas": return resultadoAminas != null ? { label: "Resultado", value: resultadoAminas, unit: modo === "mcg2ml" ? "ml/hr" : "mcg/kg/min" } : null;
      case "ventmec": return vt != null ? { label: "Volumen tidal", value: vt, unit: "ml" } : null;
      case "gasometria": return gaso ? { label: "Trastorno", value: gaso.primario, unit: "" } : null;
      case "apfel": return { label: "Riesgo NVPO", value: APFEL_RIESGO[apfelScore], unit: "" };
      case "sangrado": return sangradoPerm != null ? { label: "Sangrado permisible", value: sangradoPerm, unit: "mL" } : null;
      case "hco3": return bicarbonato ? { label: "HCO3 dosis inicial", value: bicarbonato.inicial, unit: "mEq" } : null;
      case "calcio": return caCorregido != null ? { label: "Ca corregido", value: caCorregido, unit: "mg/dL" } : null;
      case "scores": return { label: "Caprini", value: caprini, unit: "pts" };
      case "balance": return malos.balance.length ? null : { label: "Balance neto", value: io.balance, unit: "mL" };
      default: return null;
    }
  })();

  const [shareToast, setShareToast] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const INSTAGRAM_USER = "anestesiapp";

  // Aviso de novedades: se muestra una vez por versión.
  const [novedadesOpen, setNovedadesOpen] = useState(() => {
    try { return window.localStorage.getItem("anestesiapp-novedades") !== "v3"; } catch (e) { return true; }
  });
  const cerrarNovedades = () => {
    try { window.localStorage.setItem("anestesiapp-novedades", "v3"); } catch (e) {}
    setNovedadesOpen(false);
  };

  const compartirApp = async () => {
    const shareData = {
      title: "AnestesiApp",
      text: "🩺 Te comparto AnestesiApp: calculadoras de anestesia hechas para el día a día en guardia (peso, dosis, ventilación, líquidos, gasometría y más). Pruébala, seguro te ahorra tiempo:",
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (e) {
        // usuario canceló, no hacer nada
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        setShareToast("Enlace copiado");
        setTimeout(() => setShareToast(""), 2200);
      } catch (e) {
        setShareToast("No se pudo copiar el enlace");
        setTimeout(() => setShareToast(""), 2200);
      }
    }
  };

  const isIOS = typeof navigator !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent);

  return (
    <div className="min-h-screen bg-[#0A0E0D] text-slate-100 flex flex-col">
      <style>{`@keyframes scan { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }`}</style>

      {showIntro && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-[#0D1210] border border-slate-800 rounded-lg p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-400/80 mb-1">Bienvenido</div>
            <h2 className="text-lg font-semibold mb-4">Cómo usar esta app</h2>
            <ul className="space-y-3 text-sm text-slate-300 mb-6">
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">1.</span><span>Elige un módulo en Inicio. Usa “Nuevo paciente” antes de cambiar de caso.</span></li>
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">2.</span><span>Llena los campos — el resultado se calcula solo, sin botón de "calcular".</span></li>
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">3.</span><span>La sección <span className="text-cyan-400">Referencia</span> son datos consultables, no calculadoras.</span></li>
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">4.</span><span>Toca el <span className="font-mono">?</span> de arriba cuando quieras volver a ver esto.</span></li>
            </ul>
            <div className="text-xs text-slate-300 mb-4 leading-relaxed">📲 Para instalarla: {isIOS ? "en Safari toca Compartir → “Añadir a pantalla de inicio”." : "en el menú ⋮ toca “Instalar app” o “Añadir a pantalla principal”."}</div>
            <div className="text-[11px] text-amber-500/80 mb-5 leading-relaxed">Herramienta de apoyo educativo. No sustituye el criterio clínico ni protocolos institucionales.</div>
            <button
              onClick={cerrarIntro}
              className="w-full py-2.5 rounded-md bg-emerald-400/10 border border-emerald-400/60 text-emerald-300 font-mono text-sm hover:bg-emerald-400/20"
            >
              Entendido, empezar
            </button>
          </div>
        </div>
      )}

      {showFeedback && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setShowFeedback(false)}
        >
          <div
            className="max-w-sm w-full bg-[#0D1210] border border-slate-800 rounded-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-400/80 mb-1">Comentarios</div>
            <h2 className="text-lg font-semibold mb-2">¿Algo que mejorar?</h2>
            <p className="text-sm text-slate-300 mb-5 leading-relaxed">
              Si encontraste un error, quieres un módulo nuevo o tienes una sugerencia, escríbenos por Instagram. Leemos todos los mensajes.
            </p>
            <a
              href={`https://ig.me/m/${INSTAGRAM_USER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-2.5 rounded-md bg-emerald-400/10 border border-emerald-400/60 text-emerald-300 font-mono text-sm hover:bg-emerald-400/20 mb-2"
            >
              Enviar mensaje en Instagram
            </a>
            <a
              href={`https://www.instagram.com/${INSTAGRAM_USER}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-2.5 rounded-md border border-slate-700 text-slate-300 font-mono text-sm hover:border-emerald-400 hover:text-emerald-300 mb-4"
            >
              Ver @{INSTAGRAM_USER}
            </a>
            <button
              onClick={() => setShowFeedback(false)}
              className="w-full text-xs text-slate-500 hover:text-slate-300"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      <header className="border-b border-slate-800 px-5 py-4 flex items-center justify-between">
        <div>
          <button onClick={() => setActive("inicio")} className="text-left">
            <div className="text-lg font-semibold tracking-tight">Anestesi<span className="text-emerald-400">App</span></div>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> ACTIVO
          </div>
          <button
            onClick={compartirApp}
            className="h-8 w-8 justify-center rounded-full border border-emerald-400/50 bg-emerald-400/10 text-emerald-300 flex items-center gap-1.5 text-xs font-medium hover:bg-emerald-400/20 hover:border-emerald-400"
            aria-label="Compartir"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
              <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
            </svg>
          </button>
          <button
            onClick={() => setShowFeedback(true)}
            className="h-8 px-3 rounded-full bg-gradient-to-r from-fuchsia-600 via-pink-500 to-orange-400 text-white flex items-center text-xs font-bold shadow-lg shadow-pink-500/40 hover:brightness-110"
            aria-label="Instagram de AnestesiApp"
            title="Instagram: sugerencias y errores"
          >
            Instagram
          </button>
          <button
            onClick={() => setShowIntro(true)}
            className="w-7 h-7 rounded-full border border-slate-700 text-slate-400 text-xs font-mono flex items-center justify-center hover:border-emerald-400 hover:text-emerald-300"
            aria-label="Ayuda"
          >
            ?
          </button>
        </div>
      </header>

      {shareToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 whitespace-nowrap bg-slate-950 border border-emerald-400/50 text-emerald-300 text-xs px-4 py-2 rounded-full">
          {shareToast}
        </div>
      )}

      {novedadesOpen && active === "inicio" && (
        <div role="status" className="mx-4 mt-3 rounded-xl border border-emerald-400/60 bg-emerald-400/10 p-3 max-w-2xl">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-semibold text-emerald-300">🚀 Gran actualización</span>
            <button onClick={cerrarNovedades} className="shrink-0 w-8 h-8 rounded-full bg-white text-slate-900 text-xl font-bold leading-none" aria-label="Cerrar aviso">×</button>
          </div>
          <ul className="space-y-1 text-xs text-slate-100 leading-snug list-disc pl-4">
            <li>Nueva pantalla de Inicio, más legible</li>
            <li>Botón <b>Nuevo paciente</b></li>
            <li>Dosis en mL según la presentación</li>
            <li>Aminas con dosis habituales y diluciones</li>
            <li>Alertas de datos fuera de rango y pediátricos</li>
            <li>Gasometría con brecha aniónica y delta-delta</li>
            <li>Caprini con puntaje y profilaxis de NVPO</li>
            <li>Fuentes en cada módulo</li>
            <li>Peso predicho y potasio corregidos</li>
            <li>Funciona sin internet</li>
          </ul>
          <div className="mt-2 text-xs text-slate-200"><span className="font-semibold text-amber-300">Pronto:</span> dilución de anestésicos locales, bloqueo caudal, concentración plasmática y más.</div>
          <button onClick={cerrarNovedades} className="mt-3 w-full py-2 rounded-md bg-emerald-400 text-slate-950 text-sm font-semibold">Entendido</button>
        </div>
      )}

      <div className="md:hidden sticky top-0 z-30 bg-[#0A0E0D] border-b border-slate-800 px-4 py-2 flex items-center justify-between gap-2">
        {active === "inicio" ? <span className="text-sm text-slate-400">Calculadoras de anestesia</span> : (
          <button onClick={() => setActive("inicio")} className="h-9 px-3 rounded-full border border-emerald-400/50 bg-emerald-400/10 text-sm text-emerald-300">‹ Inicio</button>
        )}
        <button onClick={nuevoPaciente} className="h-9 px-3 rounded-full bg-emerald-400 text-slate-950 text-sm font-semibold">↺ Nuevo paciente</button>
      </div>

      <div className="flex flex-1 flex-col md:flex-row">
        <nav className="hidden md:block md:w-60 border-b md:border-b-0 md:border-r border-slate-800 md:overflow-y-auto">
          <div className="p-3 border-b border-slate-800/60">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar módulo…"
              className="w-full bg-slate-900/80 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-md px-3 py-2 text-sm text-slate-100"
            />
          </div>
          <button onClick={() => setActive("inicio")} className="w-full text-left px-4 py-2.5 text-sm text-slate-200">⌂ Inicio</button>
          <button onClick={nuevoPaciente} className="mx-3 my-1 px-3 py-2 rounded-full bg-emerald-400 text-slate-950 text-sm font-semibold">↺ Nuevo paciente</button>
          {gruposVisibles.map((g) => (
            <div key={g.nombre} className="p-3 md:p-0 border-b border-slate-800/60 md:border-b-0 last:border-b-0">
              <div className="px-1 md:px-4 pt-1 md:pt-3 pb-2 md:pb-1 text-[10px] uppercase tracking-[0.2em] text-slate-600">{g.nombre}</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-1 gap-2 md:gap-0">
                {g.items.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setActive(m.id)}
                    className={`text-left px-3 py-2.5 rounded-md md:rounded-none border md:border-0 md:border-b border-slate-800 md:border-slate-800/60 transition-colors ${
                      active === m.id
                        ? "bg-emerald-400/10 border-emerald-400/60 md:bg-slate-900/80 md:border-l-2 md:border-l-emerald-400"
                        : "hover:bg-slate-900/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span />
                      <StarIcon active={favoritos.includes(m.id)} onClick={(e) => toggleFavorito(m.id, e)} />
                    </div>
                    <div className={`text-xs md:text-sm leading-tight ${active === m.id ? "text-emerald-300" : "text-slate-300"}`}>{m.label}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <main className="flex-1 p-5 pb-24 md:p-8 md:pb-8 relative overflow-hidden">
          <div className="pointer-events-none absolute left-0 right-0 h-24 opacity-[0.04] bg-gradient-to-b from-transparent via-emerald-300 to-transparent" style={{ animation: "scan 6s linear infinite" }} />

          {active === "inicio" && (
            <div className="max-w-2xl">
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Buscar módulo…" aria-label="Buscar módulo" className="md:hidden w-full bg-slate-900/80 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-md px-3 py-2.5 text-base text-slate-100 mb-4" />
              {gruposVisibles.map((g) => (
                <div key={g.nombre} className="mb-5">
                  <div className={`text-[13px] font-semibold mb-2 ${g.nombre === "Favoritos" ? "text-amber-300" : "text-slate-300"}`}>{g.nombre === "Favoritos" ? "★ Favoritos" : g.nombre}</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {g.items.map((m) => (
                      <div key={m.id} className="relative">
                        <button onClick={() => { setActive(m.id); setSearchQuery(""); window.scrollTo(0, 0); }} className="w-full h-full min-h-[68px] text-left pl-3 pr-7 py-2.5 rounded-lg border border-slate-800 bg-slate-900/40 text-sm leading-tight text-slate-100 hover:border-emerald-400">{m.label}</button>
                        <span className="absolute top-2 right-2"><StarIcon active={favoritos.includes(m.id)} onClick={(e) => toggleFavorito(m.id, e)} /></span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-xs text-slate-400">Toca la ☆ para fijar tus módulos arriba.</p>
              <button onClick={() => setShowFeedback(true)} className="mt-3 text-sm underline text-slate-300">¿Sugerencias o errores? Escríbenos</button>
            </div>
          )}

          {usaPeso && pesoReal !== "" && fueraDeRango(pesoReal, 1, 300) && <Aviso fuerte>Peso imposible ({pesoReal} kg). No se calcula nada con ese dato.</Aviso>}

          {malos[active]?.length > 0 && <Aviso fuerte>Dato imposible, revisa: {malos[active].join(", ")}.</Aviso>}
          {active === "sangrado" && hctoReal !== "" && parseFloat(hctoReal) <= hctoCritico && <Aviso fuerte>El hematocrito ya está en el mínimo aceptable o por debajo: no hay sangrado permisible.</Aviso>}
          {(active === "sangrado" || active === "hco3") && pediatrico && <Aviso fuerte>Paciente pediátrico: estos factores son de adulto.</Aviso>}
          {active === "ett" && edad !== "" && parseFloat(edad) >= 1 && parseFloat(edad) < 2 && <Aviso>La fórmula con globo es para mayores de 2 años; de 1 a 2 años se usa edad/4 + 3.</Aviso>}

          {active === "peso" && (
            <CalcSection
              title="Peso ideal, predicho y corregido"
              resultado={
                <>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Peso ideal</div>
                    <Formula>talla (m)² × 21.5 (♀) o × 23 (♂)</Formula>
                    <Readout value={pesoIdeal ?? "—"} unit="kg" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Peso predicho (para volumen tidal)</div>
                    <Formula>(talla cm − 152.4) × 0.91 + 45.5 (♀) o + 50 (♂), usado para volumen tidal</Formula>
                    <Readout value={pesoPredicho ?? "—"} unit="kg" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Peso corregido (obesidad)</div>
                    <Formula>peso ideal + 0.5 × (peso real − peso ideal), pacientes con obesidad</Formula>
                    <Readout value={abw ?? "—"} unit="kg" size="text-3xl" />
                  </div>
                </>
              }
            >
              <Field label="Sexo">
                <div className="flex gap-2">
                  {["F", "M"].map((s) => (
                    <button key={s} onClick={() => setSexo(s)} className={`flex-1 py-2 rounded-md border font-mono ${sexo === s ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>
                      {s === "F" ? "♀ Femenino" : "♂ Masculino"}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Estatura (cm)">
                <input className={inputCls} type="number" value={altura} onChange={(e) => setAltura(e.target.value)} placeholder="165" />
                <RangoAviso mostrar={fueraDeRango(altura, 140, 210)} />
                {altura !== "" && fueraDeRango(altura, 100, 230) && <Aviso fuerte>Talla fuera de límites (100–230 cm): no se calcula.</Aviso>}
                {alturaOk !== "" && parseFloat(alturaOk) < 152.4 && <Aviso>El peso predicho no está validado por debajo de 152 cm{parseFloat(alturaOk) < 130 ? "; debajo de 130 cm no se calcula" : ""}.</Aviso>}
                {pesoIdeal != null && parseFloat(pesoOk) <= pesoIdeal && <p className="text-xs text-slate-400 mt-1">El peso corregido solo aplica si el peso real es mayor que el ideal.</p>}
              </Field>
              <Field label="Peso real (kg) — se comparte con aminas, inducción, balance y anestésicos locales">
                <input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="95" />
                <RangoAviso mostrar={fueraDeRango(pesoReal, 30, 250)} />
              </Field>
            </CalcSection>
          )}

          {active === "ett" && (
            <CalcSection
              title="Tubo endotraqueal"
              resultado={
                <>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Diámetro interno (mm)</div>
                    <Readout value={ett?.diametro ?? "—"} size="text-2xl" />
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Profundidad de inserción (cm, comisura labial)</div>
                    <Readout value={ett?.profundidad ?? "—"} unit="cm" size="text-3xl" />
                  </div>
                  {ett?.nota && <p className="text-xs text-slate-500 pt-2">{ett.nota}</p>}
                </>
              }
            >
              <Field label="Edad (años)">
                <input className={inputCls} type="number" value={edad} onChange={(e) => setEdad(e.target.value)} placeholder="5" />
                <RangoAviso mostrar={fueraDeRango(edad, 0, 100)} />
              </Field>
            </CalcSection>
          )}

          {active === "aminas" && (
            <CalcSection
              title="Conversión de aminas"
              resultado={<Readout value={resultadoAminas ?? "—"} unit={modo === "mcg2ml" ? "ml/hr" : "mcg/kg/min"} />}
            >
              <Field label="Fármaco (opcional)">
                <select className={inputCls} value={amina} onChange={(e) => { setAmina(e.target.value); setMgBolsa(""); setVolBolsa(""); }}>
                  <option value="">Otro / manual</option>
                  {AMINAS.map((a) => <option key={a.nombre} value={a.nombre}>{a.nombre}</option>)}
                </select>
              </Field>
              {amSel && <p className="text-xs text-cyan-300 -mt-2 mb-4">Dosis habitual: {amSel.min} – {amSel.max} mcg/kg/min{amSel.nota ? `. ${amSel.nota}` : ""}</p>}
              {amSel?.dil.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-slate-400 mb-1.5">Diluciones comunes (confirma la de tu hospital)</div>
                  <div className="flex gap-2">
                    {amSel.dil.map(([mg, v]) => (
                      <button key={mg} onClick={() => { setMgBolsa(String(mg)); setVolBolsa(String(v)); }} className={`px-3 py-2 rounded-md border text-xs font-mono ${mgBolsa === String(mg) && volBolsa === String(v) ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-300"}`}>{mg} mg / {v} mL</button>
                    ))}
                  </div>
                </div>
              )}
              {amSel && dosisAmina > 0 && (dosisAmina > amSel.max || dosisAmina < amSel.min) && (
                <Aviso fuerte={dosisAmina > amSel.max}>{dosisAmina > amSel.max ? "Arriba" : "Abajo"} del rango habitual de {amSel.nombre} ({amSel.min} – {amSel.max} mcg/kg/min). Verifica.</Aviso>
              )}
              <div className="flex gap-2 mb-5">
                <button onClick={() => setModo("mcg2ml")} className={`flex-1 py-2 rounded-md border text-xs font-mono ${modo === "mcg2ml" ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>mcg/kg/min → ml/hr</button>
                <button onClick={() => setModo("ml2mcg")} className={`flex-1 py-2 rounded-md border text-xs font-mono ${modo === "ml2mcg" ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>ml/hr → mcg/kg/min</button>
              </div>
              {modo === "mcg2ml" ? (
                <Field label="Dosis (mcg/kg/min)"><input className={inputCls} type="number" value={dosis} onChange={(e) => setDosis(e.target.value)} placeholder="0.1" /></Field>
              ) : (
                <Field label="Velocidad de infusión (ml/hr)"><input className={inputCls} type="number" value={mlHr} onChange={(e) => setMlHr(e.target.value)} placeholder="5" /></Field>
              )}
              <Field label="Peso del paciente (kg) — compartido con el módulo Peso"><input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="70" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Mg en la bolsa"><input className={inputCls} type="number" value={mgBolsa} onChange={(e) => setMgBolsa(e.target.value)} placeholder="4" /></Field>
                <Field label="Volumen (ml)"><input className={inputCls} type="number" value={volBolsa} onChange={(e) => setVolBolsa(e.target.value)} placeholder="250" /></Field>
              </div>
            </CalcSection>
          )}

          {active === "induccion" && (
            <CalcSection
              title="Dosis de inducción y sedación"
              maxW="max-w-3xl"
              resultado={
                <>
                  {pediatrico && <Aviso fuerte>Paciente pediátrico: estos rangos son de adulto. No los uses sin verificar dosis pediátricas.</Aviso>}
                  {imc >= 30 && <Aviso>IMC {Math.round(imc)}: se calcula con peso real. En obesidad varios fármacos se dosifican por peso ideal o magro.</Aviso>}
                  <DrugTable title="Inducción" lista={INDUCCION_DRUGS} peso={induccion} />
                  <DrugTable title="Sedación / mantenimiento" lista={SEDACION_DRUGS} peso={sedacion} />
                </>
              }
            >
              <Field label="Peso del paciente (kg) — compartido con el módulo Peso"><input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="70" /></Field>
            </CalcSection>
          )}

          {active === "ventmec" && (
            <section className="max-w-4xl">
              <h2 className="text-lg font-semibold text-slate-100 mb-5">Ventilación mecánica</h2>

              <div className="md:grid md:grid-cols-2 md:gap-6">
                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[13px] text-slate-300 mb-3">Volumen tidal protector</div>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <Field label="Peso predicho (kg) — del módulo Peso">
                      <div className={`${inputCls} flex items-center`}>{pesoPredicho ?? <span className="text-slate-600">completa el módulo Peso</span>}</div>
                    </Field>
                    <Field label="ml/kg objetivo">
                      <select className={inputCls} value={mlKg} onChange={(e) => setMlKg(e.target.value)}>
                        {[4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} ml/kg</option>)}
                      </select>
                    </Field>
                  </div>
                  <Readout value={vt ?? "—"} unit="ml" size="text-3xl" />
                </div>

                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[13px] text-slate-300 mb-3">Volumen minuto</div>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <Field label="Volumen tidal (ml)"><input className={inputCls} type="number" value={vtVm} onChange={(e) => setVtVm(e.target.value)} placeholder="420" /></Field>
                    <Field label="Frecuencia (rpm)"><input className={inputCls} type="number" value={frVm} onChange={(e) => setFrVm(e.target.value)} placeholder="14" /></Field>
                  </div>
                  <Readout value={vm ?? "—"} unit="L/min" size="text-3xl" />
                </div>

                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30 md:col-span-2">
                  <div className="text-[13px] text-slate-300 mb-3">Distensibilidad estática</div>
                  <div className="grid grid-cols-3 gap-3 mb-2 max-w-md">
                    <Field label="Vt (ml)"><input className={inputCls} type="number" value={vtCst} onChange={(e) => setVtCst(e.target.value)} placeholder="420" /></Field>
                    <Field label="Pplat (cmH2O)"><input className={inputCls} type="number" value={pplatCst} onChange={(e) => setPplatCst(e.target.value)} placeholder="22" /></Field>
                    <Field label="PEEP (cmH2O)"><input className={inputCls} type="number" value={peepCst} onChange={(e) => setPeepCst(e.target.value)} placeholder="5" /></Field>
                  </div>
                  <Readout value={cst ?? "—"} unit="ml/cmH2O" size="text-3xl" />
                </div>
              </div>

              <div className="mt-6">
                <RefTable rows={VENT_REF} />
              </div>
            </section>
          )}

          {active === "balance" && (
            <section className="max-w-5xl">
              <h2 className="text-lg font-semibold text-slate-100 mb-5">Balance de líquidos</h2>

              <div className="md:grid md:grid-cols-2 md:gap-6 md:items-start">
                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[13px] text-slate-300 mb-3">Ingresos y egresos</div>
                  <div className="grid grid-cols-2 gap-3 mb-1">
                    <Field label="Líquidos IV (ml)"><input className={inputCls} type="number" value={ivAdmin} onChange={(e) => setIvAdmin(e.target.value)} placeholder="1500" /></Field>
                    <Field label="Hemoderivados (ml)"><input className={inputCls} type="number" value={hemoderivados} onChange={(e) => setHemoderivados(e.target.value)} placeholder="0" /></Field>
                  </div>
                  <Field label="Otros ingresos (ml)"><input className={inputCls} type="number" value={otrosIn} onChange={(e) => setOtrosIn(e.target.value)} placeholder="0" /></Field>
                  <div className="grid grid-cols-2 gap-3 mb-1">
                    <Field label="Diuresis (ml)"><input className={inputCls} type="number" value={diuresis} onChange={(e) => setDiuresis(e.target.value)} placeholder="300" /></Field>
                    <Field label="Sangrado estimado (ml)"><input className={inputCls} type="number" value={sangrado} onChange={(e) => setSangrado(e.target.value)} placeholder="200" /></Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Pérdidas insensibles (ml)"><input className={inputCls} type="number" value={insensibles} onChange={(e) => setInsensibles(e.target.value)} placeholder="150" /></Field>
                    <Field label="Otros egresos (ml)"><input className={inputCls} type="number" value={otrosOut} onChange={(e) => setOtrosOut(e.target.value)} placeholder="0" /></Field>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Ingresos / Egresos</div>
                      <div className="font-mono text-sm text-slate-300">{io.ingresos} ml / {io.egresos} ml</div>
                    </div>
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Balance neto</div>
                      <Readout value={malos.balance.length ? "—" : io.balance} unit="ml" size="text-2xl" />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[13px] text-slate-300 mb-3">Reposición perioperatoria (déficit + mantenimiento + tercer espacio)</div>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <Field label="Peso (kg) — compartido con el módulo Peso"><input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="70" /></Field>
                    <Field label="Horas de ayuno"><input className={inputCls} type="number" value={horasAyuno} onChange={(e) => setHorasAyuno(e.target.value)} placeholder="8" /></Field>
                  </div>
                  <Field label="Trauma quirúrgico (tercer espacio)">
                    <div className="flex gap-2">
                      {[["menor", "Menor"], ["moderado", "Moderado"], ["severo", "Severo"]].map(([id, label]) => (
                        <button key={id} onClick={() => setSeveridad(id)} className={`flex-1 py-2 rounded-md border text-xs font-mono ${severidad === id ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>{label}</button>
                      ))}
                    </div>
                  </Field>
                  <div className="mt-4 pt-4 border-t border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Déficit total por ayuno</span>
                      <span className="font-mono text-emerald-300 text-sm">{repo?.deficit ?? "—"} ml</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Mantenimiento horario</span>
                      <span className="font-mono text-emerald-300 text-sm">{repo?.mantHr ?? "—"} ml/hr</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">Tercer espacio (por hora)</span>
                      <span className="font-mono text-emerald-300 text-sm">{repo?.tercerEsp ?? "—"} ml/hr</span>
                    </div>
                    <div className="pt-3 border-t border-slate-900 grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-xs text-slate-300">Hora 1</div>
                        <div className="font-mono text-emerald-300">{repo?.hora1 ?? "—"}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-300">Hora 2</div>
                        <div className="font-mono text-emerald-300">{repo?.hora2 ?? "—"}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-300">Hora 3</div>
                        <div className="font-mono text-emerald-300">{repo?.hora3 ?? "—"}</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-600 text-center">ml a infundir por hora (regla 50% / 25% / 25% del déficit)</div>
                    <div className="text-[10px] text-amber-400/80 text-center">Cálculo clásico del tercer espacio: hoy se prefiere una estrategia restrictiva o guiada por objetivos.</div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {active === "anestlocales" && (
            <CalcSection
              title="Dosis máxima — anestésicos locales"
              resultado={
                <div className="space-y-3">
                  {(dosisAL ?? AL_MAX.map((f) => ({ nombre: f.nombre, mg: conEpi ? f.conEpi : f.sinEpi, tope: conEpi ? f.maxAbsConEpi : f.maxAbsSinEpi }))).map((f) => (
                    <div key={f.nombre} className="border-b border-slate-800/70 pb-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-200">{f.nombre}</span>
                        <span className="font-mono text-emerald-300 tabular-nums text-sm">{dosisAL ? `${f.mg} mg` : `${f.mg} mg/kg`} <span className="text-slate-400">· tope {f.tope} mg</span></span>
                      </div>
                      {dosisAL && CONC_AL[f.nombre].map(([n, c]) => (
                        <div key={n} className="flex justify-between text-sm mt-1"><span className="text-slate-400">al {n}</span><span className="font-mono text-cyan-300">máx. {aMl(f.mg, c)} mL</span></div>
                      ))}
                      {dosisAL && f.mg >= f.tope && <div className="text-xs text-amber-300 mt-1">Se aplicó el tope absoluto.</div>}
                    </div>
                  ))}
                  {dosisAL && <Aviso>Cada máximo es de un solo fármaco. Si combinas anestésicos locales, la toxicidad se suma.</Aviso>}
                  {pediatrico && <Aviso fuerte>Paciente pediátrico: confirma las dosis máximas pediátricas.</Aviso>}
                </div>
              }
            >
              <Field label="Peso del paciente (kg) — compartido con el módulo Peso"><input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="70" /></Field>
              <div className="flex gap-2 mb-5">
                <button onClick={() => setConEpi(false)} className={`flex-1 py-2 rounded-md border text-xs font-mono ${!conEpi ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>Sin epinefrina</button>
                <button onClick={() => setConEpi(true)} className={`flex-1 py-2 rounded-md border text-xs font-mono ${conEpi ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>Con epinefrina</button>
              </div>
            </CalcSection>
          )}

          {active === "gasometria" && (
            <CalcSection
              title="Interpretación de gasometría arterial"
              resultado={
                <>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Estado ácido-base</div>
                    <Readout value={gaso?.estado ?? "—"} size="text-2xl" />
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Trastorno primario</div>
                    <div className="font-mono text-emerald-300 text-lg">{gaso?.primario ?? "—"}</div>
                  </div>
                  {gaso?.compensacion && (
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Compensación</div>
                      <div className="text-sm text-slate-300 leading-relaxed">{gaso.compensacion}</div>
                    </div>
                  )}
                  {ag && (
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Brecha aniónica</div>
                      <div className="font-mono text-emerald-300 text-lg">{ag.ag}{ag.corregido != null && ` · corregida ${ag.corregido}`}</div>
                      <div className="text-sm text-slate-300">{ag.usado > 13 ? "Elevada (>13)" : "No elevada (≤13)"}</div>
                      {ag.delta != null && <div className="text-sm text-slate-300 mt-1">ΔBA/ΔHCO3 = {ag.delta}: {ag.delta < 0.8 || ag.delta > 1.2 ? "considerar trastorno mixto" : "compatible con trastorno simple"}</div>}
                    </div>
                  )}
                  {gaso?.oxigenacion && (
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Oxigenación</div>
                      <div className="font-mono text-cyan-300 text-sm">{gaso.oxigenacion}</div>
                    </div>
                  )}
                </>
              }
            >
              <div className="grid grid-cols-3 gap-3 mb-2">
                <Field label="pH"><input className={inputCls} type="number" step="0.01" value={gasoPh} onChange={(e) => setGasoPh(e.target.value)} placeholder="7.30" /></Field>
                <Field label="PaCO2 (mmHg)"><input className={inputCls} type="number" value={gasoPco2} onChange={(e) => setGasoPco2(e.target.value)} placeholder="30" /></Field>
                <Field label="HCO3 (mEq/L)"><input className={inputCls} type="number" value={gasoHco3} onChange={(e) => setGasoHco3(e.target.value)} placeholder="15" /></Field>
              </div>
              <Field label="PaO2 (mmHg) — opcional"><input className={inputCls} type="number" value={gasoPao2} onChange={(e) => setGasoPao2(e.target.value)} placeholder="90" /></Field>
              {(fueraDeRango(gasoPh, 6.5, 8) || fueraDeRango(gasoPco2, 5, 200) || fueraDeRango(gasoHco3, 1, 70)) && <Aviso fuerte>Revisa pH, PaCO2 o HCO3: hay un valor imposible.</Aviso>}
              <div className="text-[13px] text-slate-300 mb-2">Brecha aniónica (opcional, usa el HCO3 de arriba)</div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Na"><input className={inputCls} type="number" value={na} onChange={(e) => setNa(e.target.value)} placeholder="140" /></Field>
                <Field label="Cl"><input className={inputCls} type="number" value={cl} onChange={(e) => setCl(e.target.value)} placeholder="104" /></Field>
                <Field label="Albúmina"><input className={inputCls} type="number" value={albGaso} onChange={(e) => setAlbGaso(e.target.value)} placeholder="4" /></Field>
              </div>
            </CalcSection>
          )}

          {active === "apfel" && (
            <CalcSection
              title="Score de Apfel — riesgo de NVPO"
              resultado={
                <div>
                  {pediatrico && <Aviso fuerte>Apfel y estas dosis son de adultos; en niños se usan otras escalas (POVOC, VPOP).</Aviso>}
                  <div className="text-[13px] text-slate-300 mb-1">Factores presentes: {apfelScore} de 4</div>
                  <Readout value={APFEL_RIESGO[apfelScore]} size="text-4xl" />
                  <div className="text-xs text-slate-400 mt-1">Riesgo estimado de náusea/vómito postoperatorio</div>
                  <div className="mt-4 rounded-md border border-slate-700 p-3 text-sm text-slate-200">
                    <b className="text-emerald-300">Profilaxis (adultos): </b>
                    {apfelScore <= 2 ? "2 intervenciones más reducción de riesgo." : "3 a 4 antieméticos y maximizar la reducción de riesgo."}
                    <ul className="mt-2 space-y-1 text-slate-300 text-xs list-disc list-inside">
                      <li>Dexametasona 4–8 mg IV en la inducción</li>
                      <li>Ondansetrón 4 mg IV al final de la cirugía</li>
                      <li>Droperidol 0.625 mg IV al final (advertencia FDA por QT)</li>
                      <li>Reducir riesgo: TIVA con propofol, ahorro de opioides, anestesia regional, hidratación, sugammadex</li>
                      <li>Rescate: usar una clase distinta a la de la profilaxis</li>
                    </ul>
                  </div>
                </div>
              }
            >
              <div className="space-y-2">
                {APFEL_ITEMS.map((it) => (
                  <label key={it.id} className="flex items-center gap-3 px-3 py-2.5 rounded-md border border-slate-800 cursor-pointer hover:bg-slate-900/40">
                    <input type="checkbox" checked={!!apfelSel[it.id]} onChange={(e) => setApfelSel((s) => ({ ...s, [it.id]: e.target.checked }))} className="accent-emerald-400 w-4 h-4" />
                    <span className="text-sm text-slate-300">{it.label}</span>
                  </label>
                ))}
              </div>
            </CalcSection>
          )}

          {active === "sangrado" && (
            <CalcSection
              title="Volumen sanguíneo circulante y sangrado permisible"
              resultado={
                <>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Volumen sanguíneo circulante</div>
                    <Formula>peso × 65 (♀) o × 70 (♂)</Formula>
                    <Readout value={vsc ?? "—"} unit="mL" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Sangrado permisible</div>
                    <Formula>VSC × (Hcto real − Hcto crítico) / Hcto real</Formula>
                    <Readout value={sangradoPerm ?? "—"} unit="mL" size="text-3xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Vol. eritrocitario real</div>
                      <div className="font-mono text-emerald-300 text-lg">{volEritReal ?? "—"} mL</div>
                    </div>
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Vol. eritrocitario límite</div>
                      <div className="font-mono text-emerald-300 text-lg">{volEritLimite ?? "—"} mL</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Volumen de plasma total</div>
                    <div className="font-mono text-emerald-300 text-lg">{volPlasma ?? "—"} mL</div>
                  </div>
                </>
              }
            >
              <Field label="Sexo — compartido con el módulo Peso">
                <div className="flex gap-2">
                  {["F", "M"].map((s) => (
                    <button key={s} onClick={() => setSexo(s)} className={`flex-1 py-2 rounded-md border font-mono text-sm ${sexo === s ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}>
                      {s === "F" ? "♀ Femenino" : "♂ Masculino"}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Peso (kg) — compartido con el módulo Peso">
                <input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="70" />
              </Field>

              <Field label="Hematocrito real / actual (%)">
                <input className={inputCls} type="number" value={hctoReal} onChange={(e) => setHctoReal(e.target.value)} placeholder="45" />
              </Field>

              <Field label="Hematocrito crítico (mínimo aceptable)">
                <div className="flex gap-2">
                  {[30, 28].map((v) => (
                    <button
                      key={v}
                      onClick={() => setHctoCritico(v)}
                      className={`flex-1 py-2 rounded-md border font-mono text-sm ${hctoCritico === v ? "border-emerald-400 text-emerald-300 bg-emerald-400/10" : "border-slate-700 text-slate-400"}`}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </Field>
            </CalcSection>
          )}

          {active === "hco3" && (
            <CalcSection
              title="Reposición de bicarbonato (HCO3) — adultos"
              resultado={
                <>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">HCO3 necesario</div>
                    <Formula>0.2 × peso × déficit de base</Formula>
                    <Readout value={bicarbonato?.total ?? "—"} unit="mEq total" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Dosis inicial recomendada (50%, reevaluar con gasometría después)</div>
                    <Readout value={bicarbonato?.inicial ?? "—"} unit="mEq" size="text-3xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Ampolletas 10 mL (8.9 mEq c/u)</div>
                      <div className="font-mono text-emerald-300 text-lg">{bicarbonato?.ampolletas ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-[13px] text-slate-300 mb-1">Frascos ámpula 50 mL (44.5 mEq c/u)</div>
                      <div className="font-mono text-emerald-300 text-lg">{bicarbonato?.frascos ?? "—"}</div>
                    </div>
                  </div>
                  <div className="text-[11px] text-amber-500/80 pt-2">Presentación Bicarnat 7.5% (Cuadro Básico IMSS). Verifica la concentración real disponible en tu unidad.</div>
                </>
              }
            >
              <Field label="Peso (kg) — compartido con el módulo Peso">
                <input className={inputCls} type="number" value={pesoReal} onChange={(e) => setPesoReal(e.target.value)} placeholder="70" />
              </Field>
              <Field label="Déficit de base (mEq/L, valor absoluto de la gasometría)">
                <input className={inputCls} type="number" value={deficitBase} onChange={(e) => setDeficitBase(e.target.value)} placeholder="8" />
              </Field>
            </CalcSection>
          )}

          {active === "calcio" && (
            <CalcSection
              title="Calcio corregido por albúmina — fórmula de Payne"
              resultado={
                <>
                  <div>
                    <div className="text-[13px] text-slate-300 mb-1">Calcio corregido (normal 8.5 – 10.5 mg/dL)</div>
                    <Readout value={caCorregido ?? "—"} unit="mg/dL" size="text-3xl" />
                  </div>
                  <div className="text-[11px] text-amber-500/80 pt-2 leading-relaxed">
                    Fórmula de Payne (1973): Ca medido + 0.8 × (4.0 − albúmina). Es una estimación — el calcio iónico directo sigue siendo el estándar de oro cuando esté disponible.
                  </div>
                </>
              }
            >
              <div className="grid grid-cols-2 gap-3 mb-2">
                <Field label="Calcio total medido (mg/dL)">
                  <input className={inputCls} type="number" value={caMedido} onChange={(e) => setCaMedido(e.target.value)} placeholder="8.0" />
                </Field>
                <Field label="Albúmina (g/dL)">
                  <input className={inputCls} type="number" value={albumina} onChange={(e) => setAlbumina(e.target.value)} placeholder="2.5" />
                </Field>
              </div>
            </CalcSection>
          )}

          {active === "viaaerea" && (
            <section className="max-w-lg">
              <h2 className="text-lg font-semibold text-cyan-300 mb-5">Predictores de vía aérea difícil</h2>
              <div className="text-[13px] font-semibold text-cyan-400 mb-2">Escala de Mallampati</div>
              <div className="border border-slate-800 rounded-md overflow-hidden mb-6">
                {MALLAMPATI.map((m, i) => (
                  <div key={m.clase} className={`flex gap-4 px-4 py-2.5 ${i % 2 === 0 ? "bg-slate-900/30" : ""}`}>
                    <span className="font-mono text-emerald-300 w-10">{m.clase}</span>
                    <span className="text-sm text-slate-300">{m.desc}</span>
                  </div>
                ))}
              </div>
              <div className="text-[13px] font-semibold text-cyan-400 mb-2">Otros predictores</div>
              <div className="border border-slate-800 rounded-md overflow-hidden">
                {[
                  ["Distancia tiromentoniana", "< 6 cm sugiere vía aérea difícil"],
                  ["Apertura oral", "< 3 cm (≈2 traveses de dedo) sugiere dificultad"],
                  ["Cormack-Lehane (laringoscopia)", "Grados III–IV = visión glótica difícil"],
                  ["Test de mordida (upper lip bite)", "Clase III sugiere dificultad"],
                ].map(([nombre, valor], i) => (
                  <div key={nombre} className={`flex items-center justify-between px-4 py-2.5 ${i % 2 === 0 ? "bg-slate-900/30" : ""}`}>
                    <span className="text-sm text-slate-300">{nombre}</span>
                    <span className="text-xs text-emerald-300 text-right max-w-[50%]">{valor}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {active === "scores" && (
            <section className="max-w-lg">
              <h2 className="text-lg font-semibold text-cyan-300 mb-5">Clasificación ASA y riesgo tromboembólico (Caprini)</h2>
              <div className="text-[13px] font-semibold text-cyan-400 mb-2">ASA — Estado físico</div>
              <div className="border border-slate-800 rounded-md overflow-hidden mb-6">
                {ASA_CLASES.map((a, i) => {
                  const abierta = asaAbierta === a.clase;
                  const tiene = Object.keys(a.ej).length > 0;
                  const grupos = [["Adulto", a.ej.adulto], ["Pediátrico", a.ej.pediatrico], ["Obstétrico", a.ej.obstetrico]].filter(([, t]) => t);
                  return (
                    <div key={a.clase} className={i % 2 === 0 ? "bg-slate-900/30" : ""}>
                      <button
                        type="button"
                        disabled={!tiene}
                        onClick={() => setAsaAbierta(abierta ? null : a.clase)}
                        aria-expanded={abierta}
                        className={`w-full flex items-start gap-4 px-4 py-2.5 text-left ${tiene ? "cursor-pointer hover:bg-slate-800/40" : "cursor-default"}`}
                      >
                        <span className="font-mono text-emerald-300 w-10 underline decoration-dotted underline-offset-4">{a.clase}</span>
                        <span className="text-sm text-slate-300 flex-1">{a.desc}</span>
                        {tiene && <span className="text-emerald-300/70 text-xs mt-1">{abierta ? "▲" : "▼"}</span>}
                      </button>
                      {abierta && (
                        <div className="px-4 pb-3 pl-[4.5rem] space-y-2">
                          {grupos.map(([titulo, texto]) => (
                            <div key={titulo}>
                              <div className="text-[10px] uppercase tracking-[0.15em] text-cyan-500/80">{titulo}</div>
                              <div className="text-xs text-slate-300 leading-relaxed">{texto}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500 leading-relaxed mb-6 -mt-4 space-y-1">
                <div>Toca un número para ver ejemplos aprobados por la ASA.</div>
                <div>La «E» (p. ej. ASA III-E) indica cirugía de urgencia: cuando el retraso en el tratamiento aumenta significativamente la amenaza para la vida o un órgano.</div>
                <div>* El embarazo no es una enfermedad, pero la fisiología de la parturienta está muy alterada; por eso un embarazo no complicado se clasifica ASA II.</div>
                <div>Fuente: ASA Physical Status Classification System (última modificación: 13 dic 2020). La clasificación final la asigna el anestesiólogo el día de la anestesia.</div>
              </div>
              <Caprini sel={capriniSel} setSel={setCapriniSel} />
            </section>
          )}

          {active === "referencia" && (
            <section className="max-w-2xl">
              <h2 className="text-lg font-semibold text-cyan-300 mb-2">Datos de referencia — Hemodinámica</h2>
              <p className="text-xs text-slate-500 mb-6">Valores normales de referencia en el adulto. Interpretar en contexto clínico.</p>
              <RefTable rows={REF_ROWS} />
            </section>
          )}

          {active === "potasio" && (
            <section className="max-w-2xl">
              <h2 className="text-lg font-semibold text-cyan-300 mb-2">Reposición de potasio (K+) — guía de consulta</h2>
              <p className="text-xs text-slate-500 mb-6">
                No hay una calculadora de dosis aquí a propósito: la fórmula clásica de déficit de K+ es notablemente inexacta
                (un mismo valor de K+ sérico puede corresponder a déficits corporales reales muy distintos), y el cloruro de
                potasio IV es un medicamento de alto riesgo. La práctica clínica real se guía por velocidad de infusión según
                severidad, no por un número calculado a partir de una fórmula.
              </p>
              <div className="space-y-5">
                {K_REF.map((g) => (
                  <div key={g.grupo}>
                    <div className="text-[13px] font-semibold text-cyan-400 mb-2">{g.grupo}</div>
                    <div className="space-y-2">
                      {g.filas.map(([n, v]) => (
                        <div key={n} className="rounded-lg border border-slate-800 bg-slate-900/40 px-4 py-3">
                          <div className="text-xs text-slate-400 mb-1">{n}</div>
                          <div className="text-[15px] leading-snug text-slate-100">{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <Fuentes id={active} />

          <div className="mt-10 pt-4 border-t border-slate-900 text-[11px] text-amber-500/80 leading-relaxed max-w-md">
            Herramienta de apoyo educativo. No sustituye el criterio clínico ni protocolos institucionales. Verificar siempre antes de aplicar en un paciente.
            <button onClick={() => setShowTerminos(true)} className="block mt-2 underline text-slate-400 hover:text-emerald-300">
              Términos de uso y privacidad
            </button>
          </div>
        </main>
      </div>

      {showTerminos && (
        <div role="dialog" aria-modal="true" aria-label="Términos de uso y privacidad" className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0A0E0D] border border-slate-800 rounded-lg p-5 max-w-md w-full max-h-[85vh] overflow-y-auto">
            <h2 className="text-base font-semibold text-slate-100">Términos de uso y privacidad</h2>
              <h3 className="mt-4 text-xs font-semibold text-emerald-300">Uso previsto</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">Apoyo educativo y de consulta para profesionales y estudiantes de la salud. No está dirigida a pacientes.</p>
              <h3 className="mt-4 text-xs font-semibold text-emerald-300">Tu responsabilidad</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">Los resultados pueden contener errores o no aplicar a un caso concreto. Verifica cada dato con fuentes vigentes y con los protocolos de tu institución. Las decisiones clínicas son de quien atiende al paciente.</p>
              <h3 className="mt-4 text-xs font-semibold text-emerald-300">Sin garantías</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">La app se ofrece tal como está y puede cambiar o dejar de estar disponible.</p>
              <h3 className="mt-4 text-xs font-semibold text-emerald-300">Privacidad</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">No captures datos que identifiquen a pacientes. Los valores que escribes se calculan en tu dispositivo. Tus favoritos y recientes se guardan en tu navegador. Usamos Vercel Analytics para medir visitas.</p>
              <h3 className="mt-4 text-xs font-semibold text-emerald-300">Contacto</h3>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">Errores o dudas: Instagram @anestesiapp.</p>
              <button onClick={() => setShowTerminos(false)} className="mt-5 w-full py-2.5 rounded-md border border-emerald-400/50 text-emerald-300 text-sm">
              Cerrar
            </button>
          </div>
        </div>
      )}

      {resumenResultado && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0A0E0D]/95 backdrop-blur border-t border-emerald-400/40 px-4 py-3 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.4)]">
          <span className="text-[10px] uppercase tracking-[0.15em] text-slate-400">{resumenResultado.label}</span>
          <span className="font-mono text-emerald-300 text-lg" style={{ textShadow: "0 0 12px rgba(62,213,152,0.5)" }}>
            {resumenResultado.value} <span className="text-sm text-emerald-500/70">{resumenResultado.unit}</span>
          </span>
        </div>
      )}
    </div>
  );
}