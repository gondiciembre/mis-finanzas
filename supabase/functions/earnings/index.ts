// Finanzas Gonzo · resultados de empresas de EE.UU. (Supabase Edge Function "earnings")
// op "cal" (o sin op): calendario de rendimientos.co/api/earnings (no permite leerlo desde otra web y trae ~800 KB):
//   sin duplicados ni empresas de menos de US$ 50 M, compacto.
// op "res": por fecha, EPS estimado y real, sorpresa y EPS de hace un año (calendario público de Nasdaq).
// op "fx": dólar MEP de Cocos y oficial de Banco Nación de comparadolar.ar (por si el navegador no puede leerlo directo).
// op "ext": pre-market y after-market de acciones de EE.UU. (Yahoo) contra el último cierre.
// op "px": reacción del precio a cada reporte (Yahoo Finance): antes del reporte y después, con pre/after-market si todavía no hubo rueda.
// Solo responde a usuarios con sesión iniciada en la app.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ORIGIN = "https://gondiciembre.github.io";
const CORS = { "Access-Control-Allow-Origin": ORIGIN, "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
type Any = any;
const ISO = /^\d{4}-\d\d-\d\d$/;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";
const mem = new Map<string, { at: number; v: Any }>();
const cached = async (key: string, ttl: number, fn: () => Promise<Any>) => { const h = mem.get(key); if (h && Date.now() - h.at < ttl) return h.v; const v = await fn(); mem.set(key, { at: Date.now(), v }); return v; };
const nyNow = () => { const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()); const g = (t: string) => p.find((x) => x.type == t)!.value; return { d: `${g("year")}-${g("month")}-${g("day")}`, hm: `${g("hour").replace("24", "00")}:${g("minute")}` }; };
const nyDate = (ts: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts * 1000));

/* ---------- calendario (rendimientos.co) ---------- */
async function cal(start: string, end: string) {
  return cached("cal|" + start + "|" + end, 3 * 3600e3, async () => {
    const r = await fetch(`https://rendimientos.co/api/earnings?start=${start}&end=${end}`, { headers: { "User-Agent": UA, "Accept": "application/json", "Referer": "https://rendimientos.co/earnings" } });
    if (!r.ok) throw new Error("rendimientos.co respondió " + r.status);
    const j: Any = await r.json(), by: Record<string, Any[]> = {};
    for (const k of Object.keys(j || {})) {
      if (!ISO.test(k) || !Array.isArray(j[k])) continue;
      const seen = new Set<string>(), L: Any[] = [];
      for (const x of j[k]) {
        if (!x || !x.symbol || seen.has(x.symbol)) continue;
        const c = Math.round((+x.marketCap || 0) / 1e6); if (c < 50) continue;
        seen.add(x.symbol);
        // [ticker, hora NY "HH:MM", capitalización en US$ millones, "año trimestre", fecha confirmada 1/0]
        L.push([String(x.symbol), String(x.earningsTime || "").slice(0, 5), c, String(x.sk || "").split("#").slice(1).join(" "), x.isDateConfirmed === false ? 0 : 1]);
      }
      if (L.length) by[k] = L.sort((a, b) => b[2] - a[2]);
    }
    return { ok: true, ts: Date.now(), by };
  });
}

