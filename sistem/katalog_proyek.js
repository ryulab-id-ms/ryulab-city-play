// ============================================================================
// KATALOG & INVENTARIS FILE MODULAR PROYEK (sistem/katalog_proyek.js)
// Mencatat seluruh file .js proyek secara terstruktur agar mudah diidentifikasi
// pada folder proyek maupun langsung dari panel UI 'Inventaris File Proyek'.
// ============================================================================

const KATEGORI_KATALOG_PROYEK = [
  {
    "id": "karakter",
    "label": "Karakter",
    "jumlah": 129,
    "baru": 13,
    "upgrade": 1
  },
  {
    "id": "properti",
    "label": "Properti 3D",
    "jumlah": 202,
    "baru": 78,
    "upgrade": 2
  },
  {
    "id": "bangunan",
    "label": "Bangunan & Lokasi",
    "jumlah": 30,
    "baru": 1,
    "upgrade": 19
  },
  {
    "id": "animasi",
    "label": "Animasi & Pose",
    "jumlah": 89,
    "baru": 50,
    "upgrade": 7
  },
  {
    "id": "sistem",
    "label": "Sistem & Skenario",
    "jumlah": 72,
    "baru": 37,
    "upgrade": 12
  },
  {
    "id": "dunia",
    "label": "Dunia, Terrain & Jalan",
    "jumlah": 39,
    "baru": 0,
    "upgrade": 1
  },
  {
    "id": "face_rig",
    "label": "Face Rig & Mimik",
    "jumlah": 39,
    "baru": 0,
    "upgrade": 0
  },
  {
    "id": "gaya_rambut",
    "label": "Gaya Rambut",
    "jumlah": 3,
    "baru": 0,
    "upgrade": 0
  },
  {
    "id": "kamera",
    "label": "Kamera & POV",
    "jumlah": 3,
    "baru": 0,
    "upgrade": 0
  }
];

