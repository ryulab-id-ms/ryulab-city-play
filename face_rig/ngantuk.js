// Mimik wajah Ngantuk: kelopak berat terkulai, tatapan sayu, dan sesekali menguap pelan

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('ngantuk', 'Ngantuk', function (hasil, waktu) {
    var t = waktu || 0;
    var kantuk = Math.sin(t * 1.4);
    var siklusUap = t % 5.6;
    var faktorUap = (siklusUap > 1.4 && siklusUap < 3.2)
      ? Math.sin(((siklusUap - 1.4) / 1.8) * Math.PI)
      : 0;

    hasil.kelopakTutup = Math.min(0.88, 0.58 + kantuk * 0.08 + faktorUap * 0.18);
    hasil.sipitBawah = 0.06 + faktorUap * 0.10;
    hasil.alisY = -0.008 + faktorUap * 0.004;
    hasil.alisMiring = 0.06;

    if (faktorUap > 0.08) {
      hasil.mulutMode = 'bulat';
      hasil.mulutScaleX = 0.52 + faktorUap * 0.34;
      hasil.mulutScaleY = 0.42 + faktorUap * 0.72;
      hasil.mulutY = -0.006;
      hasil.tampilGigi = faktorUap > 0.45;
      hasil.tampilLidah = faktorUap > 0.35;
    } else {
      hasil.mulutMode = 'datar';
      hasil.mulutScaleX = 0.78;
      hasil.mulutScaleY = 0.65;
      hasil.mulutY = -0.006;
      hasil.tampilGigi = false;
      hasil.tampilLidah = false;
    }

    hasil.kepalaPitch = 0.07 + kantuk * 0.035 - faktorUap * 0.04;
    hasil.kepalaRoll = Math.sin(t * 0.85) * 0.03;
  });
})();

