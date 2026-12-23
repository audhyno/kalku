"use client";

import { useMemo, useState } from "react";
import { Calculator, FunctionSquare, Hash, Sigma, TrendingUp } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Tex } from "@/components/tex";
import { barisan, integral, quadratic, spldv, statistik, turunan, type SolveResult, type Step } from "@/lib/math";

type Topik = "kuadrat" | "spldv" | "barisan" | "statistik" | "kalkulus";

const TOPIK: { id: Topik; nama: string; desc: string; icon: React.ReactNode }[] = [
  { id: "kuadrat", nama: "Persamaan Kuadrat", desc: "Akar, diskriminan, titik puncak", icon: <FunctionSquare size={16} /> },
  { id: "spldv", nama: "SPLDV", desc: "Dua persamaan linear dua variabel", icon: <Calculator size={16} /> },
  { id: "barisan", nama: "Barisan & Deret", desc: "Aritmetika & geometri", icon: <TrendingUp size={16} /> },
  { id: "statistik", nama: "Statistik", desc: "Mean, median, modus, simpangan baku", icon: <Sigma size={16} /> },
  { id: "kalkulus", nama: "Turunan & Integral", desc: "Polinomial + grafik fungsi", icon: <Hash size={16} /> },
];

function Plot({ fn, label }: { fn: (x: number) => number; label: string }) {
  const W = 320, H = 180, PAD = 12;
  const path = useMemo(() => {
    const xs: number[] = [];
    const xMin = -6, xMax = 6;
    for (let i = 0; i <= 120; i++) xs.push(xMin + ((xMax - xMin) * i) / 120);
    const ys = xs.map(fn).filter((y) => isFinite(y));
    if (!ys.length) return "";
    let yMin = Math.min(...ys), yMax = Math.max(...ys);
    if (yMin === yMax) { yMin -= 1; yMax += 1; }
    const range = yMax - yMin;
    const X = (x: number) => PAD + ((x - xMin) / (xMax - xMin)) * (W - 2 * PAD);
    const Y = (y: number) => H - PAD - ((y - yMin) / range) * (H - 2 * PAD);
    let d = "";
    xs.forEach((x, i) => {
      const y = fn(x);
      if (!isFinite(y)) return;
      d += `${i === 0 ? "M" : "L"}${X(x).toFixed(1)},${Y(y).toFixed(1)} `;
    });
    return d;
  }, [fn]);
  return (
    <div className="rounded-xl border p-3" style={{ background: "var(--surface-2)" }}>
      <div className="mb-1 text-[10px] font-semibold" style={{ color: "var(--muted)" }}>{label}</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Grafik ${label}`}>
        <line x1={PAD} y1={H / 2} x2={W - PAD} y2={H / 2} stroke="currentColor" strokeOpacity={0.18} />
        <line x1={W / 2} y1={PAD} x2={W / 2} y2={H - PAD} stroke="currentColor" strokeOpacity={0.18} />
        {path && <path d={path} fill="none" stroke="#a78bfa" strokeWidth={2.4} strokeLinecap="round" />}
      </svg>
    </div>
  );
}

export default function Home() {
  const [topik, setTopik] = useState<Topik>("kuadrat");
  const [hasil, setHasil] = useState<SolveResult | null>(null);

  // inputs
  const [q, setQ] = useState({ a: "1", b: "-5", c: "6" });
  const [s, setS] = useState({ a1: "2", b1: "1", c1: "7", a2: "1", b2: "-1", c2: "2" });
  const [b, setB] = useState<{ kind: "arit" | "geo"; a: string; r: string; n: string }>({ kind: "arit", a: "3", r: "4", n: "10" });
  const [st, setSt] = useState("70, 65, 80, 90, 75, 85, 60");
  const [k, setK] = useState<{ mode: "turunan" | "integral"; expr: string }>({ mode: "turunan", expr: "2x^3 - 4x + 5" });

  const hitung = () => {
    let res: SolveResult;
    if (topik === "kuadrat") {
      const a = parseFloat(q.a), b = parseFloat(q.b), c = parseFloat(q.c);
      if ([a, b, c].some((v) => isNaN(v))) return setHasil({ ok: false, error: "Isi a, b, c dengan angka", steps: [], result: "" });
      res = quadratic(a, b, c);
    } else if (topik === "spldv") {
      const v = [s.a1, s.b1, s.c1, s.a2, s.b2, s.c2].map(parseFloat);
      if (v.some((x) => isNaN(x))) return setHasil({ ok: false, error: "Isi semua koefisien dengan angka", steps: [], result: "" });
      res = spldv(v[0], v[1], v[2], v[3], v[4], v[5]);
    } else if (topik === "barisan") {
      const a = parseFloat(b.a), r = parseFloat(b.r), n = parseInt(b.n);
      if ([a, r, n].some((v) => isNaN(v)) || n < 1) return setHasil({ ok: false, error: "Isi a, beda/rasio, dan n (≥1)", steps: [], result: "" });
      res = barisan(b.kind, a, r, n);
    } else if (topik === "statistik") {
      const nums = st.split(/[\s,;]+/).map(Number).filter((x) => !isNaN(x) && isFinite(x));
      res = statistik(nums);
    } else {
      res = k.mode === "turunan" ? turunan(k.expr) : integral(k.expr);
    }
    setHasil(res);
  };

  const reset = () => setHasil(null);

  const Num = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input tabular-nums" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} placeholder="0" />
    </label>
  );

  return (
    <div className="min-h-dvh">
      <header className="no-print sticky top-0 z-40 border-b backdrop-blur-xl" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 78%, transparent)" }}>
        <div className="mx-auto flex max-w-[1000px] items-center gap-2 px-3 py-2.5 sm:px-6">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white" style={{ background: "linear-gradient(135deg,#a78bfa,#7c3aed)" }} aria-hidden="true">
            <Calculator size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight">Kalku</div>
            <div className="truncate text-[10px]" style={{ color: "var(--muted)" }}>
              kalkulator matematika · langkah penyelesaian lengkap
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1000px] px-3 pb-10 pt-4 sm:px-6">
        {/* Topik */}
        <section className="mb-4">
          <h2 className="mb-2 text-sm font-extrabold">Pilih topik</h2>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
            {TOPIK.map((t) => {
              const on = topik === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { setTopik(t.id); setHasil(null); }}
                  aria-pressed={on}
                  className="min-w-[140px] shrink-0 rounded-xl border p-3 text-left transition sm:min-w-0"
                  style={on ? { borderColor: "var(--accent)", background: "color-mix(in srgb, var(--accent) 14%, transparent)" } : { background: "var(--surface-2)" }}
                >
                  <span className="inline-flex" style={{ color: on ? "var(--accent)" : "var(--muted)" }}>{t.icon}</span>
                  <div className="mt-1 text-xs font-bold leading-tight">{t.nama}</div>
                  <div className="mt-0.5 text-[10px] leading-snug" style={{ color: "var(--muted)" }}>{t.desc}</div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Input */}
          <section className="card no-print p-4">
            <h2 className="mb-3 text-sm font-extrabold">Input</h2>

            {topik === "kuadrat" && (
              <div className="grid grid-cols-3 gap-2">
                <Num label="a" value={q.a} onChange={(v) => setQ((p) => ({ ...p, a: v }))} />
                <Num label="b" value={q.b} onChange={(v) => setQ((p) => ({ ...p, b: v }))} />
                <Num label="c" value={q.c} onChange={(v) => setQ((p) => ({ ...p, c: v }))} />
                <p className="col-span-3 text-[11px]" style={{ color: "var(--muted)" }}>Bentuk: a x² + b x + c = 0</p>
              </div>
            )}

            {topik === "spldv" && (
              <div className="space-y-3">
                <div>
                  <div className="label">Persamaan 1: a₁x + b₁y = c₁</div>
                  <div className="grid grid-cols-3 gap-2">
                    <Num label="a₁" value={s.a1} onChange={(v) => setS((p) => ({ ...p, a1: v }))} />
                    <Num label="b₁" value={s.b1} onChange={(v) => setS((p) => ({ ...p, b1: v }))} />
                    <Num label="c₁" value={s.c1} onChange={(v) => setS((p) => ({ ...p, c1: v }))} />
                  </div>
                </div>
                <div>
                  <div className="label">Persamaan 2: a₂x + b₂y = c₂</div>
                  <div className="grid grid-cols-3 gap-2">
                    <Num label="a₂" value={s.a2} onChange={(v) => setS((p) => ({ ...p, a2: v }))} />
                    <Num label="b₂" value={s.b2} onChange={(v) => setS((p) => ({ ...p, b2: v }))} />
                    <Num label="c₂" value={s.c2} onChange={(v) => setS((p) => ({ ...p, c2: v }))} />
                  </div>
                </div>
              </div>
            )}

            {topik === "barisan" && (
              <div className="space-y-3">
                <div className="flex gap-1 rounded-xl border p-1" style={{ background: "var(--surface-2)" }}>
                  {(["arit", "geo"] as const).map((kind) => (
                    <button key={kind} type="button" onClick={() => setB((p) => ({ ...p, kind }))} aria-pressed={b.kind === kind}
                      className="tap flex-1 rounded-lg px-3 py-2 text-xs font-bold"
                      style={b.kind === kind ? { background: "var(--accent)", color: "#fff" } : { color: "var(--muted)" }}>
                      {kind === "arit" ? "Aritmetika" : "Geometri"}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Num label="Suku awal a" value={b.a} onChange={(v) => setB((p) => ({ ...p, a: v }))} />
                  <Num label={b.kind === "arit" ? "Beda b" : "Rasio r"} value={b.r} onChange={(v) => setB((p) => ({ ...p, r: v }))} />
                  <Num label="n" value={b.n} onChange={(v) => setB((p) => ({ ...p, n: v }))} />
                </div>
              </div>
            )}

            {topik === "statistik" && (
              <label className="block">
                <span className="label">Data (pisahkan dengan koma atau spasi)</span>
                <textarea className="textarea" value={st} onChange={(e) => setSt(e.target.value)} placeholder="70, 65, 80, 90" rows={3} />
              </label>
            )}

            {topik === "kalkulus" && (
              <div className="space-y-3">
                <div className="flex gap-1 rounded-xl border p-1" style={{ background: "var(--surface-2)" }}>
                  {(["turunan", "integral"] as const).map((mode) => (
                    <button key={mode} type="button" onClick={() => setK((p) => ({ ...p, mode }))} aria-pressed={k.mode === mode}
                      className="tap flex-1 rounded-lg px-3 py-2 text-xs font-bold capitalize"
                      style={k.mode === mode ? { background: "var(--accent)", color: "#fff" } : { color: "var(--muted)" }}>
                      {mode}
                    </button>
                  ))}
                </div>
                <label className="block">
                  <span className="label">Fungsi polinomial (contoh: 2x³ − 4x + 5)</span>
                  <input className="input font-mono" value={k.expr} onChange={(e) => setK((p) => ({ ...p, expr: e.target.value }))} placeholder="2x^3 - 4x + 5" />
                </label>
                <p className="text-[11px]" style={{ color: "var(--muted)" }}>Pakai <b>x^n</b> untuk pangkat. Contoh: 3x² − 2x + 1</p>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={hitung}>
                Hitung
              </button>
              <button type="button" className="btn" onClick={reset}>
                Bersihkan
              </button>
            </div>
          </section>

          {/* Hasil */}
          <section className="min-w-0">
            {!hasil ? (
              <div className="card grid min-h-[220px] place-items-center p-6 text-center">
                <div>
                  <Calculator size={28} className="mx-auto mb-2 opacity-40" />
                  <p className="text-xs font-semibold">Isi input, lalu tekan Hitung.</p>
                  <p className="mt-1 text-[11px]" style={{ color: "var(--faint)" }}>Langkah penyelesaian muncul di sini.</p>
                </div>
              </div>
            ) : !hasil.ok ? (
              <div className="card border p-4 text-sm font-semibold" style={{ color: "var(--err)", borderColor: "var(--err)" }}>
                {hasil.error}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="card overflow-x-auto p-4" style={{ borderColor: "color-mix(in srgb, var(--accent) 45%, var(--border))", background: "color-mix(in srgb, var(--accent) 10%, var(--surface))" }}>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: "var(--accent)" }}>Hasil</div>
                  <Tex tex={hasil.result} display className="mt-2 block text-lg" />
                </div>

                {hasil.plot && <Plot fn={hasil.plot.fn} label={hasil.plot.label} />}

                <div>
                  <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider" style={{ color: "var(--faint)" }}>
                    Langkah penyelesaian
                  </h3>
                  <ol className="space-y-2">
                    {hasil.steps.map((step: Step, i: number) => (
                      <li key={i} className="overflow-x-auto rounded-xl border p-3" style={{ background: "var(--surface-2)" }}>
                        <div className="text-[11px] font-extrabold uppercase tracking-wide" style={{ color: "var(--accent)" }}>
                          {i + 1}. {step.title}
                        </div>
                        <Tex tex={step.detail} display className="mt-1.5 block text-sm" />
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="no-print mx-auto max-w-[1000px] px-3 pb-8 text-center text-xs sm:px-6" style={{ color: "var(--muted)" }}>
        Dibuat oleh{" "}
        <a href="https://audhyno.vercel.app" className="underline underline-offset-2" target="_blank" rel="noopener">
          Dude Audhyno Danarto
        </a>
      </footer>
    </div>
  );
}
