// Semua solver murni, tanpa dependensi. Output berupa LaTeX (dirender KaTeX di UI).

export interface Step {
  title: string;
  detail: string; // LaTeX
}

export interface SolveResult {
  ok: boolean;
  error?: string;
  steps: Step[];
  result: string; // LaTeX
  plot?: { fn: (x: number) => number; label: string };
}

const fmt = (n: number): string => {
  if (!isFinite(n)) return "\\infty";
  if (Number.isInteger(n)) return String(n);
  const r = Math.round(n * 1e6) / 1e6;
  return String(r);
};

// angka dalam kurung bila negatif, untuk substitusi
const par = (n: number) => (n < 0 ? `(${fmt(n)})` : fmt(n));

// ---------- Persamaan kuadrat ----------
export function quadratic(a: number, b: number, c: number): SolveResult {
  const steps: Step[] = [];
  if (a === 0) {
    if (b === 0) return { ok: false, error: "a dan b tidak boleh 0", steps: [], result: "" };
    const x = -c / b;
    steps.push({ title: "Bukan persamaan kuadrat", detail: `a = 0 \\Rightarrow ${fmt(b)}x ${c >= 0 ? "+" : "-"} ${fmt(Math.abs(c))} = 0` });
    steps.push({ title: "Selesaikan", detail: `x = \\frac{${fmt(-c)}}{${fmt(b)}} = ${fmt(x)}` });
    return { ok: true, steps, result: `x = ${fmt(x)}` };
  }
  const D = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  steps.push({
    title: "Identifikasi koefisien",
    detail: `a = ${fmt(a)},\\quad b = ${fmt(b)},\\quad c = ${fmt(c)}`,
  });
  steps.push({
    title: "Hitung diskriminan",
    detail: `D = b^{2} - 4ac = ${par(b)}^{2} - 4${par(a)}${par(c)} = ${fmt(D)}`,
  });
  if (D > 0) {
    const sq = Math.sqrt(D);
    const x1 = (-b + sq) / (2 * a);
    const x2 = (-b - sq) / (2 * a);
    steps.push({
      title: "Rumus abc (D > 0, dua akar real berbeda)",
      detail: `x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a} = \\frac{${fmt(-b)} \\pm \\sqrt{${fmt(D)}}}{${fmt(2 * a)}} = \\frac{${fmt(-b)} \\pm ${fmt(sq)}}{${fmt(2 * a)}}`,
    });
    steps.push({
      title: "Akar-akar persamaan",
      detail: `x_{1} = \\frac{${fmt(-b + sq)}}{${fmt(2 * a)}} = ${fmt(x1)},\\qquad x_{2} = \\frac{${fmt(-b - sq)}}{${fmt(2 * a)}} = ${fmt(x2)}`,
    });
    steps.push({
      title: "Titik puncak parabola",
      detail: `\\left(x_{p},\\, y_{p}\\right) = \\left(-\\frac{b}{2a},\\, -\\frac{D}{4a}\\right) = \\left(${fmt(vx)},\\, ${fmt(vy)}\\right)`,
    });
    return {
      ok: true,
      steps,
      result: `x_{1} = ${fmt(x1)},\\quad x_{2} = ${fmt(x2)}`,
      plot: { fn: (x) => a * x * x + b * x + c, label: `y = ${fmt(a)}x² ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b))}x ${c >= 0 ? "+" : "−"} ${fmt(Math.abs(c))}` },
    };
  }
  if (D === 0) {
    steps.push({
      title: "Rumus abc (D = 0, akar kembar)",
      detail: `x = -\\frac{b}{2a} = -\\frac{${fmt(b)}}{${fmt(2 * a)}} = ${fmt(vx)}`,
    });
    steps.push({
      title: "Titik puncak parabola",
      detail: `\\left(x_{p},\\, y_{p}\\right) = \\left(${fmt(vx)},\\, ${fmt(vy)}\\right)`,
    });
    return {
      ok: true,
      steps,
      result: `x = ${fmt(vx)} \\quad \\text{(akar kembar)}`,
      plot: { fn: (x) => a * x * x + b * x + c, label: `y = ${fmt(a)}x² ${b >= 0 ? "+" : "−"} ${fmt(Math.abs(b))}x ${c >= 0 ? "+" : "−"} ${fmt(Math.abs(c))}` },
    };
  }
  const re = vx;
  const im = Math.sqrt(-D) / (2 * a);
  steps.push({
    title: "Rumus abc (D < 0, akar imajiner)",
    detail: `x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a} = \\frac{${fmt(-b)} \\pm \\sqrt{${fmt(D)}}}{${fmt(2 * a)}} = ${fmt(re)} \\pm ${fmt(Math.abs(im))}i`,
  });
  return { ok: true, steps, result: `x = ${fmt(re)} \\pm ${fmt(Math.abs(im))}i` };
}

