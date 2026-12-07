// ============================================================================
// ANIMASI GERAKAN MEMANCING IKAN LENGKAP (animasi/animasi_memancingikan.js)
// Mengatur siklus gerakan realistis pemancing di tepi danau:
// 1) 'lempar' / 'tunggu': mengarahkan ujung joran ke danau sambil mengayun halus
// 2) 'disambar': getaran cepat pada tangan & joran saat ikan menggigit umpan
// 3) 'tarik_ikan': tarikan bertenaga mengangkat joran ke atas sambil mereel ikan
// 4) 'dapat_ikan': menahan hasil pancingan sebentar sebelum melempar kail lagi
// ============================================================================

function hitungFaseMemancingIkan(t, opsi = {}) {
  const durasiSiklus = opsi.durasiSiklus || 14.0;
  const u = ((Number(t) || 0) % durasiSiklus + durasiSiklus) % durasiSiklus;
  const k = u / durasiSiklus; // 0..1
  if (k < 0.12) return { tahap: 'lempar', progres: k / 0.12 };
  if (k < 0.56) return { tahap: 'tunggu', progres: (k - 0.12) / 0.44 };
  if (k < 0.72) return { tahap: 'disambar', progres: (k - 0.56) / 0.16 };
  if (k < 0.90) return { tahap: 'tarik_ikan', progres: (k - 0.72) / 0.18 };
  return { tahap: 'dapat_ikan', progres: (k - 0.90) / 0.10 };
}

tambahAnimasi('memancing_ikan', (s, t, karakter) => {
  const st = hitungFaseMemancingIkan(t);
  const nafas = Math.sin(t * 1.7) * 0.012;
  let condongBadan = 0.12;
  let angkatBahu = 0;
  let tekukSiku = 0;
  let sudutKepalaX = 0.12;
  let tolehKepalaY = Math.sin(t * 0.5) * 0.08;
  let goyangTarik = 0;

  if (st.tahap === 'lempar') {
    // Ayun joran sedikit ke belakang lalu lempar ke depan ke permukaan danau
    const ayun = Math.sin(st.progres * Math.PI);
    condongBadan = 0.12 - ayun * 0.22;
    angkatBahu = -0.35 * Math.cos(st.progres * Math.PI);
    tekukSiku = -0.20 * ayun;
    sudutKepalaX = 0.05;
  } else if (st.tahap === 'tunggu') {
    // Tenang mengawasi pelampung di air dengan riak halus di tangan
    condongBadan = 0.14 + nafas;
    angkatBahu = Math.sin(t * 1.1) * 0.04;
    tekukSiku = Math.cos(t * 1.1) * 0.03;
    sudutKepalaX = 0.16;
  } else if (st.tahap === 'disambar') {
    // Ikan menyambar umpan: joran bergetar & pemancing mencondongkan badan siap menyentak
    const getar = Math.sin(t * 28.0) * 0.07;
    condongBadan = 0.22;
    angkatBahu = getar - 0.08;
    tekukSiku = -getar * 0.8;
    sudutKepalaX = 0.20;
  } else if (st.tahap === 'tarik_ikan') {
    // Sentak joran ke atas & tarik ikan melawan arus dengan putaran bahu kiri-kanan
    const tarik = Math.sin(st.progres * Math.PI * 0.85);
    goyangTarik = Math.sin(t * 10.5) * 0.10;
    condongBadan = -0.18 * tarik;
    angkatBahu = 0.62 * tarik + Math.sin(t * 14.0) * 0.06;
    tekukSiku = -0.34 * tarik;
    sudutKepalaX = -0.06;
  } else {
    // Ikan berhasil diangkat: joran ditahan tinggi sambil mengagumi hasil pancingan
    const turun = 1 - st.progres * 0.55;
    condongBadan = -0.05 * turun;
    angkatBahu = 0.44 * turun;
    tekukSiku = -0.22 * turun;
    sudutKepalaX = -0.04;
  }

  // Duduk bersila kokoh di atas tikar
  s.pinggul.position.y = 0.24 + nafas * 0.35;
  s.pinggul.rotation.set(-0.04, goyangTarik * 0.25, 0);
  s.badan.rotation.set(condongBadan + nafas, goyangTarik * 0.45, 0);
  s.kepala.rotation.set(sudutKepalaX, tolehKepalaY, 0);

  // Lengan kanan memegang gagang joran, lengan kiri membantu memutar reel / menahan tarikan
  const putarReel = st.tahap === 'tarik_ikan' ? Math.sin(t * 16.0) * 0.18 : 0;
  s.lenganKanan.bahu.rotation.set(-0.78 - angkatBahu, 0.10, -0.14);
  s.lenganKanan.siku.rotation.set(-0.56 + tekukSiku, 0, 0.08);
  s.lenganKiri.bahu.rotation.set(-0.72 - angkatBahu * 0.82 + putarReel, -0.18, 0.20);
  s.lenganKiri.siku.rotation.set(-0.68 + tekukSiku * 0.7 - putarReel * 0.6, 0, -0.16);

  // Duduk bersila di atas tikar tanpa menembus lantai
  s.kakiKiri.paha.rotation.set(-1.46, 0, 0.45);
  s.kakiKiri.lutut.rotation.set(0.08, 0, -1.44);
  s.kakiKanan.paha.rotation.set(-1.46, 0, -0.45);
  s.kakiKanan.lutut.rotation.set(0.08, 0, 1.44);

  if (karakter && karakter.userData) {
    karakter.userData.tahapMemancing = st.tahap;
    karakter.userData.progresMemancing = st.progres;
  }
});

