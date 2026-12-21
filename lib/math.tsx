// Semua solver murni, tanpa dependensi. Output: langkah-langkah + hasil.

export interface Step {
  title: string;
  detail: string;
}

export interface SolveResult {
  ok: boolean;
  error?: string;
  steps: Step[];
  result: string;
  plot?: { fn: (x: number) => number; label: string };
}

const fmt = (n: number): string => {
  if (!isFinite(n)) return "∞";
  if (Number.isInteger(n)) return String(n);
  const r = Math.round(n * 1e6) / 1e6;
  return String(r);
};

const signed = (n: number) => (n >= 0 ? `+ ${fmt(n)}` : `− ${fmt(Math.abs(n))}`);

// ---------- Persamaan kuadrat ----------
export function quadratic(a: number, b: number, c: number): SolveResult {
  const steps: Step[] = [];
  if (a === 0) {
    if (b === 0) return { ok: false, error: "a dan b tidak boleh 0", steps: [], result: "" };
    const x = -c / b;
    steps.push({ title: "Bukan kuadrat (a = 0)", detail: `Jadi ${fmt(b)}x ${signed(c)} = 0` });
    steps.push({ title: "Selesaikan", detail: `x = ${fmt(-c)} / ${fmt(b)} = ${fmt(x)}` });
    return { ok: true, steps, result: `x = ${fmt(x)}` };
  }
  const D = b * b - 4 * a * c;
  steps.push({ title: "Identifikasi koefisien", detail: `a = ${fmt(a)}, b = ${fmt(b)}, c = ${fmt(c)}` });
  steps.push({ title: "Hitung diskriminan", detail: `D = b² − 4ac = (${fmt(b)})² − 4·${fmt(a)}·${fmt(c)} = ${fmt(D)}` });
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;
  if (D > 0) {
    const x1 = (-b + Math.sqrt(D)) / (2 * a);
    const x2 = (-b - Math.sqrt(D)) / (2 * a);
    steps.push({ title: "D > 0 → dua akar real", detail: `x₁,₂ = (−b ± √D) / 2a = (${fmt(-b)} ± ${fmt(Math.sqrt(D))}) / ${fmt(2 * a)}` });
    steps.push({ title: "Akar-akarnya", detail: `x₁ = ${fmt(x1)},  x₂ = ${fmt(x2)}` });
    steps.push({ title: "Titik puncak", detail: `(${fmt(vx)}, ${fmt(vy)})` });
    return { ok: true, steps, result: `x₁ = ${fmt(x1)}, x₂ = ${fmt(x2)}`, plot: { fn: (x) => a * x * x + b * x + c, label: `y = ${fmt(a)}x² ${signed(b)}x ${signed(c)}` } };
  }
  if (D === 0) {
    steps.push({ title: "D = 0 → akar kembar", detail: `x = −b / 2a = ${fmt(vx)}` });
    steps.push({ title: "Titik puncak", detail: `(${fmt(vx)}, ${fmt(vy)})` });
    return { ok: true, steps, result: `x = ${fmt(vx)} (akar kembar)`, plot: { fn: (x) => a * x * x + b * x + c, label: `y = ${fmt(a)}x² ${signed(b)}x ${signed(c)}` } };
  }
  const re = vx;
  const im = Math.sqrt(-D) / (2 * a);
  steps.push({ title: "D < 0 → akar imajiner", detail: `x = ${fmt(re)} ± ${fmt(im)}i` });
  return { ok: true, steps, result: `x = ${fmt(re)} ± ${fmt(im)}i` };
}

