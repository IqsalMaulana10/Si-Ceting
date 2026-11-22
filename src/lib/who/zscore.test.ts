import { describe, it, expect } from "vitest";
import raw from "./who-tables.json";
import {
  ageInMonths,
  zTbu,
  zBbu,
  zBbtb,
  categoryTbu,
  categoryBbu,
  categoryBbtb,
  statusStunting,
  correctLength,
  assess,
  getCurve,
} from "./zscore";

type Row = number[];
const T = raw.tables as unknown as Record<string, Row[]>;

describe("ageInMonths", () => {
  it("menghitung bulan penuh", () => {
    expect(ageInMonths("2024-01-15", "2024-01-15")).toBe(0);
    expect(ageInMonths("2024-01-15", "2024-02-14")).toBe(0);
    expect(ageInMonths("2024-01-15", "2024-02-15")).toBe(1);
    expect(ageInMonths("2023-03-31", "2024-03-30")).toBe(11);
    expect(ageInMonths("2021-06-10", "2026-06-10")).toBe(60);
  });
});

describe("tabel WHO: nilai SD di tabel harus kembali jadi z-score yang sesuai", () => {
  const cols = [-3, -2, -1, 0, 1, 2, 3];
  const idx = (n: number) => 4 + (n + 3); // kolom SD3neg = indeks 4

  for (const [sex, key] of [["L", "boys"], ["P", "girls"]] as const) {
    it(`TB/U ${key}`, () => {
      for (const part of ["len", "hgt"] as const) {
        for (const r of T[`lhfa_${part}_${key}`]) {
          const age = r[0];
          // tabel panjang dipakai < 24 bln, tabel tinggi >= 24 bln
          if ((part === "len") !== age < 24) continue;
          for (const z of cols) {
            const got = zTbu(sex, age, r[idx(z)]);
            expect(got).not.toBeNull();
            expect(Math.abs((got as number) - z)).toBeLessThan(0.1);
          }
        }
      }
    });

    it(`BB/U ${key}`, () => {
      for (const r of T[`wfa_${key}`]) {
        for (const z of cols) {
          const got = zBbu(sex, r[0], r[idx(z)]) as number;
          expect(Math.abs(got - z)).toBeLessThan(0.2);
        }
      }
    });

    it(`BB/TB ${key}`, () => {
      for (const [tbl, age] of [["wfl", 12], ["wfh", 36]] as const) {
        for (const r of T[`${tbl}_${key}`]) {
          for (const z of cols) {
            const got = zBbtb(sex, age, r[0], r[idx(z)]) as number;
            // Nilai SD di tabel WHO dibulatkan 0,1 kg; untuk bayi kecil (SD ~0,2 kg)
            // pembulatan itu bisa menggeser z sampai ~0,25.
            expect(Math.abs(got - z)).toBeLessThan(0.3);
          }
        }
      }
    });
  }
});

describe("contoh acuan tabel Permenkes 2/2020 (laki-laki, TB/U)", () => {
  it("24 bulan: 81,0 cm tepat -2 SD -> normal; 80,9 cm -> pendek", () => {
    expect(categoryTbu(zTbu("L", 24, 81.0)!)).toBe("normal");
    expect(categoryTbu(zTbu("L", 24, 80.9)!)).toBe("pendek");
  });
  it("0 bulan: 44,2 cm = -3 SD, 44,0 cm -> sangat pendek", () => {
    expect(categoryTbu(zTbu("L", 0, 44.0)!)).toBe("sangat_pendek");
    expect(categoryTbu(zTbu("L", 0, 49.9)!)).toBe("normal");
  });
});

describe("penyesuaian ekstrem WHO (|z| > 3)", () => {
  it("kontinu di sekitar +/-3 dan monoton", () => {
    const a = zBbu("L", 12, 14.0)!; // ~ +3
    const b = zBbu("L", 12, 16.0)!;
    const c = zBbu("L", 12, 20.0)!;
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
    expect(zBbu("L", 12, 3.0)!).toBeLessThan(-3);
    expect(zBbu("L", 12, 3.0)!).toBeGreaterThan(-12);
  });
});

