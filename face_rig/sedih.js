(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('sedih', 'Sedih', function (hasil, waktu) {
    hasil.kelopakTutup = 0.22;
    hasil.sipitBawah = 0;
    hasil.alisY = -0.005;
    hasil.alisMiring = 0.22;
    hasil.mulutMode = 'senyum';
    hasil.mulutScaleX = 0.92;
    hasil.mulutScaleY = 0.85;
    hasil.mulutY = -0.006;
    hasil.bibirScaleX = 0.95;
    hasil.bibirScaleY = 0.92;
    hasil.bibirFlipSedih = true;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.05;
    hasil.kepalaRoll = Math.sin((waktu || 0) * 1.4) * 0.018;
  });
})();
