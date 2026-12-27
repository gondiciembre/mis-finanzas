// Finanzas Gonzo · resumen para el Apple Watch (Supabase Edge Function "reloj")
// La llama un Atajo de Apple con una clave personal que se genera en la app (Cuenta → Apple Watch).
// Solo lee: con la clave se obtienen tres renglones de texto y nada más. En la base queda el hash, nunca la clave.
// Se publica sin verificación JWT porque el Atajo no tiene sesión: la clave es la autenticación.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { type Mercado, resumen } from "./resumen.ts";

type Any = any;
const SB = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const texto = (s: string, st = 200) => new Response(s, { status: st, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
const J = async (u: string): Promise<Any> => {
  try { const r = await fetch(u, { headers: { "User-Agent": "mis-finanzas-reloj", "Accept": "application/json" }, signal: AbortSignal.timeout(8000) }); return r.ok ? await r.json() : null; } catch (_) { return null; }
};

const API = "https://rendimientos.co/api/";
async function mercado(): Promise<Mercado> {
  const [ced, ons, sob, cot, fx] = await Promise.all([J(API + "cedears"), J(API + "ons"), J(API + "soberanos"), J(API + "cotizaciones"), J("https://api.comparadolar.ar/usd")]);
  const usd: Mercado["usd"] = {}, ars: Mercado["ars"] = {}, base: Record<string, 1> = {}, C: Any[] = (ced && ced.data) || [];
  C.forEach((x) => base[x.symbol] = 1);
  const isD = (s: string) => /D$/.test(s) && (base[s.slice(0, -1)] || base[s.slice(0, -1) + "C"]);
  C.forEach((x) => { if (!x.c) return; if (isD(x.symbol)) usd[x.symbol] = [x.c, x.pct_change]; else if (!(/C$/.test(x.symbol) && base[x.symbol.slice(0, -1)])) ars[x.symbol] = [x.c, x.pct_change]; });
  ((ons && ons.data) || []).forEach((x: Any) => { if (x.c && /D$/.test(x.symbol)) usd[x.symbol] = [x.c, x.pct_change]; });
  ((sob && sob.data) || []).forEach((x: Any) => { if (x.price_usd) usd[x.symbol + "D"] = [x.price_usd, x.pct_change]; });
  const cocos = Array.isArray(fx) ? fx.find((x: Any) => x && x.slug == "cocos") : null;
  // sin alguna de las tres listas el total saldría mal: mejor no mostrarlo
  return { ok: !!(C.length && ons && sob), usd, ars, mep: (cocos && +cocos.ask) || (cot && cot.mep && cot.mep.price) || null, ccl: (cot && cot.ccl && cot.ccl.price) || null };
}

Deno.serve(async (req) => {
  if (req.method != "POST") return texto("Usá el atajo del reloj.", 405);
  let body: Any = {}; try { body = await req.json(); } catch (_) { /* vacío */ }
  const k = String((body && body.k) || "").trim();
  if (k.length < 40 || k.length > 100) return texto("Falta la clave del atajo.", 401);
  try {
    const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k)))).map((b) => b.toString(16).padStart(2, "0")).join("");
    const { data: kr, error: e1 } = await SB.from("docs").select("user_id").eq("id", "wkey").eq("data->>h", h).maybeSingle();
    if (e1) throw e1;
    if (!kr) return texto("Clave inválida: generá una nueva en la app.", 401);
    const [{ data: led, error: e2 }, M] = await Promise.all([SB.from("docs").select("data").eq("user_id", kr.user_id).eq("id", "ledger").maybeSingle(), mercado()]);
    if (e2) throw e2;
    if (!led) return texto("Todavía no hay datos cargados.");
    return texto(resumen(led.data, M, new Date(Date.now() - 3 * 3600e3)));
  } catch (e) { console.error("reloj", e); return texto("No pude leer tus datos. Probá de nuevo.", 500); }
});
