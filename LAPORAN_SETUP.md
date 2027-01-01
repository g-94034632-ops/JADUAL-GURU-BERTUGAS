# Modul Homepage & Laporan Bertugas BARSA

Cabang ini menambah `Homepage` dan `Laporan Bertugas Harian` (17 item) kepada aplikasi GitHub Pages yang menggunakan `transport.js` untuk menghubungi Google Apps Script.

## Apa yang telah dikemas kini

- `index.html`: tab Homepage dan Laporan Bertugas Harian, 17 input seperti ditetapkan sekolah.
- `app.js`: navigasi tab, muat semula dashboard ketika login dan selepas jadual disahkan.
- `reports.js`: pengiraan status berdasarkan sejarah jadual disahkan, carian bulan, pautan isi laporan dan penghantaran laporan ke Apps Script.

## PENTING — pemasangan backend diperlukan

`transport.js` menghubungi deployment Google Apps Script sekolah yang **tidak** disimpan di GitHub. API dalam deployment tersebut belum dapat disahkan menyokong modul laporan. Jangan mengaktifkan laporan sekolah sebenar sebelum backend menyediakan dua kaedah sah:

1. `listDailyReports(authToken)` → array laporan (atau `{reports: [...]}`).
2. `saveDailyReport(authToken, report)` → status berjaya selepas data disimpan secara persisten.

Kedua-dua kaedah wajib:
- Mengesahkan token sesi yang dikeluarkan oleh `login` dalam pelayan Apps Script **pada setiap panggilan**.
- Mengehadkan akses mengikut peranan dan sekolah; tidak menerima panggilan tanpa pengesahan.
- Mengesahkan tarikh, kumpulan, nama ketua, semua medan, enum penilaian, dan saiz input di pelayan.
- Menyimpan laporan menurut kunci tarikh + kumpulan (kemas kini rekod sedia ada, bukan pendua); gunakan LockService untuk penulisan serentak.
- Menggunakan storan Google Sheets / Drive yang hanya dibuka kepada pengguna yang dibenarkan.
- Tidak meletakkan maklumat murid, kata laluan, token, atau rekod laporan dalam repo awam.

Jika endpoint belum wujud, UI akan menunjukkan amaran dan tidak akan mengesahkan status laporan atau membenarkan penghantaran.

## Status Homepage

- `Dihantar`: rekod laporan tarikh dan kumpulan ditemui dalam data server.
- `Belum dihantar`: tarikh jadual disahkan telah berlalu dan laporan belum ditemui.
- `Hari ini`: tarikh jadual disahkan bersamaan hari semasa (Asia/Kuala_Lumpur).
- `Akan datang`: jadual disahkan untuk tarikh masa depan.
- `Belum disahkan`: pelayan laporan gagal dipanggil. Status **tidak** dikira daripada andaian.

## Tindakan sebelum bergabung ke main

1. Tambah kaedah yang disebut di atas kepada backend Google Apps Script sedia ada dan kepada whitelist fungsi dalam `Bridge.html` jika ia menggunakan whitelist.
2. Deploy Apps Script **New version** menggunakan deployment ID sedia ada.
3. Uji log masuk admin dan ketua, jana/sahkan jadual, hantar laporan dan buka semula dari peranti lain.
4. Semak bahawa laporan belum dihantar muncul pada Homepage dan status bertukar selepas penghantaran.
5. Gabungkan PR apabila disahkan selamat.

Nota: Perubahan di GitHub tidak men-deploy `Code.gs` dan `Bridge.html` Apps Script secara automatik.
