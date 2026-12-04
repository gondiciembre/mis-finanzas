// Finanzas Gonzo · fichas técnicas de ONs desde BYMA Open Data (datos públicos).
// Una vez por día baja la ficha de cada ON en dólares MEP (D), arma el cronograma de pagos
// (renta + amortización, cada 100 VN originales) y lo guarda en public.on_fichas.
// Sin claves en el código: usa SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY del entorno de Supabase.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const B = "https://open.bymadata.com.ar/vanoms-be-core/rest/api/bymadata/free/";
const H = { "Content-Type": "application/json", "Accept": "application/json", "Origin": "https://open.bymadata.com.ar", "Referer": "https://open.bymadata.com.ar/", "User-Agent": "Mozilla/5.0" };
const post = (p: string, b: unknown) => fetch(B + p, { method: "POST", headers: H, body: JSON.stringify(b), signal: AbortSignal.timeout(20000) }).then((r) => { if (!r.ok) throw new Error("BYMA " + r.status); return r.json(); });
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });

// ---------- fechas ----------
const todayART = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
function addMo(d: string, n: number, day?: number): string {
  const [y, m] = d.split("-").map(Number), dd = day || +d.slice(8, 10);
  const t = new Date(Date.UTC(y, m - 1 + n, 1)), last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(dd, last)); return t.toISOString().slice(0, 10);
}
const moDiff = (a: string, b: string) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));

// ---------- lectura del texto libre ----------
const NUMW: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, veinte: 20 };
const num = (s: string) => parseFloat(s.replace(",", "."));
function freqTxt(t: string): number { // meses entre pagos de renta, si el texto lo dice
  if (/semestr/i.test(t)) return 6; if (/trimes/i.test(t)) return 3; if (/mensual/i.test(t)) return 1;
  if (/(pagos?|intereses|servicios?)\s+anual|anualmente|pago anual/i.test(t)) return 12; return 0;
}
function rateOf(t: string): number | null {
  if (/referencia|badlar|tamar|variable|margen|cer\b|uva|escalonad|step/i.test(t)) return null;
  const m = t.match(/(\d{1,2}(?:[.,]\d{1,4})?)\s*%/); if (!m) return null;
  const r = num(m[1]); return r > 0 && r <= 20 ? r : null;
}
type Amort = { bullet: true } | { pcts: number[]; every: number | null } | null;
function amortOf(a: string): Amort {
  const t = a.replace(/\s+/g, " ").trim();
  if (!t) return { bullet: true }; // sin dato: casi siempre es al vencimiento (se marca como estimado)
  if (/^(en )?(un|una) (solo )?(pago|cuota)|al ven|vencimiento\.?$/i.test(t) && !/cuotas/i.test(t)) return { bullet: true };
  const every = /anual/i.test(t) ? 12 : /semestr/i.test(t) ? 6 : /trimestr/i.test(t) ? 3 : null;
  let m = t.match(/(\d+|\w+)\s*(?:\(\w+\)\s*)?cuotas[^%]*?(?:de|del)\s*(\d+(?:[.,]\d+)?)\s*%/i); // "EN 8 CUOTAS DE 12,5%", "CUATRO CUOTAS DE 25%"
  if (m) { const n = /^\d+$/.test(m[1]) ? +m[1] : NUMW[m[1].toLowerCase()] || 0, p = num(m[2]); if (n > 0 && n <= 60 && Math.abs(n * p - 100) < 0.05) return { pcts: Array(n).fill(p), every }; }
  m = t.match(/(\w+)\s*(?:cuotas|pagos)[^%]*?(?:dos|2)\s*(?:de|del)\s*(\d+(?:[.,]\d+)?)\s*%[^%]*?(?:[uú]ltim[ao])\s*(?:de|del)\s*(\d+(?:[.,]\d+)?)\s*%/i); // "TRES CUOTAS, DOS DE 33% Y LA ULTIMA DE 34%"
  if (m) { const a1 = num(m[2]), a2 = num(m[3]); if (Math.abs(2 * a1 + a2 - 100) < 1.5) return { pcts: [a1, a1, a2], every }; }
  m = t.match(/(\d+|\w+)\s*(?:\(\w+\)\s*)?cuotas[^.]*?iguales/i); // "20 (veinte) cuotas trimestrales ... iguales"
  if (m) { const n = /^\d+$/.test(m[1]) ? +m[1] : NUMW[m[1].toLowerCase()] || 0; if (n > 0 && n <= 60) return { pcts: Array(n).fill(100 / n), every }; }
  return null;
}

