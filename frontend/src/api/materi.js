export async function ambilMateri() {
  const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  let res;

  try {
    res = await fetch(`${baseUrl}/materi`);
  } catch {
    throw new Error(
      "Gagal terhubung ke server. Periksa koneksi jaringan atau pastikan backend aktif."
    );
  }

  if (!res.ok) {
    let detailPesan = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body?.pesan) detailPesan = `${detailPesan} - ${body.pesan}`;
    } catch {
      // Abaikan jika respons galat bukan JSON
    }
    throw new Error(`Gagal mengambil daftar materi (${detailPesan}).`);
  }

  return res.json();
}