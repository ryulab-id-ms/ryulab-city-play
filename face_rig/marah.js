// Mimik wajah Marah: alis menukik tajam & mulut menggeram kesal (lengkung terbalik + gigi rapat)

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('marah', 'Marah', function (hasil) {
    hasil.kelopakTutup = 0.34;
    hasil.sipitBawah = 0;
    hasil.alisY = -0.016;
    hasil.alisMiring = -0.24;
    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 1.06;
    hasil.mulutScaleY = 0.52;
    hasil.mulutY = -0.004;
    hasil.gigiRapat = true;
    hasil.tampilGigi = true;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.04;
  });
})();
