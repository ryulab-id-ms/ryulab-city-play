// Mimik wajah Takut: mata terbelalak dengan pupil menyusut bergetar, keringat dingin, alis terangkat cemas, & mulut gemetar

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('takut', 'Takut', function (hasil, waktu) {
    const t = waktu || 0;
    const getar = Math.sin(t * 26) * 0.014;
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0.08;
    hasil.irisScale = 0.72;
    hasil.irisOffsetX = Math.sin(t * 14) * 0.004;
    hasil.irisOffsetY = 0.004;
    hasil.tampilKeringat = true;
    hasil.alisY = 0.012;
    hasil.alisMiring = 0.28;
    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 0.88;
    hasil.mulutScaleY = 0.76 + Math.abs(Math.sin(t * 18)) * 0.08;
    hasil.mulutY = -0.006;
    hasil.tampilGigi = true;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.06;
    hasil.kepalaRoll = getar;
  });
})();