// ---------- SPLDV ----------
export function spldv(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): SolveResult {
  const steps: Step[] = [];
  const eq = (a: number, b: number, c: number, tag: string) =>
    `${a < 0 && a !== -1 ? "-" : ""}${a === 1 ? "" : a === -1 ? "" : fmt(a)}x ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : fmt(Math.abs(b))}y = ${fmt(c)} \\quad ${tag}`;
  steps.push({
    title: "Sistem persamaan",
    detail: `\\begin{cases} ${eq(a1, b1, c1, "\\cdots (1)")} \\\\ ${eq(a2, b2, c2, "\\cdots (2)")} \\end{cases}`,
  });
  const D = a1 * b2 - a2 * b1;
  steps.push({
    title: "Determinan utama",
    detail: `D = a_{1}b_{2} - a_{2}b_{1} = ${par(a1)}${par(b2)} - ${par(a2)}${par(b1)} = ${fmt(D)}`,
  });
  if (D === 0) {
    const Dx = c1 * b2 - c2 * b1;
    const Dy = a1 * c2 - a2 * c1;
    if (Dx === 0 && Dy === 0) {
      steps.push({ title: "D = 0 dan Dx = Dy = 0", detail: "\\text{Kedua garis berimpit} \\Rightarrow \\text{tak hingga banyak solusi}" });
      return { ok: true, steps, result: "\\text{Tak hingga banyak solusi}" };
    }
    steps.push({ title: "D = 0 dan Dx/Dy ≠ 0", detail: "\\text{Kedua garis sejajar} \\Rightarrow \\text{tidak ada solusi}" });
    return { ok: true, steps, result: "\\text{Tidak ada solusi}" };
  }
  const Dx = c1 * b2 - c2 * b1;
  const Dy = a1 * c2 - a2 * c1;
  const x = Dx / D;
  const y = Dy / D;
  steps.push({
    title: "Determinan Dx dan Dy",
    detail: `D_{x} = c_{1}b_{2} - c_{2}b_{1} = ${par(c1)}${par(b2)} - ${par(c2)}${par(b1)} = ${fmt(Dx)}\\\\ D_{y} = a_{1}c_{2} - a_{2}c_{1} = ${par(a1)}${par(c2)} - ${par(a2)}${par(c1)} = ${fmt(Dy)}`,
  });
  steps.push({
    title: "Aturan Cramer",
    detail: `x = \\frac{D_{x}}{D} = \\frac{${fmt(Dx)}}{${fmt(D)}} = ${fmt(x)},\\qquad y = \\frac{D_{y}}{D} = \\frac{${fmt(Dy)}}{${fmt(D)}} = ${fmt(y)}`,
  });
  steps.push({
    title: "Cek ke persamaan (1)",
    detail: `${par(a1)}${par(x)} ${b1 >= 0 ? "+" : "-"} ${fmt(Math.abs(b1))}${par(y)} = ${fmt(a1 * x + b1 * y)} = ${fmt(c1)} \\;\\checkmark`,
  });
  return {
    ok: true,
    steps,
    result: `x = ${fmt(x)},\\quad y = ${fmt(y)}`,
    plot: { fn: (t) => (b1 !== 0 ? (c1 - a1 * t) / b1 : NaN), label: "garis (1)" },
  };
}

