// Mimik wajah Senyum: senyum ramah bibir terkatup, alis santai, dan kelopak bawah sedikit terangkat

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('senyum', 'Senyum', function (hasil) {
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0.20;
    hasil.alisY = 0.004;
    hasil.alisMiring = 0.03;
    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = false;
    hasil.bibirScaleX = 1.14;
    hasil.bibirScaleY = 1.04;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.02;
  });
})();

