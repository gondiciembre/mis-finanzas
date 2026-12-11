// Finanzas Gonzo · precios históricos diarios en US$ de las acciones subyacentes (Supabase Edge Function "hist")
// Devuelve ~5 años de cierres diarios por ticker de EE.UU. para calcular medias de 50 y 200 días y la EMA de 100 semanas.
// Fuente: Yahoo Finance (gráfico diario). Solo responde a usuarios con sesión iniciada en la app.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ORIGIN = "https://gondiciembre.github.io";
const CORS = { "Access-Control-Allow-Origin": ORIGIN, "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
type Any = any;

const mem = new Map<string, { at: number; v: Any }>();
async function yahoo(tk: string) {
  const hit = mem.get(tk); if (hit && Date.now() - hit.at < 6 * 3600e3) return hit.v;
  let last = "";
  for (const host of ["query1", "query2"]) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(tk)}?range=5y&interval=1d&includePrePost=false`, { headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept": "application/json" } });
      if (!r.ok) { last = "HTTP " + r.status; continue; }
      const j = await r.json(); const R = j && j.chart && j.chart.result && j.chart.result[0];
      if (!R || !R.timestamp) { last = "sin datos"; continue; }
      const q = R.indicators.quote[0], adj = R.indicators.adjclose && R.indicators.adjclose[0] && R.indicators.adjclose[0].adjclose;
      const d: string[] = [], c: number[] = [];
      R.timestamp.forEach((t: number, i: number) => { const v = q.close[i]; if (v == null) return; d.push(new Date(t * 1000).toISOString().slice(0, 10)); c.push(Math.round(v * 1e4) / 1e4); });
      const v = { tk, cur: R.meta && R.meta.currency, px: R.meta && R.meta.regularMarketPrice, d, c, adj: !!adj };
      mem.set(tk, { at: Date.now(), v }); return v;
    } catch (e) { last = String((e as Error).message || e); }
  }
  return { tk, err: last || "no disponible" };
}

Deno.serve(async (req) => {
  if (req.method == "OPTIONS") return new Response("ok", { headers: CORS });
  const auth = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const { data: u } = await SB.auth.getUser(auth);
  if (!u || !u.user) return json({ error: "Iniciá sesión en la app." }, 401);
  let body: Any = {}; try { body = await req.json(); } catch (_) { /* vacío */ }
  const tks: string[] = [...new Set(((body.tickers || []) as string[]).map((t) => String(t).toUpperCase().replace(/[^A-Z0-9.\-^=]/g, "")).filter(Boolean))].slice(0, 40);
  if (!tks.length) return json({ error: "Faltan tickers." }, 400);
  const out = await Promise.all(tks.map(yahoo));
  return json({ ok: true, data: out });
});
