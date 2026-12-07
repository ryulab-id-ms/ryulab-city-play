// Mimik wajah Murka & Geram: tatapan tajam pupil menyusut, alis menukik ekstrem, & rahang mengatup bergetar

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('murka_geram', 'Murka & Geram', function (hasil, waktu) {
    const t = waktu || 0;
    const getar = Math.sin(t * 32) * 0.014;
    hasil.kelopakTutup = 0.44;
    hasil.sipitBawah = 0.48;
    hasil.irisScale = 0.70;
    hasil.alisY = -0.022;
    hasil.alisMiring = -0.34;
    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 1.20;
    hasil.mulutScaleY = 0.72;
    hasil.mulutY = -0.005;
    hasil.gigiRapat = true;
    hasil.tampilGigi = true;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.10;
    hasil.kepalaRoll = getar;
  });
})();

