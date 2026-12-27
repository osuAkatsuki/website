---
title: "Cara Connect"
reference_version: 828cbf345ff54b95b02092dbb826c091
---

## Cara Connect ke Akatsuki: Patcher

- Download Akatsuki Patcher [di sini](/patcher).
- Jalankan Akatsuki Patcher.
- Selamat bermain osu! di Akatsuki!

Patcher mengirimkan informasi teknis kepada kami, seperti yang dijelaskan dalam [kebijakan privasi](/doc/privacy) kami.

## Cara Connect ke Akatsuki: Shortcut Windows

- Cari aplikasi `osu!.exe` di komputermu.
- Klik kanan file `osu!.exe`, lalu pilih **Buat pintasan (Create shortcut)**.
- Klik kanan shortcut yang baru dibuat, lalu pilih **Properti (Properties)**.
- Di jendela **Properti (Properties)**, tambahkan `-devserver akatsuki.gg` di kolom **Target**.
- Klik tombol **Terapkan (Apply)** untuk menyimpan perubahan.
- Tutup jendela **Properti (Properties)**.
- Jalankan game dari shortcut tersebut.
- Selamat bermain osu! di Akatsuki!

Ada juga video tutorialnya [di sini](https://youtu.be/vN8zqgmN_kI)!

## Cara Connect ke Akatsuki: Linux 

- Buka script yang kamu pakai untuk menjalankan osu!.
- Kalau belum ada `"$@"` setelah `osu!.exe`, tambahkan. Misalnya, ubah `wine osu\!.exe` menjadi `wine osu\!.exe "$@"`.
- Saat menjalankan script, tambahkan `-devserver akatsuki.gg`. Misalnya, kalau kamu biasanya memakai `./osu.sh` untuk membuka osu!, jalankan `./osu.sh -devserver akatsuki.gg`.

Kalau kamu hanya bermain di Akatsuki, kamu bisa mengganti `"$@"` dengan `-devserver akatsuki.gg`. Dengan begitu, kamu tidak perlu mengetik alamat server setiap kali mau bermain!

## Cara Connect ke Akatsuki: macOS

### Kalau kamu menjalankan `osu!.exe` secara langsung: 
- Cari **EXE Flags** di properti file.
- Tambahkan `-devserver akatsuki.gg` ke kotak argumen.
- Simpan perubahan, lalu jalankan seperti biasa.
- Selamat bermain osu! di Akatsuki!

### Kalau kamu menjalankan `osu!.exe` lewat file bat (`execute.bat`):
- Buka **file bat** dengan editor file.
- Tambahkan `-devserver akatsuki.gg` di baris yang sama dengan start `C:\osu!\osu!.exe`.
- Simpan perubahan, lalu jalankan seperti biasa.
- Selamat bermain osu! di Akatsuki!

## Cara Kembali ke Bancho:

- Hapus perintah `-devserver akatsuki.gg` dari shortcut yang kamu pakai untuk membuka osu!.

Sebaiknya kamu punya minimal dua shortcut: satu untuk [server resmi](https://osu.ppy.sh) dan satu lagi untuk Akatsuki. Demi keamanan, kamu harus memasukkan ulang data login setiap kali berpindah server.

## Bermain Relax dengan Tablet:

- Beberapa filter tablet dilarang di mode permainan Relax kami. Sebelum bermain, cek dulu filter yang kamu pakai di daftar [filter tablet](/doc/tablet_filters) kami.

## Mengatasi Masalah:

- Kalau ada masalah, jangan ragu untuk menghubungi kami lewat [Discord](/discord) kami!
