(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('murung', 'Murung', function (hasil) {
    hasil.kelopakTutup = 0.42;
    hasil.sipitBawah = 0;
    hasil.alisY = -0.012;
    hasil.alisMiring = 0.14;
    hasil.mulutMode = 'datar';
    hasil.mulutScaleX = 0.84;
    hasil.mulutScaleY = 0.72;
    hasil.mulutY = -0.008;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.07;
    hasil.kepalaRoll = 0.02;
  });
})();
