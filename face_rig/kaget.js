(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('kaget', 'Kaget', function (hasil) {
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0;
    hasil.alisY = 0.012;
    hasil.alisMiring = 0.04;
    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.72;
    hasil.mulutScaleY = 1.05;
    hasil.mulutY = -0.004;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.04;
  });
})();