// ---------- SPLDV ----------
export function spldv(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): SolveResult {
  const steps: Step[] = [];
  steps.push({ title: "Sistem persamaan", detail: `${fmt(a1)}x ${signed(b1)}y = ${fmt(c1)}  … (1)\n${fmt(a2)}x ${signed(b2)}y = ${fmt(c2)}  … (2)` });
  const D = a1 * b2 - a2 * b1;
  steps.push({ title: "Hitung determinan", detail: `D = a₁b₂ − a₂b₁ = (${fmt(a1)})(${fmt(b2)}) − (${fmt(a2)})(${fmt(b1)}) = ${fmt(D)}` });
  if (D === 0) {
    const Dx = c1 * b2 - c2 * b1;
    const Dy = a1 * c2 - a2 * c1;
    if (Dx === 0 && Dy === 0) {
      steps.push({ title: "D = 0 dan Dx = Dy = 0", detail: "Tak hingga banyak solusi (kedua garis berimpit)." });
      return { ok: true, steps, result: "Tak hingga banyak solusi" };
    }
    steps.push({ title: "D = 0 dan Dx/Dy ≠ 0", detail: "Tidak ada solusi (kedua garis sejajar)." });
    return { ok: true, steps, result: "Tidak ada solusi" };
  }
  const Dx = c1 * b2 - c2 * b1;
  const Dy = a1 * c2 - a2 * c1;
  const x = Dx / D;
  const y = Dy / D;
  steps.push({ title: "Hitung Dx dan Dy", detail: `Dx = c₁b₂ − c₂b₁ = ${fmt(Dx)}\nDy = a₁c₂ − a₂c₁ = ${fmt(Dy)}` });
  steps.push({ title: "Cramer", detail: `x = Dx / D = ${fmt(x)}\ny = Dy / D = ${fmt(y)}` });
  steps.push({ title: "Cek ke persamaan (1)", detail: `${fmt(a1)}(${fmt(x)}) ${signed(b1)}(${fmt(y)}) = ${fmt(a1 * x + b1 * y)} ✓` });
  return { ok: true, steps, result: `x = ${fmt(x)}, y = ${fmt(y)}`, plot: { fn: (t) => (b1 !== 0 ? (c1 - a1 * t) / b1 : NaN), label: "garis (1)" } };
}

// ---------- Barisan & deret ----------
export function barisan(kind: "arit" | "geo", a: number, r: number, n: number): SolveResult {
  const steps: Step[] = [];
  if (kind === "arit") {
    const Un = a + (n - 1) * r;
    const Sn = (n / 2) * (2 * a + (n - 1) * r);
    steps.push({ title: "Rumus suku ke-n", detail: `Un = a + (n−1)b = ${fmt(a)} + (${fmt(n)}−1)·${fmt(r)}` });
    steps.push({ title: "Suku ke-n", detail: `U${fmt(n)} = ${fmt(Un)}` });
    steps.push({ title: "Jumlah n suku pertama", detail: `Sn = n/2 (2a + (n−1)b) = ${fmt(n)}/2 · (${fmt(2 * a)} + ${fmt((n - 1) * r)}) = ${fmt(Sn)}` });
    return { ok: true, steps, result: `U${fmt(n)} = ${fmt(Un)},  S${fmt(n)} = ${fmt(Sn)}` };
  }
  const Un = a * Math.pow(r, n - 1);
  const Sn = r === 1 ? a * n : (a * (Math.pow(r, n) - 1)) / (r - 1);
  steps.push({ title: "Rumus suku ke-n", detail: `Un = a·r^(n−1) = ${fmt(a)}·${fmt(r)}^(${fmt(n)}−1)` });
  steps.push({ title: "Suku ke-n", detail: `U${fmt(n)} = ${fmt(Un)}` });
  steps.push({ title: "Jumlah n suku pertama", detail: `Sn = a(r^n − 1)/(r − 1) = ${fmt(Sn)}` });
  return { ok: true, steps, result: `U${fmt(n)} = ${fmt(Un)},  S${fmt(n)} = ${fmt(Sn)}` };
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
  steps.push({ title: "Data terurut", detail: sorted.join(", ") });
  steps.push({ title: "Rata-rata (mean)", detail: `x̄ = jumlah / n = ${fmt(sum)} / ${n} = ${fmt(mean)}` });
  steps.push({ title: "Median", detail: n % 2 ? `Data ke-${(n + 1) / 2} = ${fmt(median)}` : `Rata-rata data ke-${n / 2} dan ${n / 2 + 1} = (${fmt(sorted[n / 2 - 1])} + ${fmt(sorted[n / 2])}) / 2 = ${fmt(median)}` });
  steps.push({ title: "Modus", detail: maxF === 1 ? "Tidak ada modus (semua muncul sekali)" : `${modus.join(", ")} (muncul ${maxF}×)` });
  steps.push({ title: "Variansi & simpangan baku", detail: `σ² = ${fmt(variance)}\nσ = ${fmt(std)}` });
  steps.push({ title: "Range", detail: `${fmt(sorted[n - 1])} − ${fmt(sorted[0])} = ${fmt(sorted[n - 1] - sorted[0])}` });
  return { ok: true, steps, result: `x̄=${fmt(mean)}, median=${fmt(median)}, σ=${fmt(std)}` };
}

