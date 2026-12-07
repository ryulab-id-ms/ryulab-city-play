(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('bahagia', 'Bahagia', function (hasil, waktu) {
    var denyut = Math.sin((waktu || 0) * 3.8);
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0.26;
    hasil.alisY = 0.008 + denyut * 0.002;
    hasil.alisMiring = 0.02;
    hasil.mulutMode = 'rongga';
    hasil.mulutScaleX = 1.24;
    hasil.mulutScaleY = 0.92;
    hasil.mulutY = 0.004;
    hasil.tampilGigi = true;
    hasil.tampilLidah = true;
    hasil.kepalaPitch = -0.02 + denyut * 0.012;
  });
})();
