import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ROLE_LABEL, type Role } from "@/lib/auth-shared";
import { BuatAkunForm, ResetButton } from "./AkunForms";
import { ubahStatusAkun } from "./actions";

export const metadata = { title: "Admin - Si Ceting" };

export default async function AdminPage() {
  const me = await requireUser(["admin"]);
  const db = await createClient();
  const [{ data: dusun }, { data: akun }] = await Promise.all([
    db.from("dusun").select("id,nama").order("nama"),
    db.from("profiles").select("id,kode,nama,role,dusun_id,aktif,no_hp").order("kode"),
  ]);
  const dusunNama = new Map((dusun ?? []).map((d) => [d.id, d.nama]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Admin Akun</h1>
        <p className="text-sm text-neutral-600">
          Hanya admin yang bisa membuat dan mereset akun. Semua aksi tercatat.
        </p>
      </div>

      <BuatAkunForm dusun={dusun ?? []} />

      <section>
        <h2 className="mb-2 text-lg font-extrabold">Daftar akun ({akun?.length ?? 0})</h2>
        <ul className="space-y-2">
          {(akun ?? []).map((a) => (
            <li
              key={a.id}
              className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100 ${a.aktif ? "" : "opacity-60"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{a.nama}</p>
                  <p className="text-sm text-neutral-600">
                    <span className="font-mono font-bold">{a.kode}</span> · {ROLE_LABEL[a.role as Role]}
                    {a.dusun_id ? ` · ${dusunNama.get(a.dusun_id)}` : ""}
                    {a.aktif ? "" : " · NONAKTIF"}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <ResetButton id={a.id} nama={a.nama} role={a.role as Role} />
                  {a.id !== me.id && (
                    <form action={ubahStatusAkun}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="aktif" value={String(!a.aktif)} />
                      <button className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-bold text-neutral-700">
                        {a.aktif ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
