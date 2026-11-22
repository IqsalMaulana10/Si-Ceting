import { CekForm } from "@/components/CekForm";

export const metadata = { title: "Cek Tumbuh Kembang - Si Ceting" };

export default function CekPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Cek Tumbuh Kembang</h1>
        <p className="text-sm text-neutral-600">
          Untuk anak usia 0 sampai 60 bulan. Hasil dihitung memakai standar pertumbuhan anak WHO.
        </p>
      </div>
      <CekForm />
    </div>
  );
}
