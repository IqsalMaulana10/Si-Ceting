import { getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { TanyaClient, type ThreadKonsultasi } from "./TanyaClient";

export const metadata = {
  title: "Tanya Kader & FAQ Gizi - Si Ceting",
};

const SEED_THREADS: ThreadKonsultasi[] = [
  {
    id: 1,
    namaPenanya: "Ibu Sumarni",
    dusun: "Pucangsari",
    usiaAnak: "16 bulan",
    pesan:
      "Bu Kader, anak saya Anisa bulan ini tingginya 73 cm (status Stunting) dan agak pilih-pilih makan. Menu harian apa yang paling cepat membantu mengejar tingginya ya Bu?",
    waktu: "Kemarin",
    balasan: {
      isi: "Halo Bu Sumarni. Untuk mengejar tinggi badan Anisa (16 bulan), pastikan setiap kali makan (3x sehari) wajib ada 1 porsi protein hewani seperti 1 butir telur ayam, hati ayam, atau ikan lele ditambah lemak (santan/minyak kelapa) dan pucuk daun kelor. Jika Anisa bosan nasi, coba resep 'Kukusan Tahu Telur Daun Kelor' di menu Resep ya Bu, teksturnya lembut gurih. Minggu depan kita pantau lagi di Posyandu Pucangsari.",
      dijawabOleh: "Ibu Sri Lestari (KADER)",
      waktu: "Kemarin",
    },
  },
];

export default async function TanyaPage() {
  const user = await getCurrentUser();
  const db = createAdminClient();

  const isStaff =
    user !== null && ["kader", "bidan", "desa", "admin"].includes(user.role);

  let userDusun: string | null = null;
  if (user?.dusunId) {
    const { data: d } = await db
      .from("dusun")
      .select("nama")
      .eq("id", user.dusunId)
      .maybeSingle();
    userDusun = (d?.nama as string | null) ?? null;
  }

  const [{ data: questions }, { data: answers }] = await Promise.all([
    db
      .from("audit_log")
      .select("id,target,detail,waktu")
      .eq("aksi", "tanya_kader")
      .order("waktu", { ascending: false })
      .limit(30),
    db
      .from("audit_log")
      .select("id,target,detail,waktu")
      .eq("aksi", "jawab_kader")
      .order("waktu", { ascending: false })
      .limit(60),
  ]);

  const answerMap = new Map<
    number,
    { isi: string; dijawabOleh: string; waktu: string }
  >();
  for (const a of answers ?? []) {
    const qid = Number(a.target);
    if (!answerMap.has(qid)) {
      const dt = a.detail as Record<string, unknown> | null;
      answerMap.set(qid, {
        isi: String(dt?.balasan ?? ""),
        dijawabOleh: String(dt?.dijawabOleh ?? "Kader Posyandu"),
        waktu: String(a.waktu ?? "").slice(0, 10),
      });
    }
  }

  const dbThreads: ThreadKonsultasi[] = (questions ?? []).map((q) => {
    const dt = q.detail as Record<string, unknown> | null;
    const id = q.id as number;
    return {
      id,
      namaPenanya: String(dt?.namaPenanya ?? "Warga"),
      dusun: String(dt?.dusun ?? q.target ?? "Candirejo"),
      usiaAnak: String(dt?.usiaAnak ?? "-"),
      pesan: String(dt?.pesan ?? ""),
      waktu: String(q.waktu ?? "").slice(0, 10),
      balasan: answerMap.get(id),
    };
  });

  const allThreads = [...dbThreads, ...SEED_THREADS];

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-kelor-900 to-kelor-700 p-5 text-white">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          💬 Ruang Konsultasi Gizi Desa
        </span>
        <h1 className="mt-2 text-2xl font-black">Tanya Kader & Solusi Anak GTM</h1>
        <p className="mt-1 text-sm text-kelor-100">
          Kumpulan jawaban praktis seputar anak susah makan (GTM), cara mengolah pangan lokal, serta
          tanya jawab langsung dengan Kader & Bidan Desa Candirejo.
        </p>
      </div>

      <TanyaClient
        threads={allThreads}
        userNama={user?.nama ?? null}
        userDusun={userDusun}
        isStaff={isStaff}
      />
    </div>
  );
}
