# neduh.

[Main 2.5D](https://nicholasdewasatria.github.io/neduh/index.html) · [Main 3D](https://nicholasdewasatria.github.io/neduh/3d.html)

## After Class (3D v1.5)

Pilih **Mini Game → Badminton** atau **Basket**, atau kunjungi lapangan di dalam kota. Buka minimap, pilih filter **Olahraga** lalu pilih destinasi. Saat berjalan kaki, gunakan **Jalan ke sini**. Saat naik motor gunakan **Pasang GPS**, parkir dan turun. Ketuk **Main** di depan pintu atau tekan **E**. Keluar dari pertandingan mengembalikan pemain ke lokasi semula. Mode **Duduk di bangku** menampilkan latihan NPC.

| Tempat                                                    | Permainan                                                                                                                                                                                    |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GOR Jakal dekat Kostan Ungu, Badminton Tugu di AM Sangaji | Quick Match (7 poin), Rally Challenge (20 pukulan), Smash Challenge (5 target dalam 10 servis), Tournament (3 lawan, 5 poin per babak)                                                       |
| Lapangan UII, Street Basket Jakal                         | Free Throw (10 bola), Three Point Contest (5 posisi), Time Attack (60 detik), Around the World (5 titik dalam 12 bola), Shooting Duel (5 giliran per pemain dan hingga 3 tambahan jika seri) |

- **Badminton** · Ketuk untuk memulai dan ketuk saat indikator masuk zona hijau. Tahan lalu lepas untuk smash. Geser kiri atau kanan untuk arah, ke atas untuk lob dan ke bawah untuk drop shot. Di keyboard gunakan Spasi, S untuk smash, dan tombol panah untuk mengarahkan.
- **Basket** · Tahan layar untuk mengisi tenaga. Geser sedikit ke samping untuk mengarahkan bola dan lepaskan di hijau. Di desktop tahan Spasi dan gunakan panah kiri/kanan. Tiga tembakan beruntun meningkatkan pengali skor di luar duel.
- **Jeda** · Tekan tombol II, P, atau Esc. Ulang dan keluar lebih awal membatalkan hasil pertandingan.
- **Hadiah** · Saldo poin berlaku di Garasi dan Sports Shop. Setiap perfect smash dan perfect shot memberi 100 poin. Bonus harian masing-masing 500 poin dibayar di akhir pertandingan. Lihat rekor, prestasi dan progres harian dari menu Mini Game. Pembelian dan progres tersimpan di browser ini.
- **Sports Shop** · Pasang jersey, ganti nomor, raket, bola, sepatu, wristband atau headband. Nyalakan **Pakai saat jalan** untuk mengenakan outfit olahraga di kota. Matikan lagi untuk melihat outfit awal.

Saat bertanding, kota berhenti sementara. Lapangan memakai renderer 3D dan rig karakter yang sama. Batas HP 30 FPS, mode hemat daya 20 FPS. Jalankan `node verify-after-class.cjs` untuk menguji aturan sembilan mode, hadiah, dan setang manual.

### Kendali motor manual

Sentuh gas, rem atau geser joystick untuk mengambil alih dari Auto Ride. Gerakan horizontal jempol kurang dari 5 piksel diabaikan. Arah motor mengikuti input setang dan bertahan saat dilepas. Benturan menghentikan motor tanpa menggesernya ke samping. Mundur untuk keluar dari posisi terhalang. Auto Ride dan Midnight Racing tetap menggunakan jalur otomatis masing-masing.

## Peta kota 3D v1.3

Ketuk minimap lalu **Kota** untuk melihat pusat Jogja. Cubit untuk memperbesar peta dan melihat toko, misi serta SPBU. Pilih ikon atau nama tujuan lalu ketuk **Pasang GPS**. Saat naik motor, tersedia juga **Auto Ride**.

- Dari Tugu, lurus ke utara melewati AM Sangaji menuju Monjali. Untuk ke UII dan Kaliurang, belok ke timur lewat Sudirman, lalu ke utara melalui Terban dan Kentungan.
- Coba rute alternatif lewat Sagan, Colombo, Gejayan dan Condongcatur. Jalan Solo membawa pemain ke Prambanan di timur.
- Ke selatan, lewati Stasiun Tugu, Malioboro dan Titik Nol KM. Dari Alun-alun Utara, pilih jalan di sisi barat atau timur Keraton untuk ke Alun-alun Kidul. Monas ada di cabang bonus sebelah barat.

Peta game memadatkan jarak dan menyederhanakan simpang. Rujukan kawasan meliputi [peta Terban dan Sagan](https://jdih.jogjakota.go.id/asset/naskah/2020pw3405139.pdf#page=7), [Prambanan](https://prambanan.slemankab.go.id/candi-prambanan/) dan [Alun-alun Utara](https://sonobudoyo.jogjaprov.go.id/id/tulisan/read/alun-alun-utara-lapangan-pasir--beringin--dan-jejak-sejarah-di-depan-keraton).

## Midnight Racing dan Garasi (3D v1.4)

Masuk **Garasi** dari menu awal atau layar hasil balapan. Pilih motor, geser preview untuk memutarnya, lalu ketuk **Beli** dan konfirmasi. Item yang sudah dibeli bisa dipasang kembali gratis. Koleksi, saldo, prestasi dan rekor tersimpan di browser perangkat ini. Menghapus data situs juga menghapus progres.

| Motor       |       Harga | Karakter                    |
| ----------- | ----------: | --------------------------- |
| EDAN        |      Gratis | Seimbang, bisa dimodifikasi |
| Beat Street | 10.000 poin | Lincah                      |
| Aerox       | 20.000 poin | Akselerasi cepat            |
| XSR 155     | 50.000 poin | Retro dan stabil            |

Tab **Modifikasi** khusus EDAN. Coba cat, livery, velg, lampu, spion, knalpot dan neon. Memasang part mengaktifkan EDAN. **Standar pabrik** mengembalikan tampilan awal dan mempertahankan semua pembelian. Motor yang dipilih bisa dipakai di Motoran Santai, berkendara manual dan mini game. Batas normal 60 km/jam. Nitro khusus balapan bisa mencapai 85 km/jam.

Poin Sprint lama otomatis menjadi saldo. Race XP awal setara seperlima poin karier lama dengan jaminan level lama tetap terbuka. Belanja tidak mengurangi XP. Tab **Prestasi** menampilkan syarat dan progres. Motoran Santai tetap bebas dimainkan sejak awal.

Pilih **Mini Game → Midnight Racing**, pilih mode lalu **Mulai balapan**. Semua mode berbagi saldo dengan rekor terpisah.

| Mode               | Rute                                                                       |        Gerbang | Batas waktu |
| ------------------ | -------------------------------------------------------------------------- | -------------: | ----------: |
| Sprint Jakal       | Kentungan → UII, 2 lawan                                                   |              8 |    75 detik |
| Downhill Kaliurang | Kaliurang → Pos Pinus, 2 lawan                                             |             12 |    95 detik |
| Time Attack        | UII → Kentungan, solo melawan rekor sendiri                                |             10 |    45 detik |
| Traffic Rush       | Salip kendaraan, +150 poin atau +200 untuk near miss                       |              — |    60 detik |
| Elimination        | Posisi terakhir gugur setiap 20 detik                                      | sepanjang rute |    40 detik |
| Midnight Delivery  | Lewati tiga gerbang maksimal 35 km/jam lalu finis                          |              3 |    68 detik |
| Endless Ride       | Bertahan dengan tiga nyawa, satu hilang per benturan atau gerbang terlewat | 14 per putaran | tanpa batas |

Motor mengikuti belokan jalan. Tahan **Gas** dengan jempol kanan dan ketuk **◀ ▶** dengan jempol kiri untuk berpindah satu jalur. Di komputer, gunakan **W** untuk gas, **S** untuk rem, **A/D** untuk pindah jalur dan **P** untuk jeda.

- Ketuk **⚡** atau tekan **Spasi** saat penuh. Nitro aktif tiga detik. Gerbang memberi 10%, setiap kombo kelipatan lima memberi tambahan 25%, menyalip 5%, dan near miss 15% lagi.
- Hindari jalur merah. Perhatikan bus, mobil yang berpindah jalur, lampu kedip perbaikan jalan dan genangan. Kabut dan hujan bisa menguat. Time Attack memakai lintasan tetap. Setelah mencatat waktu di v1.4, tekan **Ghost Rider** untuk menampilkan atau menyembunyikan rekaman terbaik.
- Tiga garis di bawah petunjuk menunjukkan jalur pilihanmu. Panah emas di aspal menunjuk ke depan. Ikuti petunjuk kiri atau kanan di layar. ×2 berarti ketuk dua kali, dan ↑ Lurus berarti jalurmu sudah tepat.
- Setiap gerbang emas bernilai 250 poin. Mulai gerbang kedua berturut-turut, bonus kombo bertambah 25 poin hingga maksimal 100 poin per gerbang. Melewatkan gerbang tetap memberi 100 poin, tetapi motor melambat dan kombo terputus.
- Di Time Attack, saat melewati tiap gerbang, selisih negatif berarti lebih cepat dari rekor sendiri. Finis tepat waktu mendapat bonus posisi pertama.
- Bonus finis untuk posisi 1, 2 dan 3 masing-masing 500, 250 dan 100 poin, ditambah 5 poin per detik tersisa (dibulatkan ke atas).
- Saat waktu habis, poin gerbang tetap masuk tanpa bonus finis. Mengulang atau keluar sebelum selesai membatalkan poin putaran itu. Total poin, rekor skor dan waktu tercepat disimpan di browser perangkat ini.

Easy, Normal dan Hard mengalikan skor balapan dengan 0,85, 1 atau 1,4. Time Attack selalu memakai pengali 1. Traffic Rush memakai skor salipan tanpa bonus finis. Di Endless Ride, setiap putaran baru dimulai lagi di Kentungan dengan jalur gerbang acak dan lalu lintas lebih padat. Mode Motoran Santai tetap terpisah.

### Tantangan dan peringkat

Buka **★ Harian** untuk melihat tiga tantangan dan koleksi medali. Ketuk tugas untuk memilih mode. Tiga set tugas bergantian pada tengah malam sesuai tanggal perangkat. Hadiah dibayar sekali per tugas saat hasil balapan muncul. Selesaikan ketiga tugas untuk bonus 5.000 poin. Bonus harian tidak mengubah rekor lintasan.

XP per balapan dihitung dari skor dibagi enam dan dibulatkan, ditambah 75 XP untuk kemenangan. Peringkat dimulai dari Rookie. Cat EDAN gratis tersedia di **Garasi → Modifikasi** saat mencapai Street Rider (1.000 XP), Night Rider (3.000), Jakal Racer (7.500), Midnight King (15.000), dan Legend of Jogja (30.000).

Medali terbaik tersimpan per mode. Untuk Platinum, menangkan Sprint, Downhill, Elimination atau Time Attack tanpa benturan dan tanpa melewatkan gerbang yang dilalui. Di Traffic Rush salip 16 kendaraan. Selesaikan Delivery tanpa benturan dalam waktu kurang dari 55 detik, atau capai 2.200 meter di Endless.

Jalankan `node verify-racing.cjs` untuk menguji aturan hadiah, progres dan mode baru.

## Peta rujukan Jakal

[Buka peta interaktif](https://nicholasdewasatria.github.io/neduh/peta-jakal.html) untuk melihat koridor Kentungan, UII, Pakem, serta percabangan Gardu Pandang dan Tlogo Putri. Data jalan dan ilustrasi peta © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright). Data turunan `jakal.json` tersedia di bawah [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Jalur mengikuti contoh rute berkendara OSRM yang diproyeksikan dari 110.383348 BT dan 7.754829 LS, diperkecil 1:5 dan disederhanakan. Versi permainan memadatkan Kentungan–Besi agar kota lebih dekat ke UII. Jalur di atas Besi mempertahankan ukuran dan belokan dari peta rujukan. Posisi gerbang, lebar jalan, elevasi, lalu lintas serta dekorasi disesuaikan untuk gameplay. Peta ini bukan panduan navigasi jalan raya.

## Jakal Atas dan Kaliurang

Pilih **Naik EDAN** untuk langsung menikmati Auto Ride ke Gardu Pandang. Ambil alih dengan gas, rem, atau setir. Untuk singgah, berhenti di depan warung dan ketuk **Singgah**. Sentuh layar lagi untuk kembali. Sepuluh warung baru termasuk Bakmi Jawa, Kopi Arang dan Wedang Ronde bisa dicari lewat filter **Kuliner** di peta.

Untuk menempuh koridor penuh, ketuk layar saat berkendara lalu buka **••• → Auto Ride**, pilih **Gardu Pandang** atau **Tlogo Putri**, lalu pilih **Kentungan** sebagai titik berangkat. Jalan utama dari Kentungan sekitar 3,07 km ke Gardu Pandang dan 3,13 km ke Tlogo Putri dalam dunia game. Cabang samping hanya mencakup pendekatan simpang. Jalankan `node verify-jakal.cjs` untuk memeriksa panjang dan sambungan jalur.

Kabut menebal setelah Pakem dan menipis di dekat gardu. Mode HP membatasi permainan ke 30 FPS. Mode Hemat Daya memakai batas 20 FPS dan mematikan lapisan kabut bergerak di bahu jalan.

## SPBU di edisi 3D

Cari ikon **F** di peta dan berhentikan EDAN dekat pompa di Ring Road, Magelang, Jakal, atau Pakem. Ketuk **Isi bensin**, pilih jenis BBM dan nominal, lalu konfirmasi. Harga di papan dan menu memakai data simulasi yang sama. Toko dan toilet merupakan bagian dari dekorasi. Di Motoran Santai, bensin tetap tak terbatas.

## Suasana kota di edisi 3D

Coba **Jalan kaki di Tugu** untuk melihat siluet kota dan pantulan kendaraan. Di Malioboro, ikuti deretan lampion di bawah atap pertokoan. Berkendara ke utara melewati ruko Jakal, kampus, dan hutan pinus. Dekorasi baru mengikuti pemuatan per ruas jalan. Mode Hemat daya mengurangi jumlah pejalan kaki dan jangkauan efek.

## v1.1 Living Jogja

Jelajahi kota dengan berjalan kaki atau kendarai EDAN secara manual. Dekati bintang hijau di minimap, berhenti, lalu ketuk aksi atau tekan **E**. Ketuk saldo → **Living Jogja** untuk melihat petunjuk lokasi, progres penemuan, atau menonaktifkan kejadian. Progres disimpan di browser yang sama. Pilihan ini tidak mengubah misi utama.

- Cari kucing di teras minimarket saat hujan atau bantu pengendara memperbaiki motor di Tugu dan Jakal.
- Ikuti tiga nada di konser Malioboro pukul 20.00–23.59. Angkringan keliling buka pukul 00.00–02.59 waktu game.
- Tunggu palang di dekat stasiun. Di hutan, bantu memindahkan cabang atau ambil sisi yang terbuka.
- Setelah pukul 22.00, cari pengendara berlampu biru di Jakal Atas. Ikuti sejauh 125 m dan jaga jarak di bawah 44 m.

Satu kejadian acak dapat aktif di sekitar pemain. Motoran Santai dan Auto Ride tidak memunculkan kejadian. Intro misi dan aktivitas berwaktu juga didahulukan.

## Misi utama dan GPS di edisi 3D

Pilih **Mulai misi** untuk turun di Peron 1 Stasiun Tugu. Ketuk **Ikuti arah** untuk berjalan. Untuk perjalanan jauh, naik EDAN lalu ketuk **Auto Ride**. Ketuk **Parkir & turun** saat tiba, lalu gunakan tombol aksi atau tekan E. Ketuk judul misi untuk bantuan. Saat memotret, geser layar atau ketuk **Bidik otomatis**.

- Ketuk saldo untuk membuka ponsel, dompet, petunjuk foto, tas, misi utama dan 12 misi tambahan. Setelah delapan misi utama selesai, Free Roam membuka pengaturan waktu malam dan hujan.
- Ketuk minimap atau tekan Tab untuk memilih tujuan. Peta bisa digeser dan diperbesar. Auto Ride dari peta tersedia ketika EDAN sudah di ruas utara dan tujuan didukung.
- Saldo awal Rp1.000.000.000. EDAN mulai dengan 2,4 dari 12 liter. Berhenti di ikon F untuk mengisi bensin. Jika kehabisan, buka bantuan EDAN dari ponsel. Motoran Santai memakai bensin tanpa batas.
- Saldo, bahan bakar, koleksi dan checkpoint misi utama tersimpan di browser perangkat ini. Rute misi tambahan aktif hanya selama sesi berjalan. Reward rute yang sudah selesai tetap tersimpan.

## Jalan singkat ke kawasan kota

[Buka mode FPS](https://nicholasdewasatria.github.io/neduh/3d.html#fps), ketuk minimap atau tekan Tab, pilih **Tur jalan kaki**, lalu pilih UII Jakal, Tugu Jogja, Stasiun Tugu, atau Malioboro. Pemain berjalan otomatis ke titik pandang. Gerakkan joystick atau tekan WASD untuk mengambil alih. Gunakan buku untuk menuju interaksi tertentu.

Dari Tugu, ikuti jalan ke selatan untuk menemukan lobi Stasiun Tugu di barat dan deretan toko Malioboro di timur. Coba bangku, musisi dan andong. Ikuti Sudirman dan Terban menuju simpang Kentungan. Sekitar 690 meter setelah simpang, papan biru UII ada di kiri jalan. Belok kiri menuju bulevar kampus, selasar, dan Masjid Ulil Albab atau lanjut lurus ke Jakal Atas dan Kaliurang. Jarak antartempat dipadatkan. Stasiun Utara dengan kereta layang tetap menjadi lokasi terpisah. Sembilan kenangan baru mengikuti 33 kenangan lama.

## Peron 1 di Stasiun Tugu

Gunakan **Peta → Peron 1** atau masuk lewat lobi Stasiun Tugu. Kereta fiktif KA Neduh masuk, berhenti, membuka pintu dan berangkat lagi dalam siklus 48 detik. Lihat papan di atas jalur untuk waktu selanjutnya. Penumpang membawa koper dan turun sebelum antrean naik. Pemain tetap di peron.

- Cetak tiket di dekat lobi, lalu cap tiket di mesin hijau di belakang bangku.
- Periksa bangku paling ujung dan antarkan dompet ke loket informasi.
- Ambil teh, duduk, kirim kartu pos, dengarkan pengumuman atau sapa penumpang saat pintu terbuka.
- Atur **Pengumuman stasiun** di Pengaturan. Klip bahasa Indonesia disintesis dengan eSpeak NG dan dikemas bersama game. Suara roda mengikuti volume hujan. Hemat daya membatasi penumpang bergerak dari delapan menjadi empat.

## Malam di angkringan

Di versi 3D, buka buku kenangan lalu pilih **Angkringan** untuk berjalan otomatis. Saat tiba, pilih **Duduk di angkringan** atau tekan E. Pesan wedang jahe, kopi tubruk atau nasi kucing, lalu pilih **Lihat Tugu**. Tekan **Berdiri** atau Esc untuk kembali ke kamera sebelumnya.

Mobil dan motor melintas di simpang Tugu. Delapan pejalan kaki berpayung hadir di sekitar simpang, atau empat saat Hemat daya aktif. Di pengaturan, geser volume langkah kaki dan hujan secara terpisah. Saat bermain FPS di luar angkringan, bunyi hujan juga mencakup tetesan di payung.

## Prototipe FPS Tugu Jogja

Skala area 3D mengacu pada [tinggi Tugu 15 meter](https://dinpertaru.jogjakota.go.id/detail/index/11762). Tinggi pejalan kaki sekitar 1,64 sampai 1,76 meter tanpa payung, dengan kamera pemain setinggi 1,59 meter. Acuan [lebar ruas dari Pemkot Yogyakarta](https://jdih.jogjakota.go.id/asset/naskah/2025kw3405471.pdf) di simpang Tugu adalah 10 m ke utara, 13 m ke selatan, 16 m ke barat dan 18 m ke timur. Trotoar sekitar 3 m, posisi fasad dan tinggi bangunan merupakan perkiraan untuk permainan.

[Buka langsung di Tugu](https://nicholasdewasatria.github.io/neduh/3d.html#fps) atau pilih **Play** pada menu 3D. Untuk memulai musik jika browser membatasi autoplay, ketuk tombol musik.

- Komputer — WASD untuk jalan, seret mouse untuk melihat sekitar, Shift untuk berlari, E untuk interaksi. Tekan 0 untuk melihat kembali ke arah Tugu.
- HP — seret bagian kiri untuk berjalan dan bagian kanan untuk melihat sekitar. Kedua jari bisa dipakai bersamaan. Gunakan posisi lanskap untuk melihat sisi jalan lebih luas.
- Ketuk ikon kamera video sekali atau tekan C untuk berganti dari First Person ke Third Person, lalu Isometric, dan kembali ke First Person. Di Third Person, geser sisi kanan untuk melihat sekeliling karakter. Tahan tombol kamera untuk reset. Geser dua jari mendatar untuk memutar tampilan isometrik. Mode konser dan festival memakai kamera semula. Pilih Hemat daya di pengaturan untuk mengurangi beban grafis.

- Buka **Menu > Payung** untuk membuka atau menutup payung di ketiga sudut pandang. Pilihan tersimpan di perangkat. Saat berteduh di area beratap, payung disimpan sementara dan suara tetesan pada payung berhenti.

## EDAN dan Keliling Jogja

Pilih **Menu > EDAN** atau datangi ikon motor oranye di dekat angkringan. Ketuk **Naik EDAN** lalu pilih berkendara bebas, Santai, atau Midnight Challenge. Setiap putaran dimulai di dekat Tugu. Misi jalan kaki dijeda saat mengambil motor dan dapat dilanjutkan lewat jurnal.

- Tahan **Gas**, geser sisi kiri untuk berbelok, dan gunakan **Rem** untuk berhenti. Tahan rem saat berhenti untuk mundur. Di desktop gunakan WASD atau panah, C untuk kamera dan E untuk turun.
- Lewati 14 gerbang. Perlambat di Stasiun Tugu, Jakal Bawah dan titik pulang. Mode Santai tanpa batas waktu. Midnight Challenge berdurasi lima menit. Pilih **Turun** untuk membatalkan putaran.
- Gerbang bernilai 100 poin. Bonus paket 250 poin jika diantar dalam 55 detik atau dalam mode Santai. Kunang-kunang memberi 500 poin. Benturan mengurangi 50 poin dan putaran bersih memberi bonus 500.
- Di sisi barat Tugu saat jam permainan menunjukkan 00:00, ikuti pengendara biru ke tiga gerbang Jalan yang Hilang untuk bonus 300 poin. Kembali ke angkringan untuk menyelesaikan putaran.
- Finish membuka penyimpanan titik parkir di browser. Raih 1.500 poin untuk Jaket riding di Karakter, 2.000 untuk cat merah, putaran bersih untuk helm retro, dan ketiga gerbang rahasia untuk Midnight Purple. Lengkapi semuanya dan tamatkan tantangan waktu untuk Golden Edition. Pilih warna dan helm dari Garasi EDAN di bawah pilihan mode.
- Tanda seru, tanda tanya dan bintang di jalan atau peta membuka detail misi. Tanda centang di peta menunjukkan misi selesai.

## Mulai cepat

Pilih **Motoran Santai** di menu utama 3D untuk langsung berkendara dari Hutan Kaliurang menuju Gardu Pandang. Auto Ride memakai kecepatan Santai dan kamera Third Person. Tekan gas, rem atau arah untuk mengambil alih. Pilih **Jalan kaki di Tugu** jika ingin memulai di kota.

Saat berkendara bebas, pilih **••• → Misi** untuk melihat tujuh rute. Tutup dengan × untuk meneruskan perjalanan atau pilih satu rute untuk berangkat dari titik awal misi tersebut.

## Living Roads dan Auto Ride

Pilih **Menu → EDAN → Naik EDAN → Auto Ride**. Pilih tujuan, Santai atau Normal, dan kamera First Person atau Third Person. Tekan **Mulai Auto Ride**. Perjalanan dimulai di Tugu atau dilanjutkan jika motor sudah di ruas Jakal yang searah dan masih cukup jauh dari tujuan. EDAN melambat di tikungan dan mengikuti arus kendaraan. Motor berhenti di tujuan dan kendali kembali ke pemain.

- Geser di sisi kanan untuk melihat sekitar. Gas, rem, joystick, WASD atau panah langsung mengembalikan kendali manual. Kontrol Auto Ride mulai memudar setelah 3 detik dan hilang sepenuhnya pada detik keempat. Ketuk layar sekali untuk menampilkannya lagi tanpa menghentikan motor.
- Ketuk **•••** untuk sein, lampu jauh, klakson dan melihat belakang. Tahan **Belakang** atau B untuk melihat ke belakang. H membunyikan klakson saat audio aktif. Tekan C untuk mengganti kamera. Saat berhenti di luar misi, pilih **Sinematik** untuk memutar kamera.
- Ketika berkendara manual tanpa misi, perlambat di dekat warung atau kejadian opsional lalu ketuk tombol yang muncul. Ketuk layar untuk kembali dari tempat duduk. Foto terakhir dari fotografer malam bisa dilihat di menu EDAN. Berhenti di SPBU untuk membeli bensin sesuai kebutuhan.
- Menginap di Vila Pinus mengatur jam bebas ke 01.00. Ikuti kupu-kupu di jalan samping hutan sebelum pukul 03.00 untuk menemukan Warung Bulan.

## Ekspansi utara dan selatan (3D)

Buka **Menu → EDAN → Naik EDAN**. Pilih **Naik motor** untuk menjelajah bebas atau pilih perjalanan. Jika motor lebih dari 95 meter dari pemain, menu EDAN menawarkan untuk memanggilnya.

- **Midnight Mountain Ride** melewati 25 gerbang dari Tugu ke Jalan Magelang, UTY Jombor, Ring Road, Jakal Atas, Pakem, Telaga Putri dan Gardu Pandang. Kurangi kecepatan di UTY dan gardu. Rute lewat UTY berupa putaran. Untuk perjalanan bebas yang lebih singkat, terus ke utara melewati UII.
- **Deadline** memberi 90 detik untuk membawa flashdisk dari fotokopi ke kampus.
- **Kopi Terakhir** mengantar kopi ke Vila Pinus. Benturan, pengereman keras dan menikung kencang mengurangi isinya.
- **Di Balik Kabut** dimulai di Pos Pinus pukul 01.00 waktu game. Ikuti motor biru dan lampu di jalur samping.
- **Turun Gunung** berakhir di Tugu. Satu benturan menggagalkan perjalanan.

Lihat tujuh pencapaian, odometer dan rekor per rute di menu motor. Semuanya disimpan lokal di browser. Tombol Turun membatalkan perjalanan aktif. Mode santai dan tantangan kota lama tetap tersedia di bawah daftar perjalanan baru.

Buka peta saat berjalan kaki. Pilih nama lokasi untuk berjalan otomatis atau lihat halaman peta utara dan selatan. Di sisi selatan, lewati Titik Nol KM dan jalan di sisi Keraton menuju Alun-alun Kidul dan Parangtritis. Lokasi dan jarak dipadatkan untuk dunia fiksi Neduh. Gunakan aksi duduk di gardu, tepi telaga dan pantai untuk masuk mode idle.

Pemandangan dibagi per ruas dan dilepas saat sudah jauh. Mode sentuh membatasi permainan ke 30 FPS dan menyesuaikan resolusi internal saat FPS turun. Hemat daya membatasi ke 20 FPS dan mode idle ke 15 FPS.

## Jurnal misi

Di edisi 3D, pilih **Menu > Jurnal misi > Mulai misi**. Ikuti rute, lalu ketuk aksi atau tekan E. Ketuk petunjuk di layar untuk membuka jurnal, melanjutkan navigasi, atau menjeda misi. Progres disimpan di browser setiap selesai satu tahap.

Misi bersifat opsional. Untuk berkendara bebas, pilih **EDAN → Naik EDAN → Naik motor**. Progres dan hadiah misi lama tetap tersimpan saat misi tersebut disembunyikan.

- **Kucing Pembawa Bintang** memberi 100 tetes dan payung Pendar mint. Ikuti kucing dan pulangkan bintang.
- **Kereta 00:00** memberi 100 tetes dan payung Biru tengah malam. Periksa mesin tiket, tunggu di bangku Peron 1, lalu ambil cap saat pintu kereta biru terbuka. Waktu tengah malam hanya berlaku selama adegan di stasiun.

Pakai warna hadiah dari jurnal atau **Karakter > Payung**. Jumlah tetes dihitung dari misi yang sudah selesai, satu kali per misi.

## Karakter 3D

Buka **Menu > Karakter** saat menjelajah. Geser karakter atau gunakan tombol putar untuk melihat semua sisi. Pilih rambut dan warna kulit di **Kepala**, pakaian di **Outfit**, sepatu dan aksesori di **Detail**, serta warna kanopi di **Payung**. Preview payung tetap bisa dilihat ketika payung sedang dinonaktifkan.

**Acak** mengubah seluruh kombinasi. **Reset** mengembalikan tampilan awal. Tekan **Simpan** untuk memakai dan menyimpan satu tampilan di browser perangkat ini. Tutup dengan X atau Esc untuk membatalkan. Editor tidak tersedia saat tantangan festival berlangsung.

## Pasang Neduh dan main offline

Buka [Neduh](https://nicholasdewasatria.github.io/neduh/3d.html) saat online. Tekan **Play**, buka **Menu > Event**, lalu tunggu tulisan **Siap offline** di menu. Unduhan pertama menyimpan kedua edisi, termasuk musik bawaan, di browser ini.

- Di Chrome atau Edge, pilih **Pasang Neduh** lalu ikuti dialog pemasangan jika tersedia.
- Di iPhone atau iPad, buka dengan Safari dan pilih **Bagikan → Tambahkan ke Layar Utama**. Jika tersedia, aktifkan **Buka sebagai App Web**.
- Buka aplikasi dari ikonnya sekali saat masih online dan pastikan status **Siap offline** muncul di aplikasi sebelum memutus internet. Aplikasi membuka kota 3D lebih dulu dan beralih ke 2.5D jika WebGL 2 tidak tersedia.
- Buka kembali saat online untuk mendapat versi terbaru. Menghapus data situs juga bisa menghapus progres dan data offline. Lagu dari perangkat perlu dipilih ulang setiap sesi.

Untuk menguji PWA lokal, gunakan localhost setelah build. Membuka HTML sebagai file langsung hanya menjalankan game tanpa pemasangan. Publikasikan seluruh isi dist melalui HTTPS agar manifest, ikon, dan service worker tersedia.

## v0.6 · Bintang di tengah hujan

Di kota 3D, buka Buku Kenangan → Minimarket. Sesampainya di sana pilih **Masuk minimarket**. Pilih roti cokelat, susu stroberi atau **Bintang kaca**. Bintang mengikuti pemain saat berjalan dan tersimpan di browser jika penyimpanan diizinkan. Lewat pengaturan, nonaktifkan **Bawa Bintang kaca** atau kecilkan **Lonceng ajaib**. Pilih **Ke teras → Nikmati hujan** untuk berteduh dan melihat Tugu.

## v0.5 · Simpang Tugu Jogja

Dari Buku Kenangan pilih **Kafe Ndalem**, lalu **Masuk kafe**. Pesan kopi, pindah ke balkon, dan pilih **Nikmati hujan** untuk mengecilkan menu. **Keluar** mengembalikan kamera ke mode sebelumnya. Di sisi tenggara ada Taman Diorama dengan miniatur Golong Gilig dan Sumbu Filosofi. Gunakan jalan setapak untuk melihatnya dari dekat.

Kota ini interpretasi fiktif dengan jarak yang dipadatkan. Kafe dan angkringan menggunakan sudut pandang duduk. Lampu lalu lintas mengatur arus kendaraan di simpang. Rel berada di kawasan Stasiun Utara. Taman Selatan menggantikan area sungai sementara, dengan indeks kenangan lama tetap dipertahankan.

### Jelajahi kota 3D

Pilih **Play** di [edisi 3D](https://nicholasdewasatria.github.io/neduh/3d.html). Mode 2.5D tetap memakai peta awal.

- Ketuk nama lokasi untuk membuka peta. Minimap hanya muncul selama navigasi. Tekan Tab di komputer atau ketuk minimap, lalu pilih tujuan. Jalur biru muda menunjukkan rute otomatis. Gerak manual membatalkan rute.
- Gunakan Shift atau tarik joystick sampai tepi. Buka buku untuk memilih satu dari 52 kenangan di sepuluh distrik. Mendekatlah dan gunakan tombol aksi untuk mencatatnya. Progres diukur dari kenangan yang sudah dicatat.
- Dari Tugu menuju selatan, lewati Malioboro dan lanjutkan ke Keraton. Jalan juga menghubungkan Gang Sela, Prambanan, Stasiun Utara serta Little Tokyo. Kunjungi Pasar malam dan Panggung jalanan di Malioboro untuk masuk ke acara khusus.
- Area konser dan festival tetap berupa adegan terpisah. Kembali ke kota melalui agenda Tugu Jogja. Pagar bercahaya menandai batas peta. Bangunan di luar pagar merupakan latar.

## Edisi dan mode

Satu malam hujan di Tugu Jogja. Nikmati konser, kumpulkan cap di antara lampion, atau jalan-jalan di perempatan. Versi 2.5D memakai Canvas dan latar ilustrasi. Versi 3D memakai Three.js dan memerlukan WebGL 2.

## Cara main

- **Masuk konser** untuk menonton band di tengah hujan. Klik nama acara di kiri atas untuk berpindah tempat, kembali ke menu atau memulai tantangan.
- **Tantangan festival** memberi waktu 45 detik untuk mengumpulkan tiga cap berbeda. Dekati stan Sate, Topeng, dan Lampion lalu tekan tombol aksi. Ikon buku menyediakan rute otomatis. Waktu terus berjalan saat menu dibuka. Setiap cap memberi 100 poin. Kemenangan memberi tambahan 5 poin per detik tersisa. Jika waktu habis, pilih **Main lagi** atau **Festival santai**.
- **Festival Lampion** di agenda malam bisa dijelajahi tanpa batas waktu. Ketiga cap membuka animasi lampion. **Jelajahi Tugu** memiliki enam kenangan. Progres santai dan rekor disimpan di browser jika penyimpanan lokal diizinkan.
- Pilih **Lagu → Tambah file lagu** untuk memutar file lokal satu per satu atau sekaligus. Daftar file hanya bertahan di halaman aktif dan tidak dikirim ke server. Dua melodi bawaan dibuat oleh Web Audio. Volume hujan dan musik dapat diatur terpisah.

| Aksi        | Komputer                 | Layar sentuh                                 |
| ----------- | ------------------------ | -------------------------------------------- |
| Jalan       | WASD, panah, klik tujuan | Ketuk atau seret                             |
| Aksi        | E                        | Tombol aksi                                  |
| Buku        | J                        | Menu > Buku kenangan                         |
| Agenda      | V                        | Menu > Event                                 |
| Musik       | M dan L                  | Ikon musik                                   |
| Kamera 3D   | Q / R dan roda mouse     | Ikon kamera atau cubit sisi kanan untuk zoom |
| Santai      | I                        | Menu > Mode santai                           |
| Layar penuh | F                        | Menu > Layar penuh jika didukung             |

Saat berjalan kaki di mode 3D, UI memudar setelah 5 detik tanpa aktivitas. Saat mengendarai EDAN secara manual, kontrol tetap terlihat. Sentuh layar untuk menampilkannya lagi. Angka FPS di kanan atas diperbarui sekali per detik.

Pada HP, coba orientasi landscape untuk melihat lebih banyak area. Gunakan pengaturan hemat daya atau 2.5D bila WebGL 2 tidak tersedia.

## Menjalankan secara lokal

Gunakan Node.js 22 dan npm. Dari direktori proyek jalankan

```sh
npm ci
npm run build
npx --yes serve dist
```

Buka alamat lokal yang dicetak terminal. Hasil build juga bisa dibuka langsung dari dist/index.html atau dist/3d.html. Kedua file saling tertaut dengan path relatif dan memuat aset masing-masing secara inline.

## Publikasi

GitHub Pages memakai GitHub Actions. Push ke main menjalankan .github/workflows/deploy.yml untuk membangun dan menerbitkan dist. Untuk fork, pilih GitHub Actions di Settings → Pages.

Di Vercel, impor repo, gunakan preset Other, root direktori proyek, perintah build npm run build dan output dist. Konfigurasi ada di vercel.json. Tidak perlu variabel lingkungan.

## Struktur

- 2.5D.js dan 3D.js mengatur kontrol, audio, dan waktu.
- world.js dan stage.js membangun kota dan acara 3D. square.js mengatur penonton serta animasi 2.5D.
- events.js dan round.js mengatur agenda, playlist, dan tantangan.
- build.cjs menggabungkan modul dengan esbuild. HTML di root adalah templat.

Latar 2.5D dibuat dengan ImageGen. Lisensi Pixelify Sans dan Three.js disertakan dalam FONT-LICENSE.txt dan THREE-LICENSE.txt.
