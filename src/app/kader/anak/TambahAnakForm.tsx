"use client";

import { useActionState } from "react";
import { tambahAnak, type SimpleState } from "@/app/actions";

const input =
  "w-full rounded-xl border border-kelor-200 bg-white/80 px-3 py-2.5 text-base outline-none focus:border-kelor-700 focus:ring-2 focus:ring-kelor-200";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-kelor-900">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-kelor-900/60">{hint}</span>}
    </label>
  );
}

export function TambahAnakForm({
  dusun,
  dusunTerkunci,
  today,
}: {
  dusun: { id: number; nama: string }[];
  dusunTerkunci: number | null;
  today: string;
}) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(tambahAnak, {});
  return (
    <details className="glass p-4">
      <summary className="cursor-pointer text-lg font-extrabold text-kelor-900">+ Daftarkan anak baru</summary>
      <form action={action} className="mt-3 space-y-3">
        <Field label="Nama anak">
          <input name="nama" placeholder="Nama lengkap anak" className={input} required />
        </Field>
        <Field label="Jenis kelamin">
          <select name="jk" className={input} required defaultValue="">
            <option value="" disabled>
              Pilih jenis kelamin
            </option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </Field>
        <Field
          label="Tanggal lahir anak"
          hint="Pilih tanggal anak dilahirkan, bukan tanggal hari ini. Lihat di buku KIA atau akta kelahiran."
        >
          <input name="lahir" type="date" max={today} className={input} required />
        </Field>
        <Field label="Nama ibu (boleh dikosongkan)">
          <input name="nama_ibu" placeholder="Nama ibu kandung" className={input} />
        </Field>
        {dusunTerkunci ? (
          <p className="rounded-lg bg-kelor-50 px-3 py-2 text-sm text-kelor-900">
            Dusun: {dusun.find((d) => d.id === dusunTerkunci)?.nama}
          </p>
        ) : (
          <select name="dusun" className={input} required defaultValue="">
            <option value="" disabled>
              Pilih dusun
            </option>
            {dusun.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama}
              </option>
            ))}
          </select>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label="RT">
            <input name="rt" inputMode="numeric" placeholder="contoh 02" className={input} />
          </Field>
          <Field label="RW">
            <input name="rw" inputMode="numeric" placeholder="contoh 01" className={input} />
          </Field>
        </div>
        <Field
          label="ID akun orang tua (boleh dikosongkan)"
          hint="Isi kalau ibunya sudah punya akun, contoh CR-0002. Kalau belum, bisa dihubungkan nanti."
        >
          <input name="kode_ortu" placeholder="CR-0002" className={input} />
        </Field>
        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {state.error}
          </p>
        )}
        {state.ok && <p className="rounded-lg bg-kelor-50 px-3 py-2 text-sm text-kelor-900">{state.ok}</p>}
        <button
          disabled={pending}
          className="w-full rounded-full bg-kelor-700 px-4 py-3 font-extrabold text-white disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan anak"}
        </button>
      </form>
    </details>
  );
}
