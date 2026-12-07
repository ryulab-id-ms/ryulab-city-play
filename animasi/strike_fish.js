// ============================================================================
// ANIMASI STRIKE & MENDAPATKAN IKAN MASUK KOJA (animasi/strike_fish.js)
// Mengatur gerakan pemancing ketika strike ikan:
// 1) 'strike_tarik': menarik joran ke belakang sambil memutar reel di tangan kiri
//    melawan tarikan ikan yang menarik ke arah tengah danau (joran melengkung)
// 2) 'tangkap_lepas_kail': ikan mendekat, tangan menangkap ikan & melepas kail
// 3) 'masukkan_koja': mencondongkan badan & memasukkan ikan hidup ke dalam koja
// ============================================================================

function hitungTahapStrikeFish(t, opsi = {}) {
  const st = (opsi && opsi.strikeInfo) || null;
  if (st && typeof st.progres === 'number') {
    const p = Math.max(0, Math.min(1, st.progres));
    if (p < 0.72) return { tahap: 'strike_tarik', progres: p / 0.72, kekuatan: st.kekuatan || 1.0, lajuReel: st.lajuReel || 12.0 };
    if (p < 0.87) return { tahap: 'tangkap_lepas_kail', progres: (p - 0.72) / 0.15, kekuatan: st.kekuatan || 1.0, lajuReel: st.lajuReel || 12.0 };
    return { tahap: 'masukkan_koja', progres: (p - 0.87) / 0.13, kekuatan: st.kekuatan || 1.0, lajuReel: st.lajuReel || 12.0 };
  }
  // Siklus preview otomatis 10 detik saat diputar di menu Animasi Gerakan
  const u = (((Number(t) || 0) % 10.0) + 10.0) % 10.0;
  const p = u / 10.0;
  if (p < 0.62) return { tahap: 'strike_tarik', progres: p / 0.62, kekuatan: 1.25, lajuReel: 14.0 };
  if (p < 0.82) return { tahap: 'tangkap_lepas_kail', progres: (p - 0.62) / 0.20, kekuatan: 1.25, lajuReel: 14.0 };
  return { tahap: 'masukkan_koja', progres: (p - 0.82) / 0.18, kekuatan: 1.25, lajuReel: 14.0 };
}

tambahAnimasi('strike_fish', (s, t, karakter) => {
  const strikeInfo = karakter && karakter.userData ? karakter.userData._strikeInfo : null;
  const st = hitungTahapStrikeFish(t, { strikeInfo });
  const kuat = Math.min(1.85, Math.max(0.65, st.kekuatan || 1.0));

  // Default duduk bersila di atas tikar
  s.pinggul.position.y = 0.24;
  s.pinggul.rotation.set(-0.04, 0, 0);
  s.kakiKiri.paha.rotation.set(-1.46, 0, 0.45);
  s.kakiKiri.lutut.rotation.set(0.08, 0, -1.44);
  s.kakiKanan.paha.rotation.set(-1.46, 0, -0.45);
  s.kakiKanan.lutut.rotation.set(0.08, 0, 1.44);

  if (st.tahap === 'strike_tarik') {
    // Pemancing menarik joran ke belakang sambil memutar engkol reel dengan tangan kiri!
    const sentak = Math.sin(t * (3.2 + kuat * 0.9)) * 0.14 * kuat;
    const tahan = 0.22 * kuat;
    const fReel = t * (st.lajuReel || 12.0);

    s.badan.rotation.set(-0.20 - tahan * 0.45 + sentak * 0.35, Math.sin(t * 2.8) * 0.08, 0);
    s.kepala.rotation.set(0.08, Math.sin(t * 2.4) * 0.10, 0);

    // Tangan kanan menarik pangkal joran agak ke belakang & atas menahan beban ikan
    s.lenganKanan.bahu.rotation.set(-1.05 - tahan * 0.45 - sentak, 0.14, -0.18);
    s.lenganKanan.siku.rotation.set(-0.88 - sentak * 0.4, 0, 0.12);

    // Tangan kiri memutar engkol reel secara melingkar cepat untuk menggulung senar
    s.lenganKiri.bahu.rotation.set(-0.92 + Math.sin(fReel) * 0.18, -0.28 + Math.cos(fReel) * 0.12, 0.22);
    s.lenganKiri.siku.rotation.set(-0.96 + Math.cos(fReel) * 0.26, 0, -0.24 + Math.sin(fReel) * 0.14);
  } else if (st.tahap === 'tangkap_lepas_kail') {
    // Ikan sudah dekat tepi: joran diangkat ke samping kanan atas, tangan kiri menangkap ikan & membuka kail!
    const lepas = Math.sin(st.progres * Math.PI);
    s.badan.rotation.set(0.24, 0.08, 0);
    s.kepala.rotation.set(0.32, -0.10, 0);

    // Tangan kanan mengangkat joran ke atas agar ikan terangkat dekat tangan
    s.lenganKanan.bahu.rotation.set(-1.38, -0.22, -0.35);
    s.lenganKanan.siku.rotation.set(-0.52, 0, 0.15);

    // Tangan kiri menjangkau ikan yang menggantung, memegang & mencabut kail dari mulut ikan
    s.lenganKiri.bahu.rotation.set(-1.12 - lepas * 0.18, 0.18, 0.16);
    s.lenganKiri.siku.rotation.set(-0.78 + lepas * 0.25, 0, -0.22);
  } else {
    // Memasukkan ikan ke dalam koja (di sebelah kanan-depan tikar yang tercelup air danau)
    const jangkau = Math.sin(st.progres * Math.PI);
    s.badan.rotation.set(0.28 * jangkau + 0.12, -0.58 * jangkau, 0.14 * jangkau);
    s.kepala.rotation.set(0.26 * jangkau, -0.36 * jangkau, 0);

    // Tangan kanan tetap menggenggam joran di samping kiri agak naik agar aman
    s.lenganKanan.bahu.rotation.set(-0.92, 0.18, -0.28);
    s.lenganKanan.siku.rotation.set(-0.68, 0, 0.12);

    // Tangan kiri mengulurkan & melepaskan ikan tepat ke mulut terbuka koja
    s.lenganKiri.bahu.rotation.set(-1.05 - 0.25 * jangkau, -0.35 * jangkau, 0.12);
    s.lenganKiri.siku.rotation.set(-0.42 + 0.22 * jangkau, 0, -0.10);
  }

  if (karakter && karakter.userData) {
    karakter.userData.tahapMemancing = st.tahap;
    karakter.userData.progresMemancing = st.progres;
  }
});