const PETA_FILE_PROPERTI = {
  "bedenganSayur": "properti/alam/bedengan_sayur.js",
  "bungaLiar": "properti/alam/bunga_liar.js",
  "daunEcengGondok": "properti/alam/daun_eceng_gondok.js",
  "daunTeratai": "properti/alam/daun_teratai.js",
  "gelembungAir": "properti/alam/gelembung_air.js",
  "kambingTernak": "properti/alam/kambing_ternak.js",
  "padiSawah": "properti/alam/padi_sawah.js",
  "pohonJalan": "properti/alam/pohon_jalan.js",
  "pohonKamboja": "properti/alam/pohon_kamboja.js",
  "pohonKelapa": "properti/alam/pohon_kelapa.js",
  "rumputPinggirDanau": "properti/alam/rumput_pinggir_danau.js",
  "sapiTernak": "properti/alam/sapi_ternak.js",
  "tanamanJagung": "properti/alam/tanaman_jagung.js",
  "tanamanJalan": "properti/alam/tanaman_jalan.js",
  "anggur": "properti/buah/anggur.js",
  "apel": "properti/buah/apel.js",
  "buah": "properti/buah/buah.js",
  "jeruk": "properti/buah/jeruk.js",
  "melon": "properti/buah/melon.js",
  "pisang": "properti/buah/pisang.js",
  "semangka": "properti/buah/semangka.js",
  "alatCukur": "properti/elektronik/alat_cukur.js",
  "barberPole": "properti/elektronik/barber_pole.js",
  "colokanListrik": "properti/elektronik/colokan_listrik.js",
  "komputer": "properti/elektronik/komputer.js",
  "lampuLaluLintas": "properti/elektronik/lampu_lalu_lintas.js",
  "lampuRuangan": "properti/elektronik/lampu_ruangan.js",
  "monitorMedis": "properti/elektronik/monitor_medis.js",
  "palangParkir": "properti/elektronik/palang_parkir.js",
  "showcasePendingin": "properti/elektronik/showcase_pendingin.js",
  "smartphone": "properti/elektronik/smartphone.js",
  "tiangLampu": "properti/elektronik/tiang_lampu.js",
  "alatPeriksa": "properti/fasilitas/alat_periksa.js",
  "api": "properti/fasilitas/api.js",
  "apiUnggun": "properti/fasilitas/api_unggun.js",
  "ayunanTaman": "properti/fasilitas/ayunan_taman.js",
  "bangkuTaman": "properti/fasilitas/bangku_taman.js",
  "bankRambut": "properti/fasilitas/bank_rambut.js",
  "batangDuduk": "properti/fasilitas/batang_duduk.js",
  "batuNisan": "properti/fasilitas/batu_nisan.js",
  "batuUnggun": "properti/fasilitas/batu_unggun.js",
  "bedugMasjid": "properti/fasilitas/bedug_masjid.js",
  "benderaKuning": "properti/fasilitas/bendera_kuning.js",
  "blankar": "properti/fasilitas/blankar.js",
  "borgol": "properti/fasilitas/borgol.js",
  "gawangBola": "properti/fasilitas/gawang_bola.js",
  "gazeboTaman": "properti/fasilitas/gazebo_taman.js",
  "gubukPanen": "properti/fasilitas/gubuk_panen.js",
  "halamanParkir": "properti/fasilitas/halaman_parkir.js",
  "hiasanDinding": "properti/fasilitas/hiasan_dinding.js",
  "hidranAir": "properti/fasilitas/hidran_air.js",
  "jembatanPenyeberangan": "properti/fasilitas/jembatan_penyeberangan.js",
  "jenazahKafan": "properti/fasilitas/jenazah_kafan.js",
  "joranPancing": "properti/fasilitas/joran_pancing.js",
  "jungkatJungkit": "properti/fasilitas/jungkat_jungkit.js",
  "kainKerandaHijau": "properti/fasilitas/kain_keranda_hijau.js",
  "kandangTernak": "properti/fasilitas/kandang_ternak.js",
  "karanganBungaDuka": "properti/fasilitas/karangan_bunga_duka.js",
  "kerandaJenazah": "properti/fasilitas/keranda_jenazah.js",
  "kerucutParkir": "properti/fasilitas/kerucut_parkir.js",
  "koja": "properti/fasilitas/koja.js",
  "komidiPutar": "properti/fasilitas/komidi_putar.js",
  "kompresorAngin": "properti/fasilitas/kompresor_angin.js",
  "kursiPelayat": "properti/fasilitas/kursi_pelayat.js",
  "lampuStadion": "properti/fasilitas/lampu_stadion.js",
  "lemariMedis": "properti/fasilitas/lemari_medis.js",
  "lemariPendinginJenazah": "properti/fasilitas/lemari_pendingin_jenazah.js",
  "lokerPetugas": "properti/fasilitas/loker_petugas.js",
  "lubangKuburan": "properti/fasilitas/lubang_kuburan.js",
  "mejaCheckin": "properti/fasilitas/meja_checkin.js",
  "mejaJenazah": "properti/fasilitas/meja_jenazah.js",
  "mejaKomando": "properti/fasilitas/meja_komando.js",
  "mejaMandikanJenazah": "properti/fasilitas/meja_mandikan_jenazah.js",
  "menaraPantauSar": "properti/fasilitas/menara_pantau_sar.js",
  "menaraPenjagaPantai": "properti/fasilitas/menara_penjaga_pantai.js",
  "mesinKonveyor": "properti/fasilitas/mesin_konveyor.js",
  "mimbarMasjid": "properti/fasilitas/mimbar_masjid.js",
  "nisanUkiran": "properti/fasilitas/nisan_ukiran.js",
  "papanAntrianServis": "properti/fasilitas/papan_antrian_servis.js",
  "papanLiangLahat": "properti/fasilitas/papan_liang_lahat.js",
  "papanSelancar": "properti/fasilitas/papan_selancar.js",
  "papanSkor": "properti/fasilitas/papan_skor.js",
  "parkiranBarbershop": "properti/fasilitas/parkiran_barbershop.js",
  "payungPantai": "properti/fasilitas/payung_pantai.js",
  "pembatasJalan": "properti/fasilitas/pembatas_jalan.js",
  "perancahBangunan": "properti/fasilitas/perancah_bangunan.js",
  "perosotanTaman": "properti/fasilitas/perosotan_taman.js",
  "plangJalan": "properti/fasilitas/plang_jalan.js",
  "posterRambut": "properti/fasilitas/poster_rambut.js",
  "puingKebakaran": "properti/fasilitas/puing_kebakaran.js",
  "rakPalet": "properti/fasilitas/rak_palet.js",
  "rakPeralatanSar": "properti/fasilitas/rak_peralatan_sar.js",
  "rakSelangDamkar": "properti/fasilitas/rak_selang_damkar.js",
  "rambuPakuBahaya": "properti/fasilitas/rambu_paku_bahaya.js",
  "rambuParkir": "properti/fasilitas/rambu_parkir.js",
  "rangkaianBungaKeranda": "properti/fasilitas/rangkaian_bunga_keranda.js",
  "sajadah": "properti/fasilitas/sajadah.js",
  "saungSawah": "properti/fasilitas/saung_sawah.js",
  "selPenjara": "properti/fasilitas/sel_penjara.js",
  "siloIndustri": "properti/fasilitas/silo_industri.js",
  "tabungApar": "properti/fasilitas/tabung_apar.js",
  "taburanBungaMakam": "properti/fasilitas/taburan_bunga_makam.js",
  "tanduMedis": "properti/fasilitas/tandu_medis.js",
  "tempatSampah": "properti/fasilitas/tempat_sampah.js",
  "tempatWudhu": "properti/fasilitas/tempat_wudhu.js",
  "tenda": "properti/fasilitas/tenda.js",
  "tendaDuka": "properti/fasilitas/tenda_duka.js",
  "tikarPayungMancing": "properti/fasilitas/tikar_payung_mancing.js",
  "tribunPenonton": "properti/fasilitas/tribun_penonton.js",
  "trotoarJalan": "properti/fasilitas/trotoar_jalan.js",
  "tumpukanRambut": "properti/fasilitas/tumpukan_rambut.js",
  "tumpukanSemenBata": "properti/fasilitas/tumpukan_semen_bata.js",
  "xrayBagasi": "properti/fasilitas/xray_bagasi.js",
  "zebraCross": "properti/fasilitas/zebra_cross.js",
  "mobilAmbulan": "properti/kendaraan/mobil_ambulan.js",
  "mobilJenazah": "properti/kendaraan/mobil_jenazah.js",
  "mobilMolen": "properti/kendaraan/mobil_molen.js",
  "mobilParkir": "properti/kendaraan/mobil_parkir.js",
  "mobilPemadam": "properti/kendaraan/mobil_pemadam.js",
  "mobilPolisi": "properti/kendaraan/mobil_polisi.js",
  "mobilPolisiLaluLintas": "properti/kendaraan/mobil_polisi_lalulintas.js",
  "motorHansip": "properti/kendaraan/motor_hansip.js",
  "motorParkir": "properti/kendaraan/motor_parkir.js",
  "perahuSar": "properti/kendaraan/perahu_sar.js",
  "pesawatTerbang": "properti/kendaraan/pesawat_terbang.js",
  "skuterMatic": "properti/kendaraan/skuter_matic.js",
  "ayamPotong": "properti/pasar/ayam_potong.js",
  "berasKarung": "properti/pasar/beras_karung.js",
  "ikanSegar": "properti/pasar/ikan_segar.js",
  "kelapaSegar": "properti/pasar/kelapa_segar.js",
  "sayuranSegar": "properti/pasar/sayuran_segar.js",
  "tahuTempe": "properti/pasar/tahu_tempe.js",
  "telurTray": "properti/pasar/telur_tray.js",
  "timbanganPasar": "properti/pasar/timbangan_pasar.js",
  "alatPressTambal": "properti/peralatan/alat_press_tambal.js",
  "banDalamBocor": "properti/peralatan/ban_dalam_bocor.js",
  "benderaKuningTangan": "properti/peralatan/bendera_kuning_tangan.js",
  "bukuSpidol": "properti/peralatan/buku_spidol.js",
  "cangkul": "properti/peralatan/cangkul.js",
  "clipboardMedis": "properti/peralatan/clipboard_medis.js",
  "corongOli": "properti/peralatan/corong_oli.js",
  "dongkrakMobil": "properti/peralatan/dongkrak_mobil.js",
  "emberGayungJenazah": "properti/peralatan/ember_gayung_jenazah.js",
  "kacamataHitamDuka": "properti/peralatan/kacamata_hitam_duka.js",
  "kardusLogistik": "properti/peralatan/kardus_logistik.js",
  "keranjangBungaTabur": "properti/peralatan/keranjang_bunga_tabur.js",
  "keranjangTeh": "properti/peralatan/keranjang_teh.js",
  "kuasCatRoll": "properti/peralatan/kuas_cat_roll.js",
  "kunciPas": "properti/peralatan/kunci_pas.js",
  "mejaGambarProyek": "properti/peralatan/meja_gambar_proyek.js",
  "nampanKopi": "properti/peralatan/nampan_kopi.js",
  "nozzleBbm": "properti/peralatan/nozzle_bbm.js",
  "pahatNisan": "properti/peralatan/pahat_nisan.js",
  "paluTambal": "properti/peralatan/palu_tambal.js",
  "paluTukang": "properti/peralatan/palu_tukang.js",
  "payungHitam": "properti/peralatan/payung_hitam.js",
  "radioHt": "properti/peralatan/radio_ht.js",
  "ranjauPaku": "properti/peralatan/ranjau_paku.js",
  "sapuLidi": "properti/peralatan/sapu_lidi.js",
  "scannerKasir": "properti/peralatan/scanner_kasir.js",
  "sekopKubur": "properti/peralatan/sekop_kubur.js",
  "selangDamkar": "properti/peralatan/selang_damkar.js",
  "selangHisapAir": "properti/peralatan/selang_hisap_air.js",
  "stikParkir": "properti/peralatan/stik_parkir.js",
  "tasBelanja": "properti/peralatan/tas_belanja.js",
  "teropong": "properti/peralatan/teropong.js",
  "tongkatPendaki": "properti/peralatan/tongkat_pendaki.js",
  "cangkirKopi": "properti/rumah_tangga/cangkir_kopi.js",
  "kemoceng": "properti/rumah_tangga/kemoceng.js",
  "keranjang": "properti/rumah_tangga/keranjang.js",
  "kursiCukur": "properti/rumah_tangga/kursi_cukur.js",
  "kursiStandby": "properti/rumah_tangga/kursi_standby.js",
  "kursiTunggu": "properti/rumah_tangga/kursi_tunggu.js",
  "majalah": "properti/rumah_tangga/majalah.js",
  "mejaKasir": "properti/rumah_tangga/meja.js",
  "mejaPolisi": "properti/rumah_tangga/meja_polisi.js",
  "mejaResepsionis": "properti/rumah_tangga/meja_resepsionis.js",
  "penandaHarga": "properti/rumah_tangga/penanda_harga.js",
  "potTanaman": "properti/rumah_tangga/pot_tanaman.js",
  "rakGondola": "properti/rumah_tangga/rak_gondola.js",
  "rakSepatuMasjid": "properti/rumah_tangga/rak_sepatu_masjid.js",
  "ranjangPasien": "properti/rumah_tangga/ranjang_pasien.js",
  "sapuBarbershop": "properti/rumah_tangga/sapu_barbershop.js",
  "showcaseBuah": "properti/rumah_tangga/showcase_buah.js",
  "troli": "properti/rumah_tangga/troli.js",
  "botol": "properti/snack/botol.js",
  "cokelat": "properti/snack/cokelat.js",
  "kaleng": "properti/snack/kaleng.js",
  "kotakSusu": "properti/snack/kotak_susu.js",
  "roti": "properti/snack/roti.js",
  "snack": "properti/snack/snack.js",
  "snackTabung": "properti/snack/snack_tabung.js",
  "wafer": "properti/snack/wafer.js"
};

