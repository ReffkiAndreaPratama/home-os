# Home OS

Satu layar untuk rumah: jam & tanggal, cuaca, perangkat IOT, notifikasi PC,
pesan keluarga, dan status semua layanan - cocok untuk TV atau tablet di ruang tamu.

## Isi layar

| Bagian | Sumber |
| --- | --- |
| Jam, tanggal | lokal (update tiap detik) |
| Rumah (lampu/relay + sensor) | IOT Hub `:8745` (`/api/data`) |
| Notifikasi PC | PC Toolbox (`/api/notifications`) |
| Layanan | cek `http://<host>:<port>/api/info` semua tool |
| Pesan keluarga | tersimpan di perangkat |
| Cuaca | Open-Meteo |

## Jalankan

Sajikan lewat server HTTP (butuh server karena fetch cuaca & API lain):

```powershell
D:\telegram-ai-bot\venv\Scripts\python.exe -m http.server 8094 --directory home-os
```

Buka `http://localhost:8094/` di PC/TV, atau dari HP.

Tombol **⚙** mengatur host PC, port PC Toolbox, dan kota cuaca.

## Sudah diuji

Di browser: jam & tanggal, cuaca Jakarta (27° Mendung + prakiraan per jam),
2 perangkat dengan toggle, sensor (Suhu Ruang 30.4 °C), 3 notifikasi dari
PC Toolbox, 2 layanan online, dan pesan keluarga tersimpan.

Catatan: PC Toolbox yang memakai PIN akan menampilkan "notifikasi terkunci" -
token tidak dikirim dari halaman ini.
