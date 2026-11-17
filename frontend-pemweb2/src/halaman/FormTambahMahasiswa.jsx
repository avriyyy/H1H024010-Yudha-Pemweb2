import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ambilDaftarProgramStudi, simpanMahasiswa } from '../api/layananMahasiswa'
import { normalisasiGalat } from '../api/backend'

const AWAL = {
  program_studi_id: '',
  nim: '',
  nama: '',
  email: '',
  angkatan: '',
  ipk: '',
}

export default function FormTambahMahasiswa() {
  const [formulir, setFormulir] = useState(AWAL)
  const [daftarProdi, setDaftarProdi] = useState([])
  const [galatField, setGalatField] = useState({})
  const [pesanGalat, setPesanGalat] = useState('')
  const [sedangMemuat, setSedangMemuat] = useState(false)

  const navigasi = useNavigate()

  useEffect(() => {
    let dibatalkan = false

    ambilDaftarProgramStudi().then((daftar) => {
      if (dibatalkan === false) {
        setDaftarProdi(daftar)
      }
    })

    return () => {
      dibatalkan = true
    }
  }, [])

  function ubahField(nama) {
    return (peristiwa) => {
      setFormulir({ ...formulir, [nama]: peristiwa.target.value })
    }
  }

  function komponenGalat(nama) {
    if (galatField[nama] === undefined) {
      return null
    }

    return <p style={{ color: 'crimson' }}>{galatField[nama]}</p>
  }

  async function tanganiKirim(peristiwa) {
    peristiwa.preventDefault()

    setPesanGalat('')
    setGalatField({})
    setSedangMemuat(true)

    try {
      await simpanMahasiswa({
        program_studi_id: Number(formulir.program_studi_id),
        nim: formulir.nim,
        nama: formulir.nama,
        email: formulir.email,
        angkatan: Number(formulir.angkatan),
        ipk: formulir.ipk === '' ? null : Number(formulir.ipk),
      })

      navigasi('/mahasiswa')
    } catch (galat) {
      if (galat.response && galat.response.status === 422) {
        setGalatField(normalisasiGalat(galat.response.data))
        setPesanGalat(galat.response.data.pesan)
      } else if (galat.response) {
        setPesanGalat(galat.response.data.pesan)
      } else {
        setPesanGalat('Tidak dapat menghubungi server')
      }
    } finally {
      setSedangMemuat(false)
    }
  }

  return (
    <div style={{ maxWidth: 480, margin: '40px auto' }}>
      <h1>Tambah Mahasiswa</h1>
      <p>
        <Link to="/mahasiswa">Kembali ke daftar</Link>
      </p>

      {pesanGalat && <p style={{ color: 'crimson' }}>{pesanGalat}</p>}

      <form onSubmit={tanganiKirim}>
        <div>
          <label htmlFor="program-studi">Program Studi</label>
          <select
            id="program-studi"
            value={formulir.program_studi_id}
            onChange={ubahField('program_studi_id')}
            required
          >
            <option value="">Pilih program studi</option>
            {daftarProdi.map((prodi) => (
              <option key={prodi.id} value={prodi.id}>
                {prodi.kode} - {prodi.nama}
              </option>
            ))}
          </select>
          {komponenGalat('program_studi_id')}
        </div>

        <div>
          <label htmlFor="nim">NIM</label>
          <input id="nim" value={formulir.nim} onChange={ubahField('nim')} required />
          {komponenGalat('nim')}
        </div>

        <div>
          <label htmlFor="nama">Nama</label>
          <input id="nama" value={formulir.nama} onChange={ubahField('nama')} required />
          {komponenGalat('nama')}
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={formulir.email}
            onChange={ubahField('email')}
            required
          />
          {komponenGalat('email')}
        </div>

        <div>
          <label htmlFor="angkatan">Angkatan</label>
          <input
            id="angkatan"
            type="number"
            value={formulir.angkatan}
            onChange={ubahField('angkatan')}
            required
          />
          {komponenGalat('angkatan')}
        </div>

        <div>
          <label htmlFor="ipk">IPK</label>
          <input
            id="ipk"
            type="number"
            step="0.01"
            min="0"
            max="4"
            value={formulir.ipk}
            onChange={ubahField('ipk')}
          />
          {komponenGalat('ipk')}
        </div>

        <button type="submit" disabled={sedangMemuat}>
          {sedangMemuat ? 'Menyimpan' : 'Simpan'}
        </button>
      </form>
    </div>
  )
}