// ---------- Polinomial: parse, turunan, integral ----------
export interface Poly {
  coef: number[]; // coef[i] = koefisien x^i
}

export function parsePoly(s: string): Poly | null {
  const cleaned = s.replace(/\s+/g, "").toLowerCase();
  if (!cleaned) return null;
  const coef: number[] = [];
  // token: tanda + koefisien + x + pangkat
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

function polyToString(p: Poly): string {
  const parts: string[] = [];
  for (let i = p.coef.length - 1; i >= 0; i--) {
    const c = p.coef[i];
    if (c === 0) continue;
    const sign = c < 0 ? "− " : parts.length ? "+ " : (c < 0 ? "−" : "");
    const a = Math.abs(c);
    const aStr = a === 1 && i > 0 ? "" : fmt(a);
    const xPart = i === 0 ? "" : i === 1 ? "x" : `x^${i}`;
    parts.push(`${sign}${aStr}${xPart}`);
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
  steps.push({ title: "Fungsi", detail: `f(x) = ${polyToString(p)}` });
  const d: number[] = [];
  for (let i = 1; i < p.coef.length; i++) d[i - 1] = i * (p.coef[i] ?? 0);
  const dp: Poly = { coef: d.length ? d : [0] };
  const rules: string[] = [];
  for (let i = p.coef.length - 1; i >= 1; i--) {
    const c = p.coef[i] ?? 0;
    if (c === 0) continue;
    rules.push(`d/dx[${fmt(c)}x^${i}] = ${fmt(i * c)}x^${i - 1}`);
  }
  const konst = p.coef[0] ?? 0;
  if (konst !== 0) rules.push(`d/dx[${fmt(konst)}] = 0`);
  steps.push({ title: "Aturan pangkat: d/dx[axⁿ] = n·axⁿ⁻¹", detail: rules.join("\n") });
  steps.push({ title: "Hasil", detail: `f'(x) = ${polyToString(dp)}` });
  return { ok: true, steps, result: `f'(x) = ${polyToString(dp)}`, plot: { fn: (x) => evalPoly(dp, x), label: `f'(x) = ${polyToString(dp)}` } };
}

export function integral(input: string): SolveResult {
  const p = parsePoly(input);
  if (!p) return { ok: false, error: "Polinomial tidak valid. Contoh: 3x^2 - 2x + 1", steps: [], result: "" };
  const steps: Step[] = [];
  steps.push({ title: "Fungsi", detail: `f(x) = ${polyToString(p)}` });
  const out: number[] = [0]; // konstanta C ditulis simbolik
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
    rules.push(`∫${fmt(c)}x^${i} dx = ${fmt(c / (i + 1))}x^${i + 1}`);
  }
  steps.push({ title: "Aturan pangkat: ∫axⁿ dx = a·xⁿ⁺¹/(n+1)", detail: rules.join("\n") });
  steps.push({ title: "Hasil", detail: `∫f(x) dx = ${polyToString(ip)} + C` });
  return { ok: true, steps, result: `${polyToString(ip)} + C`, plot: { fn: (x) => evalPoly(ip, x), label: `F(x) = ${polyToString(ip)}` } };
}

// ---------- Tampilkan langkah jadi JSX-friendly ----------
export function StepsView({ steps }: { steps: Step[] }) {
  return (
    <ol className="space-y-2">
      {steps.map((s, i) => (
        <li key={i} className="rounded-xl border p-3" style={{ background: "var(--surface-2)" }}>
          <div className="text-[11px] font-extrabold uppercase tracking-wide" style={{ color: "var(--accent)" }}>
            {i + 1}. {s.title}
          </div>
          <div className="mt-1 whitespace-pre-wrap font-mono text-xs leading-relaxed">{s.detail}</div>
        </li>
      ))}
    </ol>
  );
}
