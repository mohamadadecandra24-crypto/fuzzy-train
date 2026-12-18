const configuredApiUrl = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/+$/, "");
const BASE_URL = configuredApiUrl.endsWith("/api")
  ? configuredApiUrl
  : `${configuredApiUrl}/api`;

async function request(path, options = {}) {
  let res;
  const { headers, ...fetchOptions } = options;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...fetchOptions,
      headers: {
        "Content-Type": "application/json",
        ...(headers || {}),
      },
    });
  } catch {
    throw new Error(
      "Gagal terhubung ke server DOLAN. Periksa koneksi jaringan atau pastikan backend berjalan."
    );
  }

  let body;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    const pesan = body?.pesan || `HTTP ${res.status}`;
    throw new Error(pesan);
  }

  return body;
}

export function formatKodePin(pin) {
  const bersih = String(pin || "").replace(/\s+/g, "");
  if (bersih.length === 6) {
    return `${bersih.slice(0, 3)} ${bersih.slice(3)}`;
  }
  return bersih || "-";
}

export function ambilBankSoal(filter = {}) {
  const params = new URLSearchParams();
  if (filter.mataPelajaran && filter.mataPelajaran !== "Semua") {
    params.set("mataPelajaran", filter.mataPelajaran);
  }
  if (filter.bab && filter.bab !== "Semua") {
    params.set("bab", filter.bab);
  }
  const qs = params.toString();
  return request(`/game/soal${qs ? `?${qs}` : ""}`);
}

export function tambahSoalBaru(payload) {
  return request("/game/soal", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function hapusSoal(id) {
  return request(`/game/soal/${id}`, {
    method: "DELETE",
  });
}

export function ambilDaftarSesi() {
  return request("/game/sesi");
}

export function buatSesiArena(payload) {
  return request("/game/sesi", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function ambilDetailSesi(pinOrId) {
  return request(`/game/sesi/${encodeURIComponent(pinOrId)}`);
}

export function bukaPetakArena(sesiId, petakIndeks) {
  return request(`/game/sesi/${sesiId}/buka-petak`, {
    method: "POST",
    body: JSON.stringify({ petakIndeks }),
  });
}

export function gantiGiliranTim(sesiId, timId = null) {
  return request(`/game/sesi/${sesiId}/ganti-giliran`, {
    method: "POST",
    body: JSON.stringify({ timId }),
  });
}

export function tutupSoalArena(sesiId) {
  return request(`/game/sesi/${sesiId}/tutup-soal`, {
    method: "POST",
  });
}

export function resetArenaSesi(sesiId) {
  return request(`/game/sesi/${sesiId}/reset-arena`, {
    method: "POST",
  });
}

export function gabungSesiSiswa(payload) {
  return request("/game/gabung", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function kirimJawabanSiswa(payload) {
  return request("/game/jawab", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function ambilRiwayatPeserta(pesertaId) {
  return request(`/game/peserta/${pesertaId}/riwayat`);
}

export function masukGuru(payload) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function setupGuru(payload) {
  return request("/auth/setup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function ambilSesiGuru(token) {
  return request("/sesi", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function ambilKelasGuru(token) {
  return request("/kelas", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function buatKelasGuru(token, payload) {
  return request("/kelas", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function ambilSiswaKelasGuru(token, kelasId) {
  return request(`/kelas/${kelasId}/siswa`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function tambahSiswaKelasGuru(token, kelasId, payload) {
  return request(`/kelas/${kelasId}/siswa`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function terbitkanKodeLoginSiswa(token, kelasId, siswaId) {
  return request(`/kelas/${kelasId}/siswa/${siswaId}/kode-login`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function masukSiswa(payload) {
  return request("/mobile/masuk", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function ambilBerandaSiswa(token) {
  return request("/mobile/beranda", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function ambilLatihanSiswa(token) {
  return request("/mobile/latihan", {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function mulaiLatihanSiswa(token, kuisId) {
  return request(`/mobile/latihan/${kuisId}/mulai`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function kirimJawabanLatihanSiswa(token, percobaanId, payload) {
  return request(`/mobile/latihan/percobaan/${percobaanId}/jawab`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function ambilHasilLatihanSiswa(token, percobaanId) {
  return request(`/mobile/latihan/percobaan/${percobaanId}/hasil`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function ambilPeringkatSiswa(token, periode = "minggu") {
  const params = new URLSearchParams({ periode });
  return request(`/mobile/peringkat?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function gabungSesiMobile(token, kodeRoom) {
  return request("/mobile/sesi/gabung", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ kodeRoom }),
  });
}
