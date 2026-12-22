import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Izinkan HP/laptop lain di Wi-Fi yang sama membuka server dev lewat IP lokal (untuk demo).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  // Aplikasi ini banyak membaca data per-pengguna (login), jadi dibuat dinamis biasa
  // tanpa Cache Components agar data kesehatan tidak pernah ikut ter-cache.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
