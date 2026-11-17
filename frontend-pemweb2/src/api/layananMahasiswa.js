import klien from './klien'
import { backend, normalisasiDaftar } from './backend'

export async function ambilDaftarMahasiswa(parameter) {
  const respons = await klien.get('/mahasiswa', {
    params: {
      [backend.paramHalaman]: parameter.halaman,
      cari: parameter.cari,
      per_halaman: parameter.per_halaman,
    },
  })

  return normalisasiDaftar(respons.data)
}

export async function ambilDetailMahasiswa(id) {
  const respons = await klien.get(`/mahasiswa/${id}`)

  return respons.data
}

export async function simpanMahasiswa(data) {
  const respons = await klien.post('/mahasiswa', data)

  return respons.data
}

export async function hapusMahasiswa(id) {
  const respons = await klien.delete(`/mahasiswa/${id}`)

  return respons.data
}

// Hanya Fiber yang menyediakan GET /program-studi. Pada Laravel (404)
// dipakai daftar bawaan dari seeder agar formulir tetap berfungsi.
const PRODI_BAWAAN = [
  { id: 1, kode: 'TK', nama: 'Teknik Komputer' },
  { id: 2, kode: 'IF', nama: 'Informatika' },
  { id: 3, kode: 'TE', nama: 'Teknik Elektro' },
]

export async function ambilDaftarProgramStudi() {
  try {
    const respons = await klien.get('/program-studi')
    const daftar = respons.data && respons.data.data

    if (Array.isArray(daftar) && daftar.length > 0) {
      return daftar
    }
  } catch {
    // Abaikan: fallback ke daftar bawaan di bawah.
  }

  return PRODI_BAWAAN
}
