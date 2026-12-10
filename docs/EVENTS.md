# Rancangan Event Realtime (Socket.io) DOLAN

> Catatan: daftar ini adalah kontrak rancangan untuk integrasi smartboard dan aplikasi siswa. Socket.io belum dipasang di backend; saat ini sesi permainan masih menggunakan REST API di `/api/game/*`.

| Event | Arah | Isi data |
|---|---|---|
| `room:join` | HP → server | `{ kodeRoom, token }` |
| `room:player-joined` | server → smartboard | `{ nama, tim }` |
| `game:start` | smartboard → server | `{ sesiId }` |
| `question:show` | server → semua | `{ nomor, teks, opsi, durasiDetik }` (tanpa kunci) |
| `answer:submit` | HP → server | `{ soalId, opsi, waktuMs }` |
| `answer:count` | server → smartboard | `{ sudah, total }` |
| `answer:reveal` | smartboard → server | `{ soalId }` |
| `answer:result` | server → HP | `{ benar, poin, kunci, pembahasan }` |
| `leaderboard:update` | server → semua | `[{ nama, poin }]` |
| `sawah:pick` | HP kapten → server | `{ baris, kolom }` |
| `sawah:update` | server → semua | `{ petak, timGiliran }` |
| `question:next` | smartboard → server | `{}` |
| `game:end` | server → semua | `{ juara, skorAkhir }` |
