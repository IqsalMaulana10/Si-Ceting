import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