// ---------- Barisan & deret ----------
export function barisan(kind: "arit" | "geo", a: number, r: number, n: number): SolveResult {
  const steps: Step[] = [];
  if (kind === "arit") {
    const Un = a + (n - 1) * r;
    const Sn = (n / 2) * (2 * a + (n - 1) * r);
    steps.push({
      title: "Rumus suku ke-n",
      detail: `U_{n} = a + (n-1)b = ${fmt(a)} + (${fmt(n)}-1)${par(r)} = ${fmt(Un)}`,
    });
    steps.push({
      title: "Jumlah n suku pertama",
      detail: `S_{n} = \\frac{n}{2}\\left(2a + (n-1)b\\right) = \\frac{${fmt(n)}}{2}\\left(2${par(a)} + (${fmt(n)}-1)${par(r)}\\right) = ${fmt(Sn)}`,
    });
    return { ok: true, steps, result: `U_{${fmt(n)}} = ${fmt(Un)},\\quad S_{${fmt(n)}} = ${fmt(Sn)}` };
  }
  const Un = a * Math.pow(r, n - 1);
  const Sn = r === 1 ? a * n : (a * (Math.pow(r, n) - 1)) / (r - 1);
  steps.push({
    title: "Rumus suku ke-n",
    detail: `U_{n} = a\\,r^{\\,n-1} = ${fmt(a)}\\cdot ${par(r)}^{\\,${fmt(n)}-1} = ${fmt(Un)}`,
  });
  steps.push({
    title: "Jumlah n suku pertama",
    detail: r === 1
      ? `S_{n} = n \\cdot a = ${fmt(n)} \\cdot ${fmt(a)} = ${fmt(Sn)}`
      : `S_{n} = \\frac{a\\left(r^{\\,n} - 1\\right)}{r - 1} = \\frac{${par(a)}\\left(${par(r)}^{\\,${fmt(n)}} - 1\\right)}{${par(r)} - 1} = ${fmt(Sn)}`,
  });
  return { ok: true, steps, result: `U_{${fmt(n)}} = ${fmt(Un)},\\quad S_{${fmt(n)}} = ${fmt(Sn)}` };
}

// ---------- Statistik ----------
export function statistik(nums: number[]): SolveResult {
  const steps: Step[] = [];
  if (nums.length < 2) return { ok: false, error: "Minimal 2 data", steps: [], result: "" };
  const n = nums.length;
  const sorted = [...nums].sort((x, y) => x - y);
  const sum = nums.reduce((s, v) => s + v, 0);
  const mean = sum / n;
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const freq = new Map<number, number>();
  for (const v of nums) freq.set(v, (freq.get(v) ?? 0) + 1);
  let modus: number[] = [];
  let maxF = 1;
  for (const [v, f] of freq) {
    if (f > maxF) { maxF = f; modus = [v]; }
    else if (f === maxF && f > 1) modus.push(v);
  }
  const variance = nums.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance);
  steps.push({ title: "Data terurut", detail: sorted.join(",\\;" ) });
  steps.push({
    title: "Rata-rata (mean)",
    detail: `\\bar{x} = \\frac{\\sum x_{i}}{n} = \\frac{${fmt(sum)}}{${n}} = ${fmt(mean)}`,
  });
  steps.push({
    title: "Median",
    detail: n % 2
      ? `x_{\\text{median}} = x_{${(n + 1) / 2}} = ${fmt(median)}`
      : `x_{\\text{median}} = \\frac{x_{${n / 2}} + x_{${n / 2 + 1}}}{2} = \\frac{${fmt(sorted[n / 2 - 1])} + ${fmt(sorted[n / 2])}}{2} = ${fmt(median)}`,
  });
  steps.push({
    title: "Modus",
    detail: maxF === 1 ? "\\text{Tidak ada modus (semua data muncul satu kali)}" : `${modus.join(",\\;")} \\quad \\text{(muncul } ${maxF} \\text{ kali)}`,
  });
  steps.push({
    title: "Variansi & simpangan baku",
    detail: `\\sigma^{2} = \\frac{\\sum (x_{i} - \\bar{x})^{2}}{n} = ${fmt(variance)},\\qquad \\sigma = \\sqrt{\\sigma^{2}} = ${fmt(std)}`,
  });
  steps.push({
    title: "Jangkauan (range)",
    detail: `R = x_{\\max} - x_{\\min} = ${fmt(sorted[n - 1])} - ${fmt(sorted[0])} = ${fmt(sorted[n - 1] - sorted[0])}`,
  });
  return {
    ok: true,
    steps,
    result: `\\bar{x} = ${fmt(mean)},\\quad \\text{Me} = ${fmt(median)},\\quad \\sigma = ${fmt(std)}`,
  };
}

