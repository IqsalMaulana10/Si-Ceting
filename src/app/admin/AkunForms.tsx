"use client";

import { useActionState, useState } from "react";
import { buatAkun, resetAkun, type AkunState } from "./actions";
import { ROLE_LABEL, type Role } from "@/lib/auth-shared";

const input =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base outline-none focus:border-kelor-700 focus:ring-2 focus:ring-kelor-200";

function KredensialCard({ ok }: { ok: NonNullable<AkunState["ok"]> }) {
  const [copied, setCopied] = useState(false);
  const pesan =
    `Akun Si Ceting Desa Candirejo\n` +
    `Nama: ${ok.nama}\n` +
    `ID: ${ok.kode}\n` +
    `Password: ${ok.password}\n` +
    `PIN: ${ok.pin}\n\n` +
    `Rahasiakan data ini. Jika lupa, hubungi admin desa.`;
  return (
    <div className="space-y-2 rounded-2xl border-2 border-kelor-700 bg-kelor-50 p-4">
      <p className="text-sm font-extrabold text-kelor-900">
        Akun {ROLE_LABEL[ok.role]} berhasil. Catat sekarang, data ini hanya tampil sekali.
      </p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-lg">
        <dt className="text-neutral-500">ID</dt>
        <dd className="font-bold">{ok.kode}</dd>
        <dt className="text-neutral-500">Password</dt>
        <dd className="font-bold">{ok.password}</dd>
        <dt className="text-neutral-500">PIN</dt>
        <dd className="font-bold">{ok.pin}</dd>
      </dl>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(pesan);
          setCopied(true);
        }}
        className="rounded-xl bg-kelor-700 px-4 py-2 text-sm font-bold text-white"
      >
        {copied ? "Tersalin ✓" : "Salin pesan untuk WhatsApp"}
      </button>
    </div>
  );
}

export function BuatAkunForm({ dusun }: { dusun: { id: number; nama: string }[] }) {
  const [state, action, pending] = useActionState<AkunState, FormData>(buatAkun, {});
  const [role, setRole] = useState<Role>("warga");
  const perluDusun = role === "warga" || role === "kader";
  return (
    <div className="space-y-3">
      <form action={action} className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
        <h2 className="text-lg font-extrabold text-kelor-900">Buat akun baru</h2>
        <input name="nama" placeholder="Nama lengkap (sesuai KTP/KK)" className={input} required minLength={3} />
        <div className="grid grid-cols-2 gap-3">
          <select
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className={input}
          >
            {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
          <select name="dusun" className={input} required={perluDusun} defaultValue="">
            <option value="">{perluDusun ? "Pilih dusun" : "Dusun (opsional)"}</option>
            {dusun.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nama}
              </option>
            ))}
          </select>
        </div>
        <input name="no_hp" inputMode="tel" placeholder="No. HP (opsional)" className={input} />
        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            {state.error}
          </p>
        )}
        <button
          disabled={pending}
          className="w-full rounded-xl bg-kelor-700 px-4 py-3 font-extrabold text-white disabled:opacity-60"
        >
          {pending ? "Membuat..." : "Buat akun"}
        </button>
      </form>
      {state.ok && <KredensialCard ok={state.ok} />}
    </div>
  );
}

export function ResetButton({ id, nama, role }: { id: string; nama: string; role: Role }) {
  const [state, action, pending] = useActionState<AkunState, FormData>(resetAkun, {});
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="space-y-2">
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="nama" value={nama} />
        <input type="hidden" name="role" value={role} />
        {confirm ? (
          <button
            disabled={pending}
            className="rounded-lg bg-jingga-500 px-3 py-1.5 text-xs font-extrabold text-white"
          >
            {pending ? "..." : "Yakin reset?"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirm(true)}
            className="rounded-lg bg-jingga-100 px-3 py-1.5 text-xs font-bold text-jingga-700"
          >
            Reset password/PIN
          </button>
        )}
      </form>
      {state.error && <p className="text-xs text-red-700">{state.error}</p>}
      {state.ok && <KredensialCard ok={state.ok} />}
    </div>
  );
}
