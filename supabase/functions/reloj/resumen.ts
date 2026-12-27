// Finanzas Gonzo · texto para el Apple Watch. Solo cuentas: sin red ni base de datos.
// Usa la misma lógica que la app: port() para la cartera, mesRes() para el mes.
type Any = any;
export type Mercado = { ok: boolean; mep: number | null; ccl: number | null; usd: Record<string, [number, number | null]>; ars: Record<string, [number, number | null]> };

const MESL = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const nf = (n: number, d = 0) => n.toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
const signo = (n: number) => (n < 0 ? "−" : "+");
const pesos = (n: number) => (n < 0 ? "−" : "") + "$ " + nf(Math.round(Math.abs(n)));

// ---------- cartera ----------
const DTK: Record<string, string> = { BPOB8: "BPB8D", GOOGL: "GOGLD", PETR: "PETRD" };
const noD = (t: string) => t == "COCORMA" || /^TM[A-Z]{2}\d$|^ALL[A-Z]{2}$/.test(t);
const dtk = (h: Any): string => {
  if (h.k == "est" || h.k == "fci" || noD(h.t)) return h.t;
  if (DTK[h.t]) return DTK[h.t];
  return h.k == "on" && /O$/.test(h.t) ? h.t.slice(0, -1) + "D" : h.t + "D";
};
export function cartera(I: Any, M: Mercado) {
  const mep = M.mep || I.mep || 0;
  let T = 0, D = 0;
  (I.pos || []).forEach((h: Any) => {
    let pu: number | null = null, ch: number | null = null;
    const u = h.k == "est" || h.k == "fci" ? null : M.usd[dtk(h)], a = M.ars[h.t];
    if (u) { pu = u[0]; ch = u[1]; }
    else if (a) { pu = a[0] / mep; ch = a[1]; }
    else if (h.pu != null) pu = h.pu;
    else if (h.p != null) { pu = h.p / mep; ch = h.p && h.pp ? (h.p / h.pp - 1) * 100 : null; }
    const v = pu == null ? 0 : h.q * pu / (h.per || 1);
    if (!isFinite(v)) return;
    T += v;
    if (ch != null && isFinite(ch) && ch > -100) D += v - v / (1 + ch / 100);
  });
  const fx: Record<string, number> = { ars: 1, mep, cable: M.ccl || I.cable || mep };
  (I.cash || []).forEach((c: Any) => { const v = c.u * (fx[c.fx] || 1) / mep; if (isFinite(v)) T += v; });
  return { T, D, pct: T - D ? D / (T - D) * 100 : 0 };
}

// ---------- mes ----------
const CAT_SEC: Record<string, string> = { in: "ext", cr: "cre", gv: "efe", sm: "sm352", ef: "efe", tc: "tc", iv: "aho", ot: "efe" };
const CAT_TIPO: Record<string, string> = { aho: "a", sue: "i", ren: "i", ext: "i", uso: "u" };
export function mes(S: Any, y: number, m: number) {
  const rows: Any[] = S.y && S.y[y]; if (!rows) return null;
  const tipo = (x: Any) => {
    const id = (i: string) => (S.cats || []).find((c: Any) => c.id == i);
    const c = (x.c && id(x.c)) || (x.n == "SAC" && id("sue")) || id(CAT_SEC[x.s]);
    return c ? c.t : CAT_TIPO[x.c || CAT_SEC[x.s]] || (x.s == "in" ? "i" : "g");
  };
  const by: Record<string, number> = { i: 0, g: 0, u: 0, a: 0 };
  rows.forEach((x) => { if (!(x.end != null && m >= x.end)) by[tipo(x)] += x.a[m] || 0; });
  const cap = by.i - by.g;
  let disp = (S.o && S.o[y]) || 0;
  for (let k = 0; k <= m; k++) rows.forEach((x) => { const a = x.a[k] || 0; disp += x.s == "in" ? a : -a; });
  const C = S.coc || {}, cx = C.on && C.row ? rows.find((x) => x.n == C.row) : null;
  const rx = C.on ? rows.find((x) => x.s == "in" && /rescate/i.test(x.n) && /cocos/i.test(x.n)) : null;
  const ca = (cx && cx.a[m]) || 0, ra = (rx && rx.a[m]) || 0;
  if (ca >= 1000 && cap > 0) return { t: cx.p[m] ? "fue a Cocos" : "va a Cocos", v: ca };
  if (ra >= 1000 && cap < 0) return { t: rx.p[m] ? "rescataste de Cocos" : "rescatás de Cocos", v: ra };
  return { t: "te queda", v: disp };
}

// ---------- texto: tres renglones cortos, para leer de un vistazo ----------
// `ahora` ya viene corrido a la hora de Argentina (se lee con getUTC*)
export function resumen(S: Any, M: Mercado, ahora: Date): string {
  const L: string[] = [], wd = ahora.getUTCDay(), hm = ahora.getUTCHours() * 60 + ahora.getUTCMinutes();
  if (S.inv) {
    if (!M.ok || !(M.mep || S.inv.mep)) L.push("Cartera: sin precios ahora");
    else {
      const P = cartera(S.inv, M), hoy = wd >= 1 && wd <= 5 && hm >= 630, up = P.D >= 0;
      L.push("Cartera US$ " + nf(Math.round(P.T)));
      L.push(`${up ? "▲" : "▼"} ${signo(P.D)}US$ ${nf(Math.round(Math.abs(P.D)))} (${signo(P.D)}${nf(Math.abs(P.pct), 2)}%) ${hoy ? "hoy" : "última rueda"}`);
    }
  }
  const m = ahora.getUTCMonth(), Q = mes(S, ahora.getUTCFullYear(), m);
  if (Q) L.push(`${MESL[m]}: ${Q.t} ${pesos(Q.v)}`);
  return L.join("\n") || "Todavía no hay datos cargados.";
}
