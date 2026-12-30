// @ts-nocheck
import React, { useState, useMemo } from "react";

// ---------- Fórmulas y datos clínicos ----------

function pesoIdealBMI(alturaCm, sexo) {
  if (!alturaCm || alturaCm <= 0) return null;
  const alturaM = alturaCm / 100;
  const factor = sexo === "M" ? 23 : 21.5;
  return Math.round(alturaM * alturaM * factor * 100) / 100;
}

function pesoPredichoDevine(alturaCm, sexo) {
  if (!alturaCm || alturaCm <= 0) return null;
  const base = sexo === "M" ? 50 : 45;
  const peso = (alturaCm - 152.4) * 0.9 + base;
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
    ["Estándar, vía periférica", "10 – 20 mEq/hora"],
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
  { id: "peso", eyebrow: "01", label: "Peso ideal / predicho / corregido", grupo: "Paciente" },
  { id: "ett", eyebrow: "02", label: "Tubo endotraqueal", grupo: "Vía aérea y ventilación" },
  { id: "ventmec", eyebrow: "03", label: "Ventilación mecánica", grupo: "Vía aérea y ventilación" },
  { id: "aminas", eyebrow: "04", label: "Conversión de aminas", grupo: "Farmacología" },
  { id: "induccion", eyebrow: "05", label: "Inducción y sedación", grupo: "Farmacología" },
  { id: "anestlocales", eyebrow: "06", label: "Dosis máx. anestésicos locales", grupo: "Farmacología" },
  { id: "balance", eyebrow: "07", label: "Balance de líquidos", grupo: "Líquidos y metabolismo" },
  { id: "gasometria", eyebrow: "08", label: "Interpretación de gasometría", grupo: "Líquidos y metabolismo" },
  { id: "hco3", eyebrow: "09", label: "Reposición de bicarbonato (HCO3)", grupo: "Líquidos y metabolismo" },
  { id: "calcio", eyebrow: "10", label: "Calcio corregido por albúmina", grupo: "Líquidos y metabolismo" },
  { id: "apfel", eyebrow: "11", label: "Score de Apfel (NVPO)", grupo: "Riesgo perioperatorio" },
  { id: "sangrado", eyebrow: "12", label: "Volumen sanguíneo y sangrado permisible", grupo: "Riesgo perioperatorio" },
  { id: "viaaerea", eyebrow: "", label: "Vía aérea difícil", grupo: "Referencia" },
  { id: "scores", eyebrow: "", label: "ASA y Caprini", grupo: "Referencia" },
  { id: "referencia", eyebrow: "", label: "Hemodinámica", grupo: "Referencia" },
  { id: "potasio", eyebrow: "", label: "Reposición de potasio (K+)", grupo: "Referencia" },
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
      <span className="block text-[11px] uppercase tracking-[0.15em] text-slate-400 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

const inputCls = "w-full bg-slate-900/80 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-md px-3 py-2 text-slate-100 font-mono tabular-nums";

function DrugTable({ title, lista, peso }) {
  return (
    <div className="mb-6">
      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2">{title}</div>
      <div className="space-y-2">
        {(peso ?? lista).map((f) => (
          <div key={f.nombre} className="flex items-center justify-between border-b border-slate-900 pb-2">
            <span className="text-sm text-slate-300">{f.nombre}</span>
            <span className="font-mono text-emerald-300 tabular-nums text-sm">
              {peso ? `${f.lowVal} – ${f.highVal} ${f.unidad}` : `${f.low} – ${f.high} ${f.unidad}/kg`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalcSection({ title, children, resultado, maxW = "max-w-4xl" }) {
  return (
    <section className={maxW}>
      <h2 className="text-sm uppercase tracking-[0.15em] text-slate-400 mb-6">{title}</h2>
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
          <div className="text-[11px] uppercase tracking-[0.15em] text-cyan-500/80 mb-2">{grupo.grupo}</div>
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
  const [active, setActive] = useState("peso");
  const [asaAbierta, setAsaAbierta] = useState(null);

  const [altura, setAltura] = useState("");
  const [sexo, setSexo] = useState("F");
  const [pesoReal, setPesoReal] = useState("");
  const pesoIdeal = useMemo(() => pesoIdealBMI(parseFloat(altura), sexo), [altura, sexo]);
  const pesoPredicho = useMemo(() => pesoPredichoDevine(parseFloat(altura), sexo), [altura, sexo]);
  const abw = useMemo(() => pesoCorregido(pesoReal, pesoIdeal), [pesoReal, pesoIdeal]);

  const [edad, setEdad] = useState("");
  const ett = useMemo(() => tuboETT(edad), [edad]);

  const [modo, setModo] = useState("mcg2ml");
  const [dosis, setDosis] = useState("");
  const [mlHr, setMlHr] = useState("");
  const [mgBolsa, setMgBolsa] = useState("");
  const [volBolsa, setVolBolsa] = useState("");
  const resultadoAminas = useMemo(() => {
    if (modo === "mcg2ml") return aminasMcgKgMinToMlHr(dosis, pesoReal, mgBolsa, volBolsa);
    return aminasMlHrToMcgKgMin(mlHr, pesoReal, mgBolsa, volBolsa);
  }, [modo, dosis, mlHr, pesoReal, mgBolsa, volBolsa]);

  const induccion = useMemo(() => dosisPorPeso(pesoReal, INDUCCION_DRUGS), [pesoReal]);
  const sedacion = useMemo(() => dosisPorPeso(pesoReal, SEDACION_DRUGS), [pesoReal]);

  const [conEpi, setConEpi] = useState(false);
  const dosisAL = useMemo(() => dosisMaxAL(pesoReal, conEpi), [pesoReal, conEpi]);

  const [gasoPh, setGasoPh] = useState("");
  const [gasoPco2, setGasoPco2] = useState("");
  const [gasoHco3, setGasoHco3] = useState("");
  const [gasoPao2, setGasoPao2] = useState("");
  const gaso = useMemo(() => interpretarGasometria(gasoPh, gasoPco2, gasoHco3, gasoPao2), [gasoPh, gasoPco2, gasoHco3, gasoPao2]);

  const [apfelSel, setApfelSel] = useState({});
  const apfelScore = Object.values(apfelSel).filter(Boolean).length;

  const [hctoReal, setHctoReal] = useState("");
  const [hctoCritico, setHctoCritico] = useState(30);
  const vsc = useMemo(() => volumenSanguineo(pesoReal, sexo), [pesoReal, sexo]);
  const sangradoPerm = useMemo(() => sangradoPermisible(vsc, hctoReal, hctoCritico), [vsc, hctoReal, hctoCritico]);
  const volEritReal = useMemo(() => volEritrocitario(vsc, hctoReal), [vsc, hctoReal]);
  const volEritLimite = useMemo(() => volEritrocitario(vsc, hctoCritico), [vsc, hctoCritico]);
  const volPlasma = useMemo(() => (vsc != null && volEritReal != null ? vsc - volEritReal : null), [vsc, volEritReal]);

  const [deficitBase, setDeficitBase] = useState("");
  const bicarbonato = useMemo(() => bicarbonatoNecesario(pesoReal, deficitBase), [pesoReal, deficitBase]);

  const [caMedido, setCaMedido] = useState("");
  const [albumina, setAlbumina] = useState("");
  const caCorregido = useMemo(() => calcioCorregido(caMedido, albumina), [caMedido, albumina]);

  const [mlKg, setMlKg] = useState("6");
  const vt = useMemo(() => volumenTidal(pesoPredicho, mlKg), [pesoPredicho, mlKg]);
  const [vtVm, setVtVm] = useState("");
  const [frVm, setFrVm] = useState("");
  const vm = useMemo(() => volumenMinuto(vtVm, frVm), [vtVm, frVm]);
  const [vtCst, setVtCst] = useState("");
  const [pplatCst, setPplatCst] = useState("");
  const [peepCst, setPeepCst] = useState("");
  const cst = useMemo(() => distensibilidadEstatica(vtCst, pplatCst, peepCst), [vtCst, pplatCst, peepCst]);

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
  const repo = useMemo(() => reposicionPerioperatoria(pesoReal, horasAyuno, severidad), [pesoReal, horasAyuno, severidad]);

  const [showIntro, setShowIntro] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const currentModule = MODULES.find((m) => m.id === active);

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
      case "balance": return { label: "Balance neto", value: io.balance, unit: "mL" };
      default: return null;
    }
  })();

  const [shareToast, setShareToast] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackBannerOpen, setFeedbackBannerOpen] = useState(() => {
    try { return localStorage.getItem("feedback_banner_dismissed") !== "1"; } catch (e) { return true; }
  });
  const cerrarFeedbackBanner = () => {
    setFeedbackBannerOpen(false);
    try { localStorage.setItem("feedback_banner_dismissed", "1"); } catch (e) { /* sin storage */ }
  };
  const INSTAGRAM_USER = "anestesiapp";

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

  React.useEffect(() => {
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator?.standalone === true;
    if (!isStandalone) setShowInstallBanner(true);
    setIsIOS(/iPhone|iPad|iPod/.test(window.navigator.userAgent));
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0E0D] text-slate-100 flex flex-col">
      <style>{`@keyframes scan { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }`}</style>

      {showIntro && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-[#0D1210] border border-slate-800 rounded-lg p-6">
            <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-400/80 mb-1">Bienvenido</div>
            <h2 className="text-lg font-semibold mb-4">Cómo usar esta app</h2>
            <ul className="space-y-3 text-sm text-slate-300 mb-6">
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">1.</span><span>Toca la barra de arriba (celular) o el menú lateral (compu) para elegir un módulo.</span></li>
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">2.</span><span>Llena los campos — el resultado se calcula solo, sin botón de "calcular".</span></li>
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">3.</span><span>La sección <span className="text-cyan-400">Referencia</span> son datos consultables, no calculadoras.</span></li>
              <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 w-4">4.</span><span>Toca el <span className="font-mono">?</span> de arriba cuando quieras volver a ver esto.</span></li>
            </ul>
            <div className="text-[11px] text-amber-500/80 mb-5 leading-relaxed">Herramienta de apoyo educativo. No sustituye el criterio clínico ni protocolos institucionales.</div>
            <button
              onClick={() => setShowIntro(false)}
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
          <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-400/80">Panel clínico</div>
          <div className="text-lg font-semibold tracking-tight">Calculadoras de Anestesia</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-slate-500 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> ACTIVO
          </div>
          <button
            onClick={compartirApp}
            className="h-7 pl-2.5 pr-3 rounded-full border border-emerald-400/50 bg-emerald-400/10 text-emerald-300 flex items-center gap-1.5 text-xs font-medium hover:bg-emerald-400/20 hover:border-emerald-400"
            aria-label="Compartir"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.6" y1="10.5" x2="15.4" y2="6.5" />
              <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
            </svg>
            Compartir
          </button>
          <button
            onClick={() => setShowFeedback(true)}
            className="h-7 w-7 sm:w-auto sm:pl-2.5 sm:pr-3 rounded-full border border-slate-700 text-slate-400 flex items-center justify-center gap-1.5 text-xs font-medium hover:border-emerald-400 hover:text-emerald-300"
            aria-label="Comentarios"
            title="Enviar comentarios o sugerencias"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="hidden sm:inline">Comentarios</span>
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
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-400/15 border border-emerald-400/50 text-emerald-300 text-xs px-4 py-2 rounded-full">
          {shareToast}
        </div>
      )}

      {showInstallBanner && (
        <div className="md:hidden bg-emerald-400/10 border-b border-emerald-400/30 px-4 py-2.5 flex items-start gap-2">
          <span className="text-emerald-300 mt-0.5">📲</span>
          <div className="flex-1 text-xs text-emerald-100 leading-relaxed">
            <span className="font-semibold">Instálala en tu pantalla de inicio</span> — {isIOS
              ? <>en Safari toca compartir <span className="font-mono">⬆️</span> → "Añadir a pantalla de inicio".</>
              : <>toca los 3 puntos (⋮) arriba → "Instalar app" o "Añadir a pantalla principal".</>}
          </div>
          <button onClick={() => setShowInstallBanner(false)} className="text-emerald-300/70 text-lg leading-none px-1" aria-label="Cerrar aviso">×</button>
        </div>
      )}

      {feedbackBannerOpen && (
        <div className="sm:hidden bg-slate-900/60 border-b border-slate-800 px-4 py-2 flex items-center gap-2">
          <button
            onClick={() => setShowFeedback(true)}
            className="flex-1 flex items-center gap-2 text-left"
            aria-label="Enviar comentarios por Instagram"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-300 shrink-0">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="flex-1 text-xs text-slate-300 leading-snug">
              <span className="text-emerald-300 font-semibold">¿Sugerencias o errores?</span> Cuéntanos por Instagram
            </span>
            <span className="text-emerald-300 text-sm leading-none">›</span>
          </button>
          <button onClick={cerrarFeedbackBanner} className="text-slate-500 text-lg leading-none px-1" aria-label="Cerrar aviso">×</button>
        </div>
      )}

      <div className="md:hidden border-b border-slate-800 relative z-20">
        <button
          onClick={() => setMobileNavOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-900/40"
        >
          <div className="text-left">
            {currentModule?.eyebrow && <div className={`text-[10px] tracking-[0.15em] font-mono ${currentModule?.grupo === "Referencia" ? "text-cyan-500" : "text-slate-500"}`}>{currentModule?.eyebrow}</div>}
            <div className="text-sm text-emerald-300">{currentModule?.label}</div>
          </div>
          <span
            className={`flex items-center justify-center w-9 h-9 rounded-full bg-emerald-400/15 border border-emerald-400/50 transition-transform duration-200 ${mobileNavOpen ? "rotate-180" : ""}`}
            style={{ transformOrigin: "50% 50%" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-300">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>
        {mobileNavOpen && (
          <div className="px-3 pb-3 max-h-[70vh] overflow-y-auto">
            <div className="relative mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar módulo…"
                className="w-full bg-slate-900/80 border border-slate-700 focus:border-emerald-400 focus:outline-none rounded-md pl-3 pr-3 py-2 text-sm text-slate-100"
              />
            </div>
            {gruposVisibles.map((g) => (
              <div key={g.nombre} className="mb-3">
                <div className="px-1 py-1 text-[10px] uppercase tracking-[0.2em] text-slate-600">{g.nombre}</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {g.items.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { setActive(m.id); setMobileNavOpen(false); }}
                      className={`text-left px-3 py-2.5 rounded-md border transition-colors ${
                        active === m.id ? "bg-emerald-400/10 border-emerald-400/60" : "border-slate-800 hover:bg-slate-900/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        {m.eyebrow && <div className={`text-[10px] tracking-[0.15em] font-mono ${m.grupo === "Referencia" ? "text-cyan-500" : "text-slate-500"}`}>{m.eyebrow}</div>}
                        <StarIcon active={favoritos.includes(m.id)} onClick={(e) => toggleFavorito(m.id, e)} />
                      </div>
                      <div className={`text-xs leading-tight ${active === m.id ? "text-emerald-300" : "text-slate-300"}`}>{m.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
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
                      {m.eyebrow && <div className={`text-[10px] tracking-[0.15em] font-mono ${m.grupo === "Referencia" ? "text-cyan-500" : "text-slate-500"}`}>{m.eyebrow}</div>}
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

          {active === "peso" && (
            <CalcSection
              title="Peso ideal, predicho y corregido"
              resultado={
                <>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Peso ideal — talla (m)² × 21.5 (♀) o × 23 (♂)</div>
                    <Readout value={pesoIdeal ?? "—"} unit="kg" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Peso predicho (PBW) — (talla cm − 152.4) × 0.9 + 45 (♀) o + 50 (♂), usado para volumen tidal</div>
                    <Readout value={pesoPredicho ?? "—"} unit="kg" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Peso corregido — peso ideal + 0.5 × (peso real − peso ideal), pacientes con obesidad</div>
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
                <RangoAviso mostrar={fueraDeRango(altura, 120, 210)} />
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
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Diámetro interno (mm)</div>
                    <Readout value={ett?.diametro ?? "—"} size="text-2xl" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Profundidad de inserción (cm, comisura labial)</div>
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
              <h2 className="text-sm uppercase tracking-[0.15em] text-slate-400 mb-6">Ventilación mecánica</h2>

              <div className="md:grid md:grid-cols-2 md:gap-6">
                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Volumen tidal protector</div>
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
                  <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Volumen minuto</div>
                  <div className="grid grid-cols-2 gap-3 mb-2">
                    <Field label="Volumen tidal (ml)"><input className={inputCls} type="number" value={vtVm} onChange={(e) => setVtVm(e.target.value)} placeholder="420" /></Field>
                    <Field label="Frecuencia (rpm)"><input className={inputCls} type="number" value={frVm} onChange={(e) => setFrVm(e.target.value)} placeholder="14" /></Field>
                  </div>
                  <Readout value={vm ?? "—"} unit="L/min" size="text-3xl" />
                </div>

                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30 md:col-span-2">
                  <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Distensibilidad estática</div>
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
              <h2 className="text-sm uppercase tracking-[0.15em] text-slate-400 mb-6">Balance de líquidos</h2>

              <div className="md:grid md:grid-cols-2 md:gap-6 md:items-start">
                <div className="mb-6 md:mb-0 p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Ingresos y egresos</div>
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
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Ingresos / Egresos</div>
                      <div className="font-mono text-sm text-slate-300">{io.ingresos} ml / {io.egresos} ml</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Balance neto</div>
                      <Readout value={io.balance} unit="ml" size="text-2xl" />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-md border border-slate-800 bg-slate-900/30">
                  <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Reposición perioperatoria (déficit + mantenimiento + tercer espacio)</div>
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
                        <div className="text-[10px] uppercase tracking-[0.1em] text-slate-500">Hora 1</div>
                        <div className="font-mono text-emerald-300">{repo?.hora1 ?? "—"}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.1em] text-slate-500">Hora 2</div>
                        <div className="font-mono text-emerald-300">{repo?.hora2 ?? "—"}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-[0.1em] text-slate-500">Hora 3</div>
                        <div className="font-mono text-emerald-300">{repo?.hora3 ?? "—"}</div>
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-600 text-center">ml a infundir por hora (regla 50% / 25% / 25% del déficit)</div>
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
                    <div key={f.nombre} className="flex items-center justify-between border-b border-slate-900 pb-2">
                      <span className="text-sm text-slate-300">{f.nombre}</span>
                      <span className="font-mono text-emerald-300 tabular-nums text-sm">{dosisAL ? `${f.mg} mg` : `${f.mg} mg/kg`} <span className="text-slate-600">· tope {f.tope} mg</span></span>
                    </div>
                  ))}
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
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Estado ácido-base</div>
                    <Readout value={gaso?.estado ?? "—"} size="text-2xl" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Trastorno primario</div>
                    <div className="font-mono text-emerald-300 text-lg">{gaso?.primario ?? "—"}</div>
                  </div>
                  {gaso?.compensacion && (
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Compensación</div>
                      <div className="text-sm text-slate-300 leading-relaxed">{gaso.compensacion}</div>
                    </div>
                  )}
                  {gaso?.oxigenacion && (
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Oxigenación</div>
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
            </CalcSection>
          )}

          {active === "apfel" && (
            <CalcSection
              title="Score de Apfel — riesgo de NVPO"
              resultado={
                <div>
                  <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Factores presentes: {apfelScore} de 4</div>
                  <Readout value={APFEL_RIESGO[apfelScore]} size="text-4xl" />
                  <div className="text-xs text-slate-500 mt-1">Riesgo estimado de náusea/vómito postoperatorio</div>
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
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Volumen sanguíneo circulante — peso × 65 (♀) o × 70 (♂)</div>
                    <Readout value={vsc ?? "—"} unit="mL" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Sangrado permisible — VSC × (Hcto real − Hcto crítico) / Hcto real</div>
                    <Readout value={sangradoPerm ?? "—"} unit="mL" size="text-3xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Vol. eritrocitario real</div>
                      <div className="font-mono text-emerald-300 text-lg">{volEritReal ?? "—"} mL</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Vol. eritrocitario límite</div>
                      <div className="font-mono text-emerald-300 text-lg">{volEritLimite ?? "—"} mL</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Volumen de plasma total</div>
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
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">HCO3 necesario — 0.2 × peso × déficit de base</div>
                    <Readout value={bicarbonato?.total ?? "—"} unit="mEq total" size="text-3xl" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Dosis inicial recomendada (50%, reevaluar con gasometría después)</div>
                    <Readout value={bicarbonato?.inicial ?? "—"} unit="mEq" size="text-3xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Ampolletas 10 mL (8.9 mEq c/u)</div>
                      <div className="font-mono text-emerald-300 text-lg">{bicarbonato?.ampolletas ?? "—"}</div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Frascos ámpula 50 mL (44.5 mEq c/u)</div>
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
                    <div className="text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Calcio corregido (normal 8.5 – 10.5 mg/dL)</div>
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
              <h2 className="text-sm uppercase tracking-[0.15em] text-cyan-400 mb-6">Predictores de vía aérea difícil</h2>
              <div className="text-[11px] uppercase tracking-[0.15em] text-cyan-500/80 mb-2">Escala de Mallampati</div>
              <div className="border border-slate-800 rounded-md overflow-hidden mb-6">
                {MALLAMPATI.map((m, i) => (
                  <div key={m.clase} className={`flex gap-4 px-4 py-2.5 ${i % 2 === 0 ? "bg-slate-900/30" : ""}`}>
                    <span className="font-mono text-emerald-300 w-10">{m.clase}</span>
                    <span className="text-sm text-slate-300">{m.desc}</span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] uppercase tracking-[0.15em] text-cyan-500/80 mb-2">Otros predictores</div>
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
              <h2 className="text-sm uppercase tracking-[0.15em] text-cyan-400 mb-6">Clasificación ASA y riesgo tromboembólico (Caprini)</h2>
              <div className="text-[11px] uppercase tracking-[0.15em] text-cyan-500/80 mb-2">ASA — Estado físico</div>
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
              <div className="text-[11px] uppercase tracking-[0.15em] text-cyan-500/80 mb-2">Caprini — riesgo de TVP</div>
              <div className="border border-slate-800 rounded-md p-4 text-sm text-slate-300 leading-relaxed">
                Escala de puntos ponderados que suma factores como edad, tipo de cirugía, movilidad, antecedentes de TVP/TEP, trombofilias y comorbilidades. Estratificación aproximada por puntaje total:
                <div className="mt-3 space-y-1 font-mono text-xs text-emerald-300">
                  <div>0 pts → riesgo muy bajo</div>
                  <div>1–2 pts → riesgo bajo</div>
                  <div>3–4 pts → riesgo moderado</div>
                  <div>≥5 pts → riesgo alto</div>
                </div>
                <div className="mt-3 text-xs text-amber-500/80">Dado el número de ítems ponderados, usar la escala completa validada para el puntaje definitivo de un paciente real.</div>
              </div>
            </section>
          )}

          {active === "referencia" && (
            <section className="max-w-2xl">
              <h2 className="text-sm uppercase tracking-[0.15em] text-cyan-400 mb-2">Datos de referencia — Hemodinámica</h2>
              <p className="text-xs text-slate-500 mb-6">Valores normales de referencia en el adulto. Interpretar en contexto clínico.</p>
              <RefTable rows={REF_ROWS} />
            </section>
          )}

          {active === "potasio" && (
            <section className="max-w-2xl">
              <h2 className="text-sm uppercase tracking-[0.15em] text-cyan-400 mb-2">Reposición de potasio (K+) — guía de consulta</h2>
              <p className="text-xs text-slate-500 mb-6">
                No hay una calculadora de dosis aquí a propósito: la fórmula clásica de déficit de K+ es notablemente inexacta
                (un mismo valor de K+ sérico puede corresponder a déficits corporales reales muy distintos), y el cloruro de
                potasio IV es un medicamento de alto riesgo. La práctica clínica real se guía por velocidad de infusión según
                severidad, no por un número calculado a partir de una fórmula.
              </p>
              <RefTable rows={K_REF} />
            </section>
          )}

          <div className="mt-10 pt-4 border-t border-slate-900 text-[11px] text-amber-500/80 leading-relaxed max-w-md">
            Herramienta de apoyo educativo. No sustituye el criterio clínico ni protocolos institucionales. Verificar siempre antes de aplicar en un paciente.
          </div>
        </main>
      </div>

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