// ---------- Polinomial: parse, turunan, integral ----------
export interface Poly {
  coef: number[]; // coef[i] = koefisien x^i
}

export function parsePoly(s: string): Poly | null {
  const cleaned = s.replace(/\s+/g, "").toLowerCase();
  if (!cleaned) return null;
  const coef: number[] = [];
  const re = /([+-]?)(\d*\.?\d*)(x(?:\^(\d+))?|)/g;
  let m: RegExpExecArray | null;
  let any = false;
  while ((m = re.exec(cleaned)) !== null) {
    if (m[0] === "") { if (re.lastIndex >= cleaned.length) break; continue; }
    const sign = m[1] === "-" ? -1 : 1;
    const numStr = m[2];
    const hasX = m[3]?.startsWith("x");
    const expStr = m[4];
    let c: number, e: number;
    if (hasX) {
      c = numStr === "" || numStr === "." ? 1 : parseFloat(numStr);
      e = expStr ? parseInt(expStr) : 1;
    } else {
      if (numStr === "" || numStr === ".") continue;
      c = parseFloat(numStr);
      e = 0;
    }
    if (isNaN(c)) return null;
    coef[e] = (coef[e] ?? 0) + sign * c;
    any = true;
  }
  if (!any) return null;
  for (let i = 0; i < coef.length; i++) if (coef[i] === undefined) coef[i] = 0;
  return { coef };
}

// LaTeX untuk polinomial: 2x^{3} - 4x + 5
function polyToLatex(p: Poly): string {
  const parts: string[] = [];
  for (let i = p.coef.length - 1; i >= 0; i--) {
    const c = p.coef[i];
    if (c === 0) continue;
    const neg = c < 0;
    const a = Math.abs(c);
    const aStr = a === 1 && i > 0 ? "" : fmt(a);
    const xPart = i === 0 ? "" : i === 1 ? "x" : `x^{${i}}`;
    if (parts.length === 0) parts.push(`${neg ? "-" : ""}${aStr}${xPart}`);
    else parts.push(`${neg ? "-" : "+"} ${aStr}${xPart}`);
  }
  return parts.length ? parts.join(" ") : "0";
}

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a || 1;
}

// versi pecahan (untuk integral): koefisien rasional
function polyToLatexFrac(p: Poly): string {
  const parts: string[] = [];
  for (let i = p.coef.length - 1; i >= 0; i--) {
    const c = p.coef[i];
    if (c === 0) continue;
    const neg = c < 0;
    const a = Math.abs(c);
    const xPart = i === 0 ? "" : i === 1 ? "x" : `x^{${i}}`;
    let term: string;
    if (Number.isInteger(a)) term = a === 1 && i > 0 ? xPart : `${a}${xPart}`;
    else {
      const den = 1000;
      const num = Math.round(a * den);
      const g = gcd(num, den);
      const n2 = num / g, d2 = den / g;
      term = `\\frac{${n2}}{${d2}}${xPart}`;
    }
    if (parts.length === 0) parts.push(`${neg ? "-" : ""}${term}`);
    else parts.push(`${neg ? "-" : "+"} ${term}`);
  }
  return parts.length ? parts.join(" ") : "0";
}

