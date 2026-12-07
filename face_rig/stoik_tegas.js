// Mimik wajah Stoik & Tegas: tatapan fokus mantap tak tergoyahkan, alis lurus kokoh, & bibir terkatup tegas

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('stoik_tegas', 'Stoik & Tegas', function (hasil) {
    hasil.kelopakTutup = 0.22;
    hasil.sipitBawah = 0.24;
    hasil.irisOffsetX = 0;
    hasil.irisOffsetY = 0;
    hasil.irisScale = 0.94;
    hasil.alisY = -0.011;
    hasil.alisMiring = -0.10;
    hasil.mulutMode = 'datar';
    hasil.mulutScaleX = 0.98;
    hasil.mulutScaleY = 0.14;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.02;
    hasil.kepalaRoll = 0;
    hasil.kepalaYaw = 0;
  });
})();