// ---------- cronograma ----------
function build(f: any, today: string) {
  const vto = (f.v || "").slice(0, 10), emi = (f.e || "").slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(vto) || vto <= today || vto > "2060-12-31") return { skip: "vencimiento" };
  if (!/d[óo]lar/i.test(f.mon || "D")) return { skip: "moneda" };
  const rate = rateOf(f.i || ""); if (rate == null) return { skip: "tasa" };
  const am = amortOf(f.a || ""); if (!am) return { skip: "amortización" };
  const ft = freqTxt((f.i || "") + " " + (f.a || "")); let p = ft, est = !ft;
  if (!p) { // sin frecuencia en el texto: semestral si encaja con la emisión, si no la que encaje
    const span = emi && emi < vto ? moDiff(emi, vto) : 0;
    p = !span || span % 6 == 0 ? 6 : span % 3 == 0 ? 3 : span < 12 ? span : 6;
  }
  const res = f.n > 0 && f.r > 0 ? Math.min(1, f.r / f.n) : 1, day = +vto.slice(8, 10);
  // amortizaciones futuras (cada 100 VN originales)
  let A: [string, number][] = [];
  if ("bullet" in am) A = [[vto, 100 * res]];
  else {
    // cada cuánto amortiza: lo que diga el texto; si no, la periodicidad que mejor explica el residual actual
    const n = am.pcts.length, sched = (ev: number) => am.pcts.map((v, k) => [addMo(vto, -ev * (n - 1 - k), day), v] as [string, number]).filter(([d]) => d > today);
    const cands = am.every ? [am.every] : [...new Set(n <= 4 ? [12, p, 6, 3] : [p, 12, 6, 3])];
    let best: [string, number][] = [], bd = 1e9;
    for (const ev of cands) { const S = sched(ev), s = S.reduce((x, [, v]) => x + v, 0), dd = Math.abs(s - 100 * res); if (S.length && dd < bd - 1e-9) { bd = dd; best = S; } }
    A = best; const s = A.reduce((x, [, v]) => x + v, 0);
    if (!A.length || s <= 0) return { skip: "amortización" };
    if (bd > 1) est = true; if (Math.abs(s - 100 * res) > 0.01) A = A.map(([d, v]) => [d, v * 100 * res / s]);
  }
  // fechas de renta: hacia atrás desde el vencimiento, más las fechas de amortización
  const D = new Set<string>(); for (let k = 0; ; k++) { const d = addMo(vto, -p * k, day); if (d <= today || (emi && d <= emi)) break; D.add(d); if (k > 400) break; }
  A.forEach(([d]) => D.add(d));
  const dates = [...D].sort(); let out = 100 * res, prev = "";
  const fl: [string, number, number][] = [];
  for (const d of dates) {
    const mo = prev ? moDiff(prev, d) : p, r = rate / 100 * out * Math.min(mo, p) / 12, a = A.filter(([x]) => x == d).reduce((s, [, v]) => s + v, 0);
    fl.push([d, Math.round(r * 1e4) / 1e4, Math.round(a * 1e4) / 1e4]); out -= a; prev = d;
  }
  return { fl, rate, p, est, res: Math.round(res * 1e4) / 1e4, vto, bullet: "bullet" in am };
}

