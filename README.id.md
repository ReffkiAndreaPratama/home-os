# Home OS

[![Platform: Web](https://img.shields.io/badge/platform-web-8df3ff)](https://developer.mozilla.org/id/docs/Web/HTML)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45f)](LICENSE)

Satu layar untuk rumah: jam & tanggal, cuaca, perangkat IOT, notifikasi PC,
pesan keluarga, dan status semua layanan - cocok untuk TV atau tablet di ruang tamu.

![Screenshot](docs/screenshot.png)

*English version: [README.md](README.md)*

## Isi layar

| Bagian | Sumber |
| --- | --- |
| Jam, tanggal | lokal (update tiap detik) |
| Rumah (lampu/relay + sensor) | IOT Hub `:8745` (`/api/data`) |
| Notifikasi PC | PC Toolbox (`/api/notifications`) |
| Layanan | cek `http://<host>:<port>/api/info` semua tool |
| Pesan keluarga | tersimpan di perangkat |
| Cuaca | [Open-Meteo](https://open-meteo.com/) (tanpa API key) |

## Kebutuhan

- Browser modern (TV, tablet, HP, atau PC).
- Server HTTP lokal - halaman ini butuh server karena mengambil cuaca dan API lokal.
- Opsional: [IOT Hub](https://github.com/ReffkiAndreaPratama/iot-hub) di port 8745 dan
  PC Toolbox di port 8740 dalam jaringan yang sama.

## Jalankan

Sajikan lewat server HTTP:

```powershell
python -m http.server 8094 --directory home-os
```

Buka `http://localhost:8094/` di PC/TV, atau dari HP.

## Pengaturan

Tombol **⚙** mengatur host PC, port PC Toolbox, dan kota cuaca. Nilai disimpan di
browser (localStorage).

## Data & privasi

Pengaturan dan pesan keluarga hanya tersimpan di localStorage browser pada perangkat
itu. Halaman memanggil Open-Meteo untuk cuaca dan layanan lokal yang kamu atur;
tidak ada data lain yang keluar dari jaringanmu.

## Sudah diuji

Di browser: jam & tanggal, cuaca Jakarta (27° Mendung + prakiraan per jam),
2 perangkat dengan toggle, sensor (Suhu Ruang 30.4 °C), 3 notifikasi dari
PC Toolbox, 2 layanan online, dan pesan keluarga tersimpan.

Catatan: PC Toolbox yang memakai PIN akan menampilkan "notifikasi terkunci" -
token tidak dikirim dari halaman ini.

## Lisensi

MIT - lihat [LICENSE](LICENSE).
