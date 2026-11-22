import { DUSUN } from "@/lib/constants";

export interface PosyanduScheduleItem {
  id: string;
  dusun: string;
  namaPosyandu: string;
  tanggal: string; // YYYY-MM-DD
  jam: string;
  lokasi: string;
  agenda: string;
  kaderPenanggungJawab: string;
}

/**
 * Menghasilkan jadwal Posyandu Nyawiji untuk 20 dusun Candirejo
 * pada bulan berjalan / berikutnya jika belum ada jadwal kustom dari kader/desa.
 */
export function getDefaultSchedules(todayIso: string): PosyanduScheduleItem[] {
  const [yStr, mStr] = todayIso.split("-");
  const year = Number(yStr);
  const month = Number(mStr);

  return DUSUN.map((namaDusun, idx) => {
    // Sebar jadwal tanggal 5 s/d 24 setiap bulan
    const day = 5 + idx;
    const thisMonthDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    // Jika tanggal bulan ini sudah lewat dari hari ini, tampilkan jadwal bulan depan
    let targetDate = thisMonthDate;
    if (thisMonthDate < todayIso) {
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextYear = month === 12 ? year + 1 : year;
      targetDate = `${nextYear}-${String(nextMonth).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    return {
      id: `default-${idx + 1}`,
      dusun: namaDusun,
      namaPosyandu: `Posyandu Nyawiji ${namaDusun}`,
      tanggal: targetDate,
      jam: "08.00 - 11.00 WIB",
      lokasi: `Balai Padukuhan ${namaDusun}`,
      agenda: "Penimbangan BB, Pengukuran TB, Pemberian PMT Lokal (Kelor & Telur), Penyuluhan Gizi",
      kaderPenanggungJawab: `Kader Pokja ${namaDusun}`,
    };
  }).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

export function buildWaReminderUrl(s: PosyanduScheduleItem, tanggalLabel: string): string {
  const pesan =
    `*PENGINGAT POSYANDU NYAWIJI CANDIREJO* 🌿\n\n` +
    `Halo Ibu-Ibu warga *Dusun ${s.dusun}*,\n` +
    `Jangan lupa hadir di kegiatan *${s.namaPosyandu}* pada:\n\n` +
    `📅 *Hari/Tanggal:* ${tanggalLabel}\n` +
    `⏰ *Waktu:* ${s.jam}\n` +
    `📍 *Tempat:* ${s.lokasi}\n` +
    `🍲 *Kegiatan:* ${s.agenda}\n\n` +
    `*Jangan lupa membawa Buku KIA / KMS* untuk mencatat grafik tumbuh kembang si kecil ya Bu. Sampai jumpa di Posyandu! 🙏\n` +
    `— _Si Ceting (Candirejo Cegah Stunting)_`;

  return `https://wa.me/?text=${encodeURIComponent(pesan)}`;
}
