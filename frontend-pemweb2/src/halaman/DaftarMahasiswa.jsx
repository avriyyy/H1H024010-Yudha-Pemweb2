import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ambilDaftarMahasiswa, hapusMahasiswa } from '../api/layananMahasiswa'
import { logout } from '../api/layananAuth'
import { backend } from '../api/backend'

export default function DaftarMahasiswa() {
  const [daftar, setDaftar] = useState([])
  const [halamanAktif, setHalamanAktif] = useState(1)
  const [totalHalaman, setTotalHalaman] = useState(1)
  const [halaman, setHalaman] = useState(1)
  const [cari, setCari] = useState('')
  const [sedangMemuat, setSedangMemuat] = useState(false)
  const [pesanGalat, setPesanGalat] = useState('')
  const [kunciMuat, setKunciMuat] = useState(0)

  const navigasi = useNavigate()

  useEffect(() => {
    let dibatalkan = false

    async function muatData() {
      setSedangMemuat(true)
      setPesanGalat('')

      try {
        const hasil = await ambilDaftarMahasiswa({
          halaman: halaman,
          cari: cari,
          per_halaman: 10,
        })

        if (dibatalkan === false) {
          setDaftar(hasil.daftar)
          setHalamanAktif(hasil.halamanAktif)
          setTotalHalaman(hasil.totalHalaman)
        }
      } catch (galat) {
        if (dibatalkan === false) {
          setPesanGalat('Gagal memuat data mahasiswa')
        }
      } finally {
        if (dibatalkan === false) {
          setSedangMemuat(false)
        }
      }
    }

    const penunda = setTimeout(muatData, 400)

    return () => {
      dibatalkan = true
      clearTimeout(penunda)
    }
  }, [halaman, cari, kunciMuat])

  async function tanganiHapus(mahasiswa) {
    const yakin = window.confirm(`Hapus ${mahasiswa.nama} (${mahasiswa.nim})?`)

    if (yakin === false) {
      return
    }

    try {
      await hapusMahasiswa(mahasiswa.id)
      setKunciMuat(kunciMuat + 1)
    } catch (galat) {
      if (galat.response) {
        setPesanGalat(galat.response.data.pesan)
      } else {
        setPesanGalat('Tidak dapat menghubungi server')
      }
    }
  }

  async function tanganiKeluar() {
    try {
      await logout()
    } catch {
      // Token kedaluwarsa pun tetap keluar dari sisi klien.
    } finally {
      sessionStorage.removeItem('token')
      navigasi('/login')
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto' }}>
      <h1>Daftar Mahasiswa</h1>
      <p>
        Backend aktif: {backend.label} <button onClick={tanganiKeluar}>Keluar</button>
      </p>

      <p>
        <Link to="/mahasiswa/tambah">Tambah Mahasiswa</Link>
      </p>

      <input
        type="search"
        placeholder="Cari nama atau NIM"
        value={cari}
        onChange={(peristiwa) => {
          setHalaman(1)
          setCari(peristiwa.target.value)
        }}
      />

      {sedangMemuat && <p>Memuat data</p>}

      {pesanGalat && <p style={{ color: 'crimson' }}>{pesanGalat}</p>}

      {sedangMemuat === false && daftar.length === 0 && <p>Data tidak ditemukan</p>}

      <table border="1" cellPadding="8" style={{ width: '100%', marginTop: 16 }}>
        <thead>
          <tr>
            <th>NIM</th>
            <th>Nama</th>
            <th>Angkatan</th>
            <th>IPK</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((mahasiswa) => (
            <tr key={mahasiswa.id}>
              <td>{mahasiswa.nim}</td>
              <td>{mahasiswa.nama}</td>
              <td>{mahasiswa.angkatan}</td>
              <td>{mahasiswa.ipk}</td>
              <td>
                <button onClick={() => tanganiHapus(mahasiswa)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: 16 }}>
        <button onClick={() => setHalaman(halaman - 1)} disabled={halaman <= 1}>
          Sebelumnya
        </button>

        <span style={{ margin: '0 12px' }}>
          Halaman {halamanAktif} dari {totalHalaman}
        </span>

        <button
          onClick={() => setHalaman(halaman + 1)}
          disabled={halamanAktif >= totalHalaman}
        >
          Berikutnya
        </button>
      </div>
    </div>
  )
}