const DAFTAR_FILE_PROYEK = [
  {
    "path": "karakter/anak.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/bodyguard.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_bu_wati.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_kakek_maman.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_kang_ujang.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_mas_arif.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_mas_bagas.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_mas_rizky.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_mbak_nisa.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_pak_bambang.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_pak_herman.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/danau/pemancing_danau_pak_jono.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/dokter.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/guru.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/haji.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hansip.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/banaspati.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/genderewo.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/hantu_suster_ngesot.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/kuntilanak.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/kuyang.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/lampor.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/pocong.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/sundelbolong.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/tengkorak.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/hantu/tuyul.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/ibu.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/ibu_warung.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/jamaah.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/kakek.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/karakter.js",
    "kategori": "karakter",
    "status": "upgrade"
  },
  {
    "path": "karakter/karakter_boss_raden.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/kasir.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/kepala_sekolah.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/mahasiswi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/marbot.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/montir_mobil.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/montir_motor.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/muadzin.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_adit.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_alya.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_bayu.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_citra.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_dani.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_elsa.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_farhan.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_hana.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_ilham.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_intan.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_kevin.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_kirana.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_lukman.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_melati.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_naufal.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_putri.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_rendi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_salma.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_tegar.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/murid/murid_zahra.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/nenek.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pak_rt.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_agus.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_bimo.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_caca.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_dewi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_kakek_hasan.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_maya.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_nenek_murni.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_rafi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berenang_tono.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_andi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_budi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_dika.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_fajar.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_kakek_darma.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_kakek_slamet.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_lala.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_nenek_sari.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_rina.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/pengunjung_pantai_berjemur_sinta.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/penjaga_pantai_bang_dimas.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/penjaga_pantai_pak_teguh.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/peselancar_bintang.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/peselancar_gita.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/peselancar_raka.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pantai/peselancar_vina.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang_ayam.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang_beras_telur.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang_ikan.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang_kelapa.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang_sayur_buah.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pedagang_tahu_tempe.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pegawai_pom_bensin.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pekerja_pabrik.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/pemadam.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pemetik_teh.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pemuda.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pemudi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pendaki.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/pengurus_jenazah.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/penjaga_makam.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/penjaga_pantai.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/penjahat.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/perawat.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/peselancar.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/petani.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/petugas_bandara.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/pilot.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/polisi.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/polisi_lalulintas.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/receptionist.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/resepsionis.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/resepsionis_bengkel.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/security.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/supir_ambulan.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/supir_damkar.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/supir_jenazah.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/tim_medis.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/tim_sar.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/tokoh.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/tukang_bangunan.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/tukang_gali_kubur.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/tukang_parkir.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/tukang_tambalban.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/tukang_ukir_nisan.js",
    "kategori": "karakter",
    "status": "baru"
  },
  {
    "path": "karakter/tukangcukur.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "karakter/ustadz.js",
    "kategori": "karakter",
    "status": "stabil"
  },
  {
    "path": "properti/alam/bedengan_sayur.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/bunga_liar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/daun_eceng_gondok.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/daun_teratai.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/gelembung_air.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/kambing_ternak.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/padi_sawah.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/pohon_jalan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/pohon_kamboja.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/pohon_kelapa.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/rumput_pinggir_danau.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/sapi_ternak.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/tanaman_jagung.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/alam/tanaman_jalan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/anggur.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/apel.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/buah.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/jeruk.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/melon.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/pisang.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/buah/semangka.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/alat_cukur.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/barber_pole.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/colokan_listrik.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/komputer.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/lampu_lalu_lintas.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/lampu_ruangan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/monitor_medis.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/palang_parkir.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/showcase_pendingin.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/smartphone.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/elektronik/tiang_lampu.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/alat_periksa.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/api.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/api_unggun.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/ayunan_taman.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/bangku_taman.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/bank_rambut.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/batang_duduk.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/batu_nisan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/batu_unggun.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/bedug_masjid.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/bendera_kuning.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/blankar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/borgol.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/gawang_bola.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/gazebo_taman.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/gubuk_panen.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/halaman_parkir.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/hiasan_dinding.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/hidran_air.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/jembatan_penyeberangan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/jenazah_kafan.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/joran_pancing.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/jungkat_jungkit.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/kain_keranda_hijau.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/kandang_ternak.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/karangan_bunga_duka.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/keranda_jenazah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/kerucut_parkir.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/koja.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/komidi_putar.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/kompresor_angin.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/kursi_pelayat.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/lampu_stadion.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/lemari_medis.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/lemari_pendingin_jenazah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/loker_petugas.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/lubang_kuburan.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/meja_checkin.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/meja_jenazah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/meja_komando.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/meja_mandikan_jenazah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/menara_pantau_sar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/menara_penjaga_pantai.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/mesin_konveyor.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/mimbar_masjid.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/nisan_ukiran.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/papan_antrian_servis.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/papan_liang_lahat.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/papan_selancar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/papan_skor.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/parkiran_barbershop.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/payung_pantai.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/pembatas_jalan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/perancah_bangunan.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/perosotan_taman.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/plang_jalan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/poster_rambut.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/puing_kebakaran.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/rak_palet.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/rak_peralatan_sar.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/rak_selang_damkar.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/rambu_paku_bahaya.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/rambu_parkir.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/rangkaian_bunga_keranda.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/sajadah.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/saung_sawah.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/sel_penjara.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/silo_industri.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/tabung_apar.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/taburan_bunga_makam.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/tandu_medis.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/tempat_sampah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/tempat_wudhu.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/tenda.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/tenda_duka.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/tikar_payung_mancing.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/tribun_penonton.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/trotoar_jalan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/tumpukan_rambut.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/tumpukan_semen_bata.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/fasilitas/xray_bagasi.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/fasilitas/zebra_cross.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_bawal.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_lele.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_mas_biasa.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_mas_orange.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_nila.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_nilem.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/ikan/ikan_patin.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/mobil_ambulan.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/mobil_jenazah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/kendaraan/mobil_molen.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/mobil_parkir.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/mobil_pemadam.js",
    "kategori": "properti",
    "status": "upgrade"
  },
  {
    "path": "properti/kendaraan/mobil_polisi.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/mobil_polisi_lalulintas.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/motor_hansip.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/motor_parkir.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/perahu_sar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/kendaraan/pesawat_terbang.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/kendaraan/skuter_matic.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/ayam_potong.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/beras_karung.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/ikan_segar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/kelapa_segar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/sayuran_segar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/tahu_tempe.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/telur_tray.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/pasar/timbangan_pasar.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/peralatan/alat_press_tambal.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/ban_dalam_bocor.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/bendera_kuning_tangan.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/buku_spidol.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/cangkul.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/clipboard_medis.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/corong_oli.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/dongkrak_mobil.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/ember_gayung_jenazah.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/kacamata_hitam_duka.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/kardus_logistik.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/keranjang_bunga_tabur.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/keranjang_teh.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/kuas_cat_roll.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/kunci_pas.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/meja_gambar_proyek.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/nampan_kopi.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/nozzle_bbm.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/pahat_nisan.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/palu_tambal.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/palu_tukang.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/payung_hitam.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/radio_ht.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/ranjau_paku.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/sapu_lidi.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/scanner_kasir.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/sekop_kubur.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/selang_damkar.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/selang_hisap_air.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/stik_parkir.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/tas_belanja.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/teropong.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/peralatan/tongkat_pendaki.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/properti.js",
    "kategori": "properti",
    "status": "upgrade"
  },
  {
    "path": "properti/rumah_tangga/cangkir_kopi.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/kemoceng.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/keranjang.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/kursi_cukur.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/kursi_standby.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/kursi_tunggu.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/majalah.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/meja.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/meja_polisi.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/meja_resepsionis.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/penanda_harga.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/pot_tanaman.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/rak_gondola.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/rak_sepatu_masjid.js",
    "kategori": "properti",
    "status": "baru"
  },
  {
    "path": "properti/rumah_tangga/ranjang_pasien.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/sapu_barbershop.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/showcase_buah.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/rumah_tangga/troli.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/botol.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/cokelat.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/kaleng.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/kotak_susu.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/roti.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/snack.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/snack_tabung.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "properti/snack/wafer.js",
    "kategori": "properti",
    "status": "stabil"
  },
  {
    "path": "bangunan/bandara.js",
    "kategori": "bangunan",
    "status": "baru"
  },
  {
    "path": "bangunan/bangunan.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/barbershop.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/bengkel_mobil.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/bengkel_motor.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/danau_pemancingan.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/hutan_keramat.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/kantor_polisi.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/kantor_tukang_bangunan.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/kebun_jagung.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/lapangan.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/masjid.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pabrik.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pantai.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pasar.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/pemadam_kebakaran.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pemakaman.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/perumahan.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/peternakan.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pom_bensin.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pos_ronda.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/pos_sar.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/pusat_kota.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/rumah_sakit.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/sawah_kebun_sayur.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/sekolah.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/supermarket.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "bangunan/taman_bermain.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/tambal_ban.js",
    "kategori": "bangunan",
    "status": "upgrade"
  },
  {
    "path": "bangunan/warung.js",
    "kategori": "bangunan",
    "status": "stabil"
  },
  {
    "path": "animasi/aksi.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/aktivitas/bayar_kasir.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/belanja_tawar.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/beri_pakan_ternak.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/bermain_taman.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/cek_rekam_medis.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/dzikir_duduk.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/hangatkan_tangan_api.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/hormat_upacara.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/kerja_logistik.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/lapor_radio_ht.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/lindungi_hujan.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/menulis_papan.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/menyapu_makam.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/ngobrol_santai.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/olahraga_jogging.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/pilih_barang_rak.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/sajikan_pesanan.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/senam_peregangan.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/siaga_barber.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/siaga_medis.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/tausiah_imam.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/aktivitas/ziarah_doa.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/angkut_kendaraan.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/animasi.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/animasi_ikan.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/animasi_memancingikan.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/bengkel/daftar_resepsionis.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/bengkel/layani_antrian_bengkel.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/bengkel/perbaiki_mobil_kap.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/bengkel/perbaiki_mobil_kolong.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/bengkel/perbaiki_motor_mesin.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/berenang.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/calling.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/cukur.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/diam.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/duduk.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/evakuasi.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/banaspati.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/genderewo.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/hantu_suster_ngesot.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/kuntilanak.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/kuyang.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/lampor.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/pocong.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/sundelbolong.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/tengkorak.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/hantu/tuyul.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/jalan.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/jatuh.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/jongkok.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/kebakaran/panik_kebakaran.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/kebakaran/renovasi_bangunan.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/kebakaran/sedot_air_damkar.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/kebakaran/semprot_api_damkar.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/kendaraan.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/lambai.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/lari.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/lompat.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/masjid.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/memancing.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/ngopi.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/pantai.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/parkir/atur_parkir.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/gali_kubur.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/gotong_keranda.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/kafani_jenazah.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/kibar_bendera_kuning.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/mandikan_jenazah.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/menangis_duka.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/menenangkan_duka.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/pegang_payung_hitam.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/sholat_jenazah.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/tabur_bunga.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/pemakaman/ukir_nisan.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/perawatan.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/polisi.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/pose.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/profesi.js",
    "kategori": "animasi",
    "status": "upgrade"
  },
  {
    "path": "animasi/smartphone_anim.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/spbu/antri_bensin.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/spbu/bayar_bensin.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/spbu/buka_tangki_bensin.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/spbu/isi_bensin_nozzle.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/strike_fish.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "animasi/tambal_ban/dorong_motor_bocor.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/tambal_ban/tambal_ban_detail.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/tambal_ban/tebar_paku.js",
    "kategori": "animasi",
    "status": "baru"
  },
  {
    "path": "animasi/tiarap.js",
    "kategori": "animasi",
    "status": "stabil"
  },
  {
    "path": "sistem/ai.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/ai_autofix.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/aktivitas_npc.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/alam_aktor.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/aturan_ikan.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/barbershop.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/bengkel_mobil.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/bengkel_motor.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/constraints.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/controller.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/cuaca.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/danau.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/evakuasi_kebakaran.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/hantu.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/katalog_proyek.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/kebakaran.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/kendaraan_kru.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/kolisi.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/lift.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/lighting.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/lod.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/masjid.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/medis.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/outfit_duka.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/pantai.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/particle.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/pemakaman.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/pertarungan.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/phisics_ikan.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/phisics_koja.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/physics.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/polisi_lalulintas.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/proporsi.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/render_optimasi.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/role.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/sensor.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/skenario.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/skenario/bandara.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/bengkel_mobil_antrian.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/bengkel_motor_antrian.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/damkar_sar.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/evakuasi_kebakaran.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/kebakaran_dan_renovasi.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/masjid.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/otomotif_spbu.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/pabrik_makam.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/pemakaman_lengkap.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/pertanian_alam.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/ranjau_paku_tambal_ban.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/rekreasi_mistis.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/ryulab_tower.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/sekolah.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/siklus_waktu_langit.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/spbu_antrian.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/supermarket.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/tukang_parkir.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/skenario/warung_kopi.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/smartphone_controller_web.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/spbu.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/status.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/tambal_ban.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/traffic.js",
    "kategori": "sistem",
    "status": "upgrade"
  },
  {
    "path": "sistem/tukang_bangunan.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/tukang_parkir.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/vfx.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/vfx/vfx_kebakaran.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/vfx/vfx_kendaraan_rusak.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/vfx/vfx_pemakaman.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/vfx/vfx_renovasi.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/vfx/vfx_semprot_air.js",
    "kategori": "sistem",
    "status": "baru"
  },
  {
    "path": "sistem/vfx_ikan_berenang.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "sistem/waktu.js",
    "kategori": "sistem",
    "status": "stabil"
  },
  {
    "path": "dunia/alam.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/awan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/bentuk_jalan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/bulan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/dasar_pondasi.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/daun.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/dunia.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_bandara.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_pasar.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_pemakaman.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_perumahan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_pos_sar.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_selatan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_tengah.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_timur.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_utama.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/raya_utara.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_air_terjun.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_danau.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_hutan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_hutan_keramat.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_kebun_jagung.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_kebun_teh.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_konstruksi.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_masjid.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_pantai.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_pemadam.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_peternakan.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_pos_ronda.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/setapak_sawah.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan/tol_utara.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan_raya.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalan_setapak.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/jalur.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/matahari.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/peta.js",
    "kategori": "dunia",
    "status": "upgrade"
  },
  {
    "path": "dunia/pohon.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "dunia/terrain.js",
    "kategori": "dunia",
    "status": "stabil"
  },
  {
    "path": "face_rig/antusias.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/bahagia.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/bicara_marah.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/bingung.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/cemas.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/curiga.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/face_rig.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/jijik.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/kaget.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/kecewa.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/kelopak_kedip.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/lelah.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/licik_manipulatif.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/marah.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/menahan_tangis.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/menangis.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/meremehkan.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/meringis.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/mulut_bicara.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/murka_geram.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/murung.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/netral.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/ngantuk.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/panik.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/pingsan.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/putus_asa.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/sedih.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/senang.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/senyum.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/stoik_tegas.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/syok_dingin.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/takut.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/terharu.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/tersipu_malu.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/tertawa.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/tewas.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/tidur.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/wajah_memar.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "face_rig/wajah_terluka.js",
    "kategori": "face_rig",
    "status": "stabil"
  },
  {
    "path": "gaya_rambut/botak.js",
    "kategori": "gaya_rambut",
    "status": "stabil"
  },
  {
    "path": "gaya_rambut/gaya_rambut.js",
    "kategori": "gaya_rambut",
    "status": "stabil"
  },
  {
    "path": "gaya_rambut/semula.js",
    "kategori": "gaya_rambut",
    "status": "stabil"
  },
  {
    "path": "kamera/kamera.js",
    "kategori": "kamera",
    "status": "stabil"
  },
  {
    "path": "kamera/kamera_focus_on_selected_character.js",
    "kategori": "kamera",
    "status": "stabil"
  },
  {
    "path": "kamera/kamera_ruangan.js",
    "kategori": "kamera",
    "status": "stabil"
  }
];

function ambilFileProperti(namaKey) {
  return PETA_FILE_PROPERTI[namaKey] || null;
}

function cariFileProyek(opsi = {}) {
  const kat = opsi.kategori || 'semua';
  const st = opsi.status || 'semua';
  const q = String(opsi.cari || '').trim().toLowerCase();
  return DAFTAR_FILE_PROYEK.filter(it => {
    if (kat !== 'semua' && it.kategori !== kat) return false;
    if (st !== 'semua' && it.status !== st) return false;
    if (q && !it.path.toLowerCase().includes(q)) return false;
    return true;
  });
}

function ringkasanKatalogProyek() {
  let baru = 0, upgrade = 0;
  for (let i = 0; i < DAFTAR_FILE_PROYEK.length; i++) {
    if (DAFTAR_FILE_PROYEK[i].status === 'baru') baru++;
    else if (DAFTAR_FILE_PROYEK[i].status === 'upgrade') upgrade++;
  }
  return {
    total: DAFTAR_FILE_PROYEK.length,
    baru,
    upgrade,
    stabil: DAFTAR_FILE_PROYEK.length - baru - upgrade,
    perKategori: KATEGORI_KATALOG_PROYEK
  };
}