function polyToPlain(p: Poly): string {
  const sup = ["", "", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
  const parts: string[] = [];
  for (let i = p.coef.length - 1; i >= 0; i--) {
    const c = p.coef[i];
    if (c === 0) continue;
    const neg = c < 0;
    const a = Math.abs(c);
    const aStr = a === 1 && i > 0 ? "" : fmt(a);
    const xPart = i === 0 ? "" : i === 1 ? "x" : `x${sup[i] ?? "^" + i}`;
    if (parts.length === 0) parts.push(`${neg ? "−" : ""}${aStr}${xPart}`);
    else parts.push(`${neg ? "−" : "+"} ${aStr}${xPart}`);
  }
  return parts.length ? parts.join(" ") : "0";
}

function evalPoly(p: Poly, x: number): number {
  let s = 0;
  for (let i = p.coef.length - 1; i >= 0; i--) s = s * x + (p.coef[i] ?? 0);
  return s;
}

export function turunan(input: string): SolveResult {
  const p = parsePoly(input);
  if (!p) return { ok: false, error: "Polinomial tidak valid. Contoh: 2x^3 - 4x + 5", steps: [], result: "" };
  const steps: Step[] = [];
  steps.push({ title: "Fungsi", detail: `f(x) = ${polyToLatex(p)}` });
  const d: number[] = [];
  for (let i = 1; i < p.coef.length; i++) d[i - 1] = i * (p.coef[i] ?? 0);
  const dp: Poly = { coef: d.length ? d : [0] };
  const rules: string[] = [];
  for (let i = p.coef.length - 1; i >= 1; i--) {
    const c = p.coef[i] ?? 0;
    if (c === 0) continue;
    rules.push(`\\frac{d}{dx}\\left[${polyToLatex({ coef: Array(i).fill(0).concat(c) })}\\right] = ${polyToLatex({ coef: Array(i - 1).fill(0).concat(i * c) })}`);
  }
  const konst = p.coef[0] ?? 0;
  if (konst !== 0) rules.push(`\\frac{d}{dx}\\left[${fmt(konst)}\\right] = 0`);
  steps.push({ title: "Aturan pangkat: d/dx[axⁿ] = n·axⁿ⁻¹", detail: rules.join("\\\\") });
  steps.push({ title: "Hasil turunan", detail: `f'(x) = ${polyToLatex(dp)}` });
  return { ok: true, steps, result: `f'(x) = ${polyToLatex(dp)}`, plot: { fn: (x) => evalPoly(dp, x), label: `f'(x) = ${polyToPlain(dp)}` } };
}

export function integral(input: string): SolveResult {
  const p = parsePoly(input);
  if (!p) return { ok: false, error: "Polinomial tidak valid. Contoh: 3x^2 - 2x + 1", steps: [], result: "" };
  const steps: Step[] = [];
  steps.push({ title: "Fungsi", detail: `f(x) = ${polyToLatex(p)}` });
  const out: number[] = [0];
  for (let i = 0; i < p.coef.length; i++) {
    const c = p.coef[i] ?? 0;
    if (c === 0) continue;
    out[i + 1] = c / (i + 1);
  }
  for (let i = 0; i < out.length; i++) if (out[i] === undefined) out[i] = 0;
  const ip: Poly = { coef: out };
  const rules: string[] = [];
  for (let i = p.coef.length - 1; i >= 0; i--) {
    const c = p.coef[i] ?? 0;
    if (c === 0) continue;
    const f = c / (i + 1);
    const fStr = Number.isInteger(f) ? fmt(f) : `\\frac{${fmt(c)}}{${i + 1}}`;
    const xPart = i + 1 === 1 ? "x" : `x^{${i + 1}}`;
    rules.push(`\\int ${polyToLatex({ coef: Array(i).fill(0).concat(c) })}\\,dx = ${fStr}${xPart}`);
  }
  steps.push({ title: "Aturan pangkat: ∫axⁿ dx = a·xⁿ⁺¹/(n+1)", detail: rules.join("\\\\") });
  steps.push({ title: "Hasil integral", detail: `\\int f(x)\\,dx = ${polyToLatexFrac(ip)} + C` });
  return { ok: true, steps, result: `\\int f(x)\\,dx = ${polyToLatexFrac(ip)} + C`, plot: { fn: (x) => evalPoly(ip, x), label: `F(x) = ${polyToPlain(ip)} + C` } };
}
