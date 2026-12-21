# Kalku

Kalkulator matematika pelajar dengan langkah penyelesaian lengkap. Semua di browser, tanpa akun.

**Live**: https://kalku-kappa.vercel.app

## Topik

- **Persamaan Kuadrat** — akar real/imajiner, diskriminan, titik puncak, grafik
- **SPLDV** — metode Cramer, deteksi tak hingga / tidak ada solusi, cek balik
- **Barisan & Deret** — aritmetika & geometri, suku ke-n, jumlah n suku
- **Statistik** — mean, median, modus, variansi, simpangan baku, range
- **Turunan & Integral** — polinomial, aturan pangkat step-by-step, grafik fungsi

## Fitur

- Langkah penyelesaian rinci per soal
- Grafik fungsi SVG untuk kuadrat, SPLDV, turunan, integral
- Mobile-friendly: target sentuh ≥44px, input 16px (anti auto-zoom iOS), nol overflow
- Dark / light mode
- Client-side penuh, tidak ada data yang dikirim ke server

## Cara pakai

1. Pilih topik
2. Isi koefisien / data / fungsi
3. Tekan **Hitung** — hasil + langkah + grafik muncul

## Teknologi

Next.js 16 · React 19 · Tailwind CSS 4 · TypeScript · lucide-react. Solver ditulis sendiri di `lib/math.tsx`, tanpa dependensi math.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Deploy

```bash
npx vercel deploy --prod --yes
```

## Struktur

```
app/page.tsx          UI utama (topik + input + hasil)
lib/math.tsx          Solver: kuadrat, SPLDV, barisan, statistik, polinomial
components/theme-toggle.tsx   Toggle dark/light
```
