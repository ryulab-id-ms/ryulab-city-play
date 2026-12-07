(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('tertawa', 'Tertawa', function (hasil, waktu) {
    var tawa = Math.sin((waktu || 0) * 14);
    var buka = 0.5 + 0.5 * tawa;
    hasil.kelopakTutup = 0.14 + buka * 0.10;
    hasil.sipitBawah = 0.32;
    hasil.alisY = 0.009 + buka * 0.004;
    hasil.alisMiring = 0.02;
    hasil.mulutMode = 'rongga';
    hasil.mulutScaleX = 1.28 + buka * 0.10;
    hasil.mulutScaleY = 0.90 + buka * 0.34;
    hasil.mulutY = 0.002;
    hasil.tampilGigi = true;
    hasil.tampilLidah = true;
    hasil.kepalaPitch = -0.03 + tawa * 0.03;
    hasil.kepalaRoll = Math.sin((waktu || 0) * 4.5) * 0.028;
  });
})();
