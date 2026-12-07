// Mimik wajah Lelah: kelopak mata sangat berat sayu, peluh lelah, napas terengah perlahan, & kepala tertunduk lesu

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('lelah', 'Lelah', function (hasil, waktu) {
    const t = waktu || 0;
    const napas = Math.sin(t * 1.5);
    hasil.kelopakTutup = 0.72 + napas * 0.05;
    hasil.sipitBawah = 0.22;
    hasil.irisOffsetY = -0.020;
    hasil.irisScale = 0.90;
    hasil.tampilKeringat = true;
    hasil.alisY = -0.012;
    hasil.alisMiring = 0.12;
    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.76;
    hasil.mulutScaleY = 0.38 + (napas * 0.5 + 0.5) * 0.12;
    hasil.mulutY = -0.004;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.12 + napas * 0.025;
    hasil.kepalaRoll = -0.04;
  });
})();