/* ---------- resultados (Nasdaq) ---------- */
const money = (s: Any) => { if (s == null) return null; const t = String(s).trim(); if (!t || /N\/A/i.test(t)) return null; const neg = /^\(.*\)$/.test(t) || /^-/.test(t); const n = parseFloat(t.replace(/[^0-9.]/g, "")); return isFinite(n) ? (neg ? -n : n) : null; };
async function res(d: string) {
  const now = nyNow(), past = d < now.d;
  return cached("res|" + d, past ? 12 * 3600e3 : 15 * 60e3, async () => {
    const r = await fetch(`https://api.nasdaq.com/api/calendar/earnings?date=${d}`, { headers: { "User-Agent": UA, "Accept": "application/json, text/plain, */*", "Accept-Language": "en-US,en;q=0.9", "Origin": "https://www.nasdaq.com", "Referer": "https://www.nasdaq.com/" } });
    if (!r.ok) throw new Error("Nasdaq respondió " + r.status);
    const j: Any = await r.json(), rows: Any[] = (j && j.data && j.data.rows) || [], o: Record<string, Any[]> = {};
    for (const x of rows) {
      if (!x || !x.symbol) continue;
      const e = money(x.eps), f = money(x.epsForecast), s = x.surprise != null && !/N\/A/i.test(String(x.surprise)) ? parseFloat(x.surprise) : null, n = parseInt(x.noOfEsts) || null, ly = money(x.lastYearEPS);
      if (e == null && f == null && ly == null) continue;
      // [EPS real, EPS estimado, sorpresa %, cantidad de estimaciones, EPS de hace un año]
      o[String(x.symbol).replace(/\//g, ".")] = [e, f, s != null && isFinite(s) ? s : null, n, ly];
    }
    return o;
  });
}

/* ---------- reacción del precio (Yahoo) ---------- */
async function chart(tk: string, q: string) {
  for (const host of ["query1", "query2"]) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(tk)}?${q}`, { headers: { "User-Agent": UA, "Accept": "application/json" } });
      if (!r.ok) continue; const j = await r.json(); const R = j && j.chart && j.chart.result && j.chart.result[0]; if (R) return R;
    } catch (_) { /* siguiente */ }
  }
  return null;
}
async function px(s: string, d: string, w: string) {
  const now = nyNow();
  const doneKey = "px|" + s + "|" + d + "|" + w;
  const hit = mem.get(doneKey); if (hit && (hit.v.fin || Date.now() - hit.at < 5 * 60e3)) return hit.v;
  const tk = s.replace(/\./g, "-");
  const R = await chart(tk, "range=1mo&interval=1d&includePrePost=false");
  if (!R || !R.timestamp) return { s, err: 1 };
  const q = R.indicators.quote[0], bars: [string, number][] = [];
  R.timestamp.forEach((t: number, i: number) => { const c = q.close[i]; if (c != null) bars.push([nyDate(t), c]); });
  const closed = (day: string) => day < now.d || (day == now.d && now.hm >= "16:00");
  const prev = bars.filter((b) => b[0] < d).pop(), on = bars.find((b) => b[0] == d), next = bars.find((b) => b[0] > d);
  let b: number | null = null, a: number | null = null, fin = false, live = "";
  if (w == "a") { // después del cierre: antes = cierre del día; después = cierre de la rueda siguiente (o el precio del after/pre-market)
    if (on && closed(d)) b = on[1]; else if (d > now.d || !closed(d)) return { s, pend: 1 };
    if (next && closed(next[0])) { a = next[1]; fin = true; } else if (next) { a = next[1]; live = "rueda"; }
  } else { // antes de la apertura o durante la rueda: antes = cierre anterior; después = cierre del día
    if (prev) b = prev[1];
    if (d > now.d || (d == now.d && now.hm < "04:00")) return { s, pend: 1 };
    if (on && closed(d)) { a = on[1]; fin = true; } else if (on) { a = on[1]; live = "rueda"; }
  }
  if (a == null && b != null) { // todavía no hubo rueda: último precio del pre o after-market
    const I = await chart(tk, "range=1d&interval=1m&includePrePost=true");
    const c: number[] = (I && I.indicators && I.indicators.quote[0].close) || [];
    for (let i = c.length - 1; i >= 0; i--) if (c[i] != null) { a = c[i]; break; }
    if (a != null) live = now.hm >= "16:00" || now.hm < "04:00" ? "after" : "pre";
  }
  const v = { s, b, a, p: b && a ? Math.round((a / b - 1) * 10000) / 100 : null, fin, live };
  mem.set(doneKey, { at: Date.now(), v });
  return v;
}

/* ---------- pre y after-market (Yahoo) ---------- */
async function ext(s: string) {
  return cached("ext|" + s, 90e3, async () => {
    const R = await chart(s.replace(/\./g, "-"), "range=1d&interval=1m&includePrePost=true");
    if (!R || !R.timestamp || !R.meta) return { s, err: 1 };
    const M = R.meta, P = M.currentTradingPeriod || {}, rs = P.regular && P.regular.start, re = P.regular && P.regular.end;
    const c: number[] = R.indicators.quote[0].close || [], ts: number[] = R.timestamp;
    let i = c.length - 1; while (i >= 0 && c[i] == null) i--;
    if (i < 0 || !rs || !re) return { s };
    const t = ts[i], ses = t < rs ? "pre" : t >= re ? "post" : "";
    if (!ses) return { s, ses: "" };
    // pre: contra el cierre anterior; after: contra el cierre de hoy
    const ref = ses == "pre" ? (M.chartPreviousClose ?? M.previousClose ?? M.regularMarketPrice) : M.regularMarketPrice;
    if (!ref) return { s };
    return { s, ses, px: Math.round(c[i] * 1e4) / 1e4, ref, p: Math.round((c[i] / ref - 1) * 1e4) / 100, t };
  });
}

Deno.serve(async (req) => {
  if (req.method == "OPTIONS") return new Response("ok", { headers: CORS });
  const auth = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const { data: u } = await SB.auth.getUser(auth);
  if (!u || !u.user) return json({ error: "Iniciá sesión en la app." }, 401);
  let body: Any = {}; try { body = await req.json(); } catch (_) { /* vacío */ }
  const op = String(body.op || "cal");
  try {
    if (op == "res") {
      const ds = [...new Set(((body.dates || []) as string[]).map(String).filter((x) => ISO.test(x)))].slice(0, 12);
      if (!ds.length) return json({ error: "Faltan fechas." }, 400);
      const by: Record<string, Any> = {}, err: Record<string, string> = {};
      await Promise.all(ds.map(async (d) => { try { by[d] = await res(d); } catch (e) { err[d] = String((e as Error).message || e); } }));
      return json({ ok: true, by, err });
    }
    if (op == "fx") {
      const data = await cached("fx", 60e3, async () => {
        const r = await fetch("https://api.comparadolar.ar/usd", { headers: { "User-Agent": UA, "Accept": "application/json" } });
        if (!r.ok) throw new Error("comparadolar.ar respondió " + r.status);
        const a: Any[] = await r.json();
        return (Array.isArray(a) ? a : []).filter((x) => x && (x.slug == "cocos" || x.slug == "banco-nacion"))
          .map((x) => ({ slug: x.slug, bid: x.bid, ask: x.ask, pct_variation: x.pct_variation, lastSeenAt: x.lastSeenAt }));
      });
      return json({ ok: true, data });
    }
    if (op == "ext") {
      const tks = [...new Set(((body.tickers || []) as string[]).map((t) => String(t).toUpperCase()).filter((t) => /^[A-Z0-9.\-]{1,10}$/.test(t)))].slice(0, 40);
      if (!tks.length) return json({ error: "Faltan tickers." }, 400);
      return json({ ok: true, data: await Promise.all(tks.map((t) => ext(t).catch(() => ({ s: t, err: 1 })))) });
    }
    if (op == "px") {
      const d = String(body.d || ""); if (!ISO.test(d)) return json({ error: "Fecha inválida." }, 400);
      const its = ((body.items || []) as Any[]).filter((x) => x && /^[A-Z0-9.\-]{1,10}$/.test(String(x.s))).slice(0, 30);
      const out = await Promise.all(its.map((x) => px(String(x.s), d, x.w == "a" ? "a" : "b").catch(() => ({ s: x.s, err: 1 }))));
      return json({ ok: true, d, data: out });
    }
    const start = String(body.start || ""), end = String(body.end || "");
    if (!ISO.test(start) || !ISO.test(end) || end < start || (Date.parse(end) - Date.parse(start)) > 120 * 864e5) return json({ error: "Rango de fechas inválido." }, 400);
    return json(await cal(start, end));
  } catch (e) { return json({ error: String((e as Error).message || e) }, 502); }
});
