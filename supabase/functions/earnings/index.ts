// Finanzas Gonzo · calendario de resultados de EE.UU. (Supabase Edge Function "earnings")
// rendimientos.co/api/earnings no deja que otras webs lo lean desde el navegador (CORS) y trae ~800 KB:
// esta función lo trae del lado del servidor, saca duplicados y empresas de menos de US$ 50 M y lo devuelve compacto.
// Solo responde a usuarios con sesión iniciada en la app.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const ORIGIN = "https://gondiciembre.github.io";
const CORS = { "Access-Control-Allow-Origin": ORIGIN, "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
type Any = any;
const ISO = /^\d{4}-\d\d-\d\d$/;
const mem = new Map<string, { at: number; v: Any }>();

async function load(start: string, end: string) {
  const key = start + "|" + end, hit = mem.get(key);
  if (hit && Date.now() - hit.at < 3 * 3600e3) return hit.v;
  const r = await fetch(`https://rendimientos.co/api/earnings?start=${start}&end=${end}`, { headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept": "application/json", "Referer": "https://rendimientos.co/earnings" } });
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
  const v = { ok: true, ts: Date.now(), by };
  mem.set(key, { at: Date.now(), v });
  return v;
}

Deno.serve(async (req) => {
  if (req.method == "OPTIONS") return new Response("ok", { headers: CORS });
  const auth = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
  const { data: u } = await SB.auth.getUser(auth);
  if (!u || !u.user) return json({ error: "Iniciá sesión en la app." }, 401);
  let body: Any = {}; try { body = await req.json(); } catch (_) { /* vacío */ }
  const start = String(body.start || ""), end = String(body.end || "");
  if (!ISO.test(start) || !ISO.test(end) || end < start || (Date.parse(end) - Date.parse(start)) > 120 * 864e5) return json({ error: "Rango de fechas inválido." }, 400);
  try { return json(await load(start, end)); } catch (e) { return json({ error: String((e as Error).message || e) }, 502); }
});
