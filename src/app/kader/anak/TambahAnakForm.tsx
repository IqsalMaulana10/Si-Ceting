"use client";

import { useActionState } from "react";
import { tambahAnak, type SimpleState } from "@/app/actions";

const input =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none focus:border-kelor-700 focus:ring-2 focus:ring-kelor-200";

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
    <details className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
      <summary className="cursor-pointer text-lg font-extrabold text-kelor-900">+ Daftarkan anak baru</summary>
      <form action={action} className="mt-3 space-y-3">
        <input name="nama" placeholder="Nama anak" className={input} required />
        <div className="grid grid-cols-2 gap-3">
          <select name="jk" className={input} required defaultValue="">
            <option value="" disabled>
              Jenis kelamin
            </option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
          <input name="lahir" type="date" max={today} className={input} required aria-label="Tanggal lahir" />
        </div>
        <input name="nama_ibu" placeholder="Nama ibu" className={input} />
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
          <input name="rt" inputMode="numeric" placeholder="RT" className={input} />
          <input name="rw" inputMode="numeric" placeholder="RW" className={input} />
        </div>
        <input name="kode_ortu" placeholder="ID akun orang tua (opsional), mis. CR-0002" className={input} />
        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {state.error}
          </p>
        )}
        {state.ok && <p className="rounded-lg bg-kelor-50 px-3 py-2 text-sm text-kelor-900">{state.ok}</p>}
        <button
          disabled={pending}
          className="w-full rounded-xl bg-kelor-700 px-4 py-3 font-extrabold text-white disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan anak"}
        </button>
      </form>
    </details>
  );
}