// ---------- calificaciones de riesgo (FIX SCR) publicadas en obligacionesnegociables.com.ar ----------
const norm = (x: string) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\b(s\.?\s?a\.?\s?u?\.?|s\.?r\.?l\.?|sociedad anonima|cia\.?|compania|argentina de|y cia)\b/g, " ").replace(/[^a-z0-9& ]/g, " ").replace(/\s+/g, " ").trim();
const LT = /^(emisor|endeudamiento de largo plazo|calificaci[oó]n de largo plazo|fortaleza financiera de largo plazo)/i;
async function ratings(): Promise<{ k: string; r: string; d: string }[]> {
  try {
    const r = await fetch("https://obligacionesnegociables.com.ar/cotizaciones/", { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(25000) });
    if (!r.ok) return []; const h = await r.text(), out: { k: string; r: string; d: string }[] = [];
    const grab = (name: string, open: string, close: string) => { const i = h.indexOf("const " + name + " = "); if (i < 0) return null; const a = h.indexOf(open, i), b = h.indexOf(close + ";", a); try { return JSON.parse(h.slice(a, b + 1)); } catch (_) { return null; } };
    const R = grab("RATINGS_DATA", "{", "}"), C = grab("COMPANY_DATA", "[", "]");
    if (R) Object.entries(R).forEach(([k, v]: [string, any]) => { if (v && v.rating && v.rating != "N/D" && LT.test(v.type || "")) out.push({ k: norm(k), r: v.rating, d: v.date || "" }); });
    if (C) (C as any[]).forEach((c) => { if (c.rating && c.rating != "N/D" && !/f \(|sf|^BV|^CP/i.test(c.rating)) out.push({ k: norm(c.name), r: c.rating, d: "" }); });
    return out.filter((x) => x.k.length >= 3);
  } catch (_) { return []; }
}
function rateFor(em: string, RT: { k: string; r: string; d: string }[]) {
  const n = norm(em); if (!n) return null; let best: any = null;
  for (const x of RT) if (n == x.k || n.startsWith(x.k + " ") || x.k.startsWith(n + " ")) { if (!best || x.k.length > best.k.length || (x.k.length == best.k.length && x.d > best.d)) best = x; }
  return best ? { cal: best.r.replace(/\s*\(arg\)\s*/i, "").trim(), cald: best.d || null } : null;
}

async function run(save: boolean) {
  const t0 = Date.now(), today = todayART();
  const panel: any[] = await post("negociable-obligations", { excludeZeroPxAndQty: false, T2: false, T1: false, T0: true });
  const D = [...new Set(panel.filter((x) => /D$/.test(x.symbol)).map((x) => x.symbol as string))];
  const raw: any[] = []; let i = 0, err = 0;
  const worker = async () => { while (i < D.length) { const s = D[i++]; try { const j: any = await post("bnown/fichatecnica/especies/general", { symbol: s }); const d = j && j.data && j.data[0]; if (d) raw.push({ s, i: d.interes || "", a: d.formaAmortizacion || "", v: d.fechaVencimiento || "", e: d.fechaEmision || "", n: d.montoNominal, r: d.montoResidual, em: d.emisor || "", ley: d.ley || d.paisLey || "", mon: d.moneda || "", isin: d.codigoIsin || "" }); } catch (_) { err++; } } };
  const [RT] = await Promise.all([ratings(), Promise.all(Array.from({ length: 8 }, worker))]);
  const on: Record<string, unknown> = {}, why: Record<string, number> = {};
  for (const f of raw) {
    const b: any = build(f, today); if (b.skip) { why[b.skip] = (why[b.skip] || 0) + 1; continue; }
    on[f.s.replace(/D$/, "")] = { em: f.em, ley: /extranj|ny|nueva york/i.test(f.ley) ? "NY" : /nacional|arg/i.test(f.ley) ? "ARG" : null, isin: f.isin, ...(rateFor(f.em, RT) || {}), ...b };
  }
  const stats = { panel: D.length, fichas: raw.length, errores: err, conFlujo: Object.keys(on).length, estimados: Object.values(on).filter((x: any) => x.est).length, calificaciones: RT.length, conCalificacion: Object.values(on).filter((x: any) => x.cal).length, omitidas: why, ms: Date.now() - t0 };
  if (save && Object.keys(on).length > 50) { const { error } = await SB.from("on_fichas").upsert({ id: "byma", ts: new Date().toISOString(), data: { d: today, on }, stats }); if (error) throw new Error(error.message); }
  return stats;
}

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { data: sec } = await SB.from("app_secret").select("v").eq("k", "cron").maybeSingle();
    if (!sec || body.s !== sec.v) return json({ error: "No autorizado" }, 401);
    return json({ ok: true, ...(await run(body.dry !== true)) });
  } catch (e) { return json({ error: String((e as Error).message || e) }, 500); }
});
