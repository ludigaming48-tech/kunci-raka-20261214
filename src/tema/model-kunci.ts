// Model murni pin-tumbler (nomor 4). Satu-satunya sumber kebenaran mekanisme.
// Sumbu silinder x, muka di kiri, batas inti (shear line) y=0, pusat inti y=-0.55.
export const PIN_X = [-0.84, -0.42, 0, 0.42, 0.84];
export const PIN_BAWAH = [0.50, 0.38, 0.58, 0.42, 0.54];
export const PIN_ATAS = 0.38, PUNCAK = -0.24, BILAH_BAWAH = -0.84, BIBIR = -0.66;
export const LANTAI_BENAR = PIN_BAWAH.map((l) => -l);
export const LANTAI_SALAH = LANTAI_BENAR.map((f, i) => (i === 3 ? -0.58 : f)); // takikan 4 terlalu dalam 0,16
export type JenisKunci = 'benar' | 'salah';
export const lantai = (j: JenisKunci) => (j === 'benar' ? LANTAI_BENAR : LANTAI_SALAH);
/** Poligaris tepi atas bilah dalam koordinat lokal kunci (mentok = geser 0). */
export function profilTitik(j: JenisKunci): [number, number][] {
  const f = lantai(j), pts: [number, number][] = [[-1.34, PUNCAK], [-1.05, PUNCAK]];
  PIN_X.forEach((c, i) => { pts.push([c - 0.08, f[i]], [c + 0.08, f[i]], [c + 0.21, PUNCAK]); });
  pts.push([1.20, -0.70]); // ujung bilah miring turun
  return pts;
}
export function profilY(j: JenisKunci, x: number): number | null {
  const p = profilTitik(j);
  if (x < p[0][0] || x > p[p.length - 1][0]) return null;
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) {
    const [a, ya] = p[i - 1], [b, yb] = p[i];
    return ya + (yb - ya) * (x - a) / (b - a);
  }
  return p[p.length - 1][1];
}
/** geser: 0 = kunci mentok, negatif = kunci mundur ke kiri. null = tanpa kunci. */
export type Tumpukan = {x: number; bawahY: number; celahY: number; atasY: number; perAtas: number};
export function tumpukan(j: JenisKunci | null, geser: number): Tumpukan[] {
  return PIN_X.map((x, i) => {
    let tip = BIBIR;
    if (j) {
      // ujung pin membulat: tinggi = profil tertinggi di bawah ujungnya (+-0,045)
      for (let d = -0.045; d <= 0.045; d += 0.005) {
        const y = profilY(j, x + d - geser);
        if (y !== null) tip = Math.max(tip, y);
      }
    }
    const celah = tip + PIN_BAWAH[i];
    return {x, bawahY: tip, celahY: celah, atasY: celah + PIN_ATAS, perAtas: 0.90};
  });
}
export const geserDari = (maju: number) => -(1 - maju) * 2.55; // 0 = ujung di muka, 1 = mentok
/** Palang: 0 = masuk kusen penuh, 1 = tertarik penuh. Daun hanya boleh bergerak sesudah 1. */
export const palangDari = (putar: number) => Math.min(1, Math.max(0, putar / 0.82));
export const daunBoleh = (palang: number) => palang >= 0.999;
