// Aman diimpor dari komponen client (tidak memuat kode server).
export type Role = "warga" | "kader" | "bidan" | "desa" | "admin";

export const ROLE_LABEL: Record<Role, string> = {
  warga: "Warga",
  kader: "Kader",
  bidan: "Bidan",
  desa: "Perangkat Desa",
  admin: "Admin",
};
