import { describe, expect, it } from "vitest";
import { klasifikasiLila } from "./ukuran-pelengkap";

describe("klasifikasiLila", () => {
  it("memakai batas 11,5 dan 12,5 cm", () => {
    expect(klasifikasiLila(11.4, 24)).toBe("gizi_buruk");
    expect(klasifikasiLila(11.5, 24)).toBe("gizi_kurang");
    expect(klasifikasiLila(12.4, 24)).toBe("gizi_kurang");
    expect(klasifikasiLila(12.5, 24)).toBe("normal");
    expect(klasifikasiLila(15, 24)).toBe("normal");
  });
  it("hanya untuk usia 6-59 bulan", () => {
    expect(klasifikasiLila(11, 5)).toBeNull();
    expect(klasifikasiLila(11, 6)).toBe("gizi_buruk");
    expect(klasifikasiLila(11, 59)).toBe("gizi_buruk");
    expect(klasifikasiLila(11, 60)).toBeNull();
  });
  it("kosong atau tidak valid -> null", () => {
    expect(klasifikasiLila(null, 24)).toBeNull();
    expect(klasifikasiLila(undefined, 24)).toBeNull();
    expect(klasifikasiLila(NaN, 24)).toBeNull();
  });
});
