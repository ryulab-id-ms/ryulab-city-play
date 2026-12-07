// Mimik wajah Memar: lebam ungu kebiruan di sekitar mata & pipi, mata menyipit bengkak, & bibir murung kesakitan

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('wajah_memar', 'Wajah Memar', function (hasil) {
    hasil.tampilMemar = true;
    hasil.kelopakTutup = 0.42;
    hasil.sipitBawah = 0.50;
    hasil.alisY = -0.011;
    hasil.alisMiring = 0.14;

    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = true;
    hasil.bibirScaleX = 0.88;
    hasil.bibirScaleY = 0.84;
    hasil.mulutY = -0.006;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;

    hasil.kepalaPitch = 0.08;
    hasil.kepalaRoll = 0.10;
  });
})();