describe("kategori & batas", () => {
  it("TB/U", () => {
    expect(categoryTbu(-3.01)).toBe("sangat_pendek");
    expect(categoryTbu(-3)).toBe("pendek");
    expect(categoryTbu(-2.01)).toBe("pendek");
    expect(categoryTbu(-2)).toBe("normal");
    expect(categoryTbu(3)).toBe("normal");
    expect(categoryTbu(3.01)).toBe("tinggi");
  });
  it("BB/U", () => {
    expect(categoryBbu(-3.5)).toBe("bb_sangat_kurang");
    expect(categoryBbu(-2.5)).toBe("bb_kurang");
    expect(categoryBbu(0)).toBe("normal");
    expect(categoryBbu(1)).toBe("normal");
    expect(categoryBbu(1.1)).toBe("risiko_bb_lebih");
  });
  it("BB/TB", () => {
    expect(categoryBbtb(-3.1)).toBe("gizi_buruk");
    expect(categoryBbtb(-2.1)).toBe("gizi_kurang");
    expect(categoryBbtb(-2)).toBe("gizi_baik");
    expect(categoryBbtb(1)).toBe("gizi_baik");
    expect(categoryBbtb(1.5)).toBe("berisiko_gizi_lebih");
    expect(categoryBbtb(2.5)).toBe("gizi_lebih");
    expect(categoryBbtb(3.5)).toBe("obesitas");
  });
});

describe("status Si Ceting", () => {
  it("memetakan z-score ke 4 status", () => {
    expect(statusStunting(0.5)).toBe("normal");
    expect(statusStunting(-0.99)).toBe("normal");
    expect(statusStunting(-1.5)).toBe("waspada");
    expect(statusStunting(-2.5)).toBe("stunting");
    expect(statusStunting(-3.5)).toBe("stunting_berat");
  });
  it("grafik turun -> waspada", () => {
    expect(statusStunting(-0.5, 0.2)).toBe("waspada");
    expect(statusStunting(-0.5, -0.4)).toBe("normal");
    expect(statusStunting(0.5, 1.5)).toBe("normal"); // masih di atas median
  });
});

describe("koreksi cara ukur", () => {
  it("sesuai umur: tidak dikoreksi", () => {
    expect(correctLength(70, 10, "berbaring")).toEqual({ cm: 70, corrected: false });
    expect(correctLength(90, 30, "berdiri")).toEqual({ cm: 90, corrected: false });
  });
  it("tidak sesuai: +-0,7 cm", () => {
    expect(correctLength(70, 10, "berdiri").cm).toBeCloseTo(70.7);
    expect(correctLength(90, 30, "berbaring").cm).toBeCloseTo(89.3);
  });
});

describe("assess()", () => {
  const base = {
    sex: "L" as const,
    birthDate: "2025-01-10",
    measureDate: "2026-01-10",
    method: "berbaring" as const,
  };

  it("anak 12 bulan normal", () => {
    const r = assess({ ...base, weightKg: 9.6, heightCm: 75.7 });
    expect(r.ageMonths).toBe(12);
    expect(r.status).toBe("normal");
    expect(r.tbu).toBe("normal");
    expect(r.zTbu!).toBeCloseTo(0, 0);
  });

  it("anak 12 bulan stunting", () => {
    const r = assess({ ...base, weightKg: 8.0, heightCm: 68.0 });
    expect(r.zTbu!).toBeLessThan(-2);
    expect(r.status === "stunting" || r.status === "stunting_berat").toBe(true);
  });

  it("menolak tanggal ukur sebelum lahir dan umur > 60 bulan", () => {
    expect(assess({ ...base, measureDate: "2024-01-01", weightKg: 9, heightCm: 70 }).status).toBeNull();
    expect(assess({ ...base, measureDate: "2031-01-10", weightKg: 9, heightCm: 70 }).status).toBeNull();
  });

  it("menandai input tidak wajar", () => {
    const r = assess({ ...base, weightKg: 90, heightCm: 70 });
    expect(r.implausible).toBe(true);
    const r2 = assess({ ...base, weightKg: 9, heightCm: 20 });
    expect(r2.implausible).toBe(true);
  });

  it("TB di luar tabel BB/TB: BB/TB null tapi TB/U tetap ada", () => {
    const r = assess({ ...base, weightKg: 9, heightCm: 130 });
    expect(r.zBbtb).toBeNull();
    expect(r.zTbu).not.toBeNull();
  });
});

describe("getCurve", () => {
  it("TB/U memuat bulan 0-60 tanpa duplikat", () => {
    const c = getCurve("tbu", "L");
    expect(c[0].month).toBe(0);
    expect(c[c.length - 1].month).toBe(60);
    expect(new Set(c.map((p) => p.month)).size).toBe(c.length);
    for (const p of c) expect(p.sd2neg).toBeLessThan(p.median);
  });
});
