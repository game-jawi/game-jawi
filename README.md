# Game Jawi — Belajar Jawi Sambil Bermain

![Game Jawi](docs/screenshot.png)

Game Jawi ialah permainan pembelajaran tulisan Jawi untuk murid sekolah rendah (Tahun 1–5), dibina mengikut sukatan KAFA dan format peperiksaan UPKK (kod 05 Jawi dan Khat). Murid menjelajah peta 20 lokasi masjid dan tempat bersejarah Islam di seluruh dunia, menjawab soalan Jawi di setiap lokasi, mengumpul syiling dan bintang, dan menghias avatar mereka di kedai.

Permainan ini percuma dan sumber terbuka (open source) — guru, ibu bapa dan sekolah boleh menggunakannya tanpa bayaran.

## Cara bermain

1. **Daftar akaun** — pilih nama pengguna, kata laluan dan nama panggilan. Kemajuan permainan disimpan dalam pelayar peranti anda (localStorage), jadi gunakan peranti dan pelayar yang sama untuk menyambung permainan.
2. **Peta** — pilih lokasi masjid mengikut tahun persekolahan (Tahun 1–5). Setiap lokasi ada kuiz Jawi; jawab dengan betul untuk dapat syiling dan bintang (maksimum 3 bintang setiap lokasi).
3. **Jenis soalan** — pilihan jawapan (MCQ), susun huruf/perkataan, dan taip jawapan dalam Jawi. Setiap jawapan disertakan penerangan supaya murid belajar daripada kesilapan.
4. **Peperiksaan UPKK** — simulasi kertas peperiksaan UPKK Jawi dengan markah penuh 70; skor terbaik anda direkodkan.
5. **Jalan-Jalan Masjid** — jelajah dewan masjid 3D dan selesaikan aktiviti adab masjid langkah demi langkah (masuk masjid, wuduk, solat dan lain-lain).
6. **Akhlak Terpuji** (baharu v1.1.0) — belajar akhlak mulia sambil membaca Jawi. Rangka akhlak mahmudah sukatan KAFA: akhlak terhadap Allah (syukur, sabar, tawakal, ikhlas, taubat, redha, takut & harap), Rasulullah (ikut sunnah, selawat, cinta Nabi), ibu bapa (taat, tolong ibu bapa, cakap lembut, doa ibu bapa), diri sendiri (jujur, amanah, disiplin, bersih, rajin, berani benar, kawal marah, malu), orang lain (tolong-menolong termasuk menolong orang tua melintas jalan, pemurah, pemaaf, adil, hormat, jaga lisan, tepati janji, kasih sayang, salam & adab), serta alam & haiwan (jaga alam, sayang haiwan, tidak membazir). Setiap sifat dipaparkan dengan nama Jawi (contoh: Sabar صبر, Jujur جوجور, Amanah امانه), maksud dan dalil ringkas. Soalan campuran: situasi harian, baca perkataan Jawi, padankan maksud, dan pilih ejaan Jawi yang betul — lebih 140 soalan. Jawapan salah boleh dicuba semula tanpa penalti; kad sifat terkumpul dalam **Koleksi Akhlak**, dan bahagian **Belajar Akhlak** menyenaraikan semua sifat untuk dibaca sebelum atau selepas bermain.
7. **Tiru Tulisan Jawi** (baharu v1.1.0) — sambung titik-titik bernombor (1→2→3) untuk menulis 37 huruf Jawi, perkataan mudah Tahun 1–2, dan perkataan akhlak; mod "Ikut Garisan" pula mengikuti garisan putus-putus tanpa nombor untuk kanak-kanak yang lebih besar. Huruf dan perkataan terbuka mengikut urutan, bintang diberi dengan mesra, dan perkataan akhlak yang berjaya ditiru ditanda "ditiru" pada kad Koleksi Akhlak.
8. **Huruf** — rujukan carta huruf Jawi beserta nama huruf.
9. **Kedai** — belanjakan syiling untuk kopiah, songkok, tudung dan baju avatar.
10. **Silibus** — ringkasan sukatan KAFA Jawi Tahun 1–5 dan pautan rujukan format UPKK.

Antara muka permainan tersedia dalam tiga bahasa: Melayu, English dan Jawi (جاوي). Kesan bunyi boleh dimatikan dengan butang bunyi.

## Ciri-ciri

