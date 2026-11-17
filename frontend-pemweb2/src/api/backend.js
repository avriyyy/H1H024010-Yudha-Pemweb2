// Lapisan abstraksi backend (Tugas Praktikum 3).
//
// Satu pengaturan VITE_BACKEND ('laravel' atau 'fiber') memilih seluruh
// kontrak yang dipakai aplikasi: baseURL, header tambahan, nama field kata
// sandi, dan nama parameter halaman. Halaman dan layanan hanya memakai
// fungsi normalisasi di bawah sehingga tidak ada lagi `if backend` yang
// tersebar di komponen.

const PILIHAN = ['laravel', 'fiber']

const pilihan = (import.meta.env.VITE_BACKEND || 'laravel').toLowerCase()

export const NAMA_BACKEND = PILIHAN.includes(pilihan) ? pilihan : 'laravel'

const KONFIGURASI = {
  laravel: {
    label: 'Laravel',
    baseURL: import.meta.env.VITE_API_LARAVEL,
    headerTambahan: {},
    fieldKataSandi: 'password',
    paramHalaman: 'page',
  },
  fiber: {
    label: 'Fiber',
    baseURL: import.meta.env.VITE_API_FIBER,
    // Fiber mewajibkan X-Api-Key pada grup /api; Laravel tidak memakainya.
    headerTambahan: { 'X-Api-Key': import.meta.env.VITE_API_KEY_FIBER },
    fieldKataSandi: 'kata_sandi',
    paramHalaman: 'halaman',
  },
}

export const backend = KONFIGURASI[NAMA_BACKEND]

// Normalisasi daftar mahasiswa.
// Laravel: { data, meta: { current_page, last_page } } (tanpa kunci sukses).
// Fiber:   { sukses, data, meta: { halaman, total_halaman } }.
export function normalisasiDaftar(isi) {
  const meta = isi.meta || {}

  return {
    daftar: isi.data || [],
    halamanAktif: meta.current_page ?? meta.halaman ?? 1,
    totalHalaman: meta.last_page ?? meta.total_halaman ?? 1,
  }
}

// Fiber memakai nama field struct Go (PascalCase) pada galat validasi,
// sedangkan Laravel memakai snake_case. Peta ini menyatukannya.
const PETA_FIELD_FIBER = {
  ProgramStudiID: 'program_studi_id',
  Nim: 'nim',
  Nama: 'nama',
  Email: 'email',
  Angkatan: 'angkatan',
  Ipk: 'ipk',
  Aktif: 'aktif',
}

// Normalisasi galat validasi 422 menjadi { field: pesan }.
// Laravel: { galat: { field: [pesan] } }.
// Fiber:   { galat: [{ field, pesan }] }.
export function normalisasiGalat(isi) {
  const galat = isi.galat
  const hasil = {}

  if (Array.isArray(galat)) {
    for (const item of galat) {
      const field = PETA_FIELD_FIBER[item.field] || item.field
      if (hasil[field] === undefined) {
        hasil[field] = item.pesan
      }
    }
    return hasil
  }

  if (galat !== null && typeof galat === 'object') {
    for (const [field, pesan] of Object.entries(galat)) {
      hasil[field] = Array.isArray(pesan) ? pesan[0] : pesan
    }
  }

  return hasil
}