- 20 lokasi: masjid terkenal dunia dan tempat bersejarah Islam (Masjid Quba, Masjid Nabawi, Masjidil Haram, Masjid Kristal dan lain-lain), setiap satu dengan fakta ringkas.
- Bank soalan mengikut sukatan KAFA Jawi Tahun 1–5 — ejaan berpandukan Pedoman Ejaan Jawi yang Disempurnakan.
- Tiga jenis soalan: pilihan jawapan, susun, dan taip jawapan.
- Simulasi peperiksaan UPKK (markah 70) dengan rekod skor terbaik.
- Dewan masjid 3D (Three.js) dengan aktiviti adab masjid interaktif.
- Mod Akhlak Terpuji: 34 sifat akhlak mahmudah dalam 6 kategori KAFA, 46 soalan situasi + 102 soalan Jawi (baca, padan maksud, ejaan), dalil ringkas berparafrasa, Koleksi Akhlak dan bahagian Belajar Akhlak — setiap sifat dengan nama Jawi.
- Mod Tiru Tulisan Jawi: sambung titik bernombor dan ikut garisan putus-putus untuk 37 huruf, 12 perkataan mudah dan 34 perkataan akhlak; kemajuan dan bintang tersimpan, perkataan akhlak yang ditiru ditanda pada Koleksi Akhlak.
- Permainan santai tanpa tekanan: tiada pemasa, tiada nyawa, jawapan salah boleh dicuba semula dengan galakan lembut, sasaran sentuh besar dan sesi pendek 1–3 minit.
- Sistem syiling, bintang, avatar dan kedai pakaian.
- Akaun pemain dengan kemajuan tersimpan (dalam pelayar, tanpa pelayan).
- Font Jawi/Arab terbina dalam permainan (Aref Ruqaa, Scheherazade New, Noto Naskh Arabic) — berfungsi tanpa internet selepas dimuat.
- Kesan bunyi Islamik (melodi Hijaz, daf dan loceng dinar) dengan pilihan senyap.
- Mesra telefon: paparan disesuaikan untuk skrin kecil dan takuk telefon.

## Cara menjalankan

### Terus main (tanpa pemasangan)

Buka fail `dist/index.html` dalam pelayar — permainan ini dibina sebagai satu fail HTML tunggal yang mengandungi semua kod, font dan gambar. Ia berfungsi daripada `file://`, GitHub Pages, atau mana-mana hos statik.

### Bangunkan daripada sumber

Prasyarat: [Bun](https://bun.sh) atau Node.js 20+.

```bash
bun install     # atau: npm install
bun run dev     # pelayan pembangunan (Vite)
bun run build   # bina dist/index.html (satu fail)
```

## Struktur projek

```
index.html          Halaman utama (titik masuk Vite)
src/
  App.tsx           Antara muka dan aliran permainan
  Masjid3D.tsx      Dewan masjid 3D (Three.js)
  game-data.ts      Lokasi, bank soalan, item kedai, aktiviti masjid
  akhlak-data.ts    Sifat akhlak, dalil dan bank soalan Akhlak Terpuji
  tiru-data.ts      Item Tiru Tulisan Jawi (huruf, perkataan, akhlak)
  i18n.ts           Teks antara muka (Melayu / English / Jawi)
  sound.ts          Kesan bunyi (Web Audio)
  api.ts            Akaun & kemajuan tempatan (localStorage)
  theme.css         Tema dan font
  assets/           Logo dan font woff2
.github/workflows/  Penerbitan automatik ke GitHub Pages
```

## Sumbangan

Sumbangan dialu-alukan — soalan Jawi baharu, pembetulan ejaan, terjemahan, atau penambahbaikan kod:

1. Fork repositori ini.
2. Buat cawangan baharu (`git checkout -b ciri/soalan-tahun-3`).
3. Buat perubahan dan pastikan `bun run build` berjaya.
4. Hantar Pull Request dengan penerangan ringkas.

Untuk soalan baharu, sila semak ejaan Jawi mengikut Pedoman Ejaan Jawi yang Disempurnakan dan nyatakan tahun sukatan (Tahun 1–5).

## Lesen

Projek ini dilesenkan di bawah [Lesen MIT](LICENSE) — bebas digunakan, diubah dan dikongsi, termasuk untuk tujuan pendidikan dan komersial, dengan syarat notis hak cipta dikekalkan.

Font yang disertakan (Aref Ruqaa, Baloo 2, Scheherazade New, Noto Naskh Arabic) adalah font sumber terbuka di bawah SIL Open Font License.

---

Dibina untuk anak-anak Malaysia belajar Jawi dengan gembira. Selamat bermain dan belajar!
