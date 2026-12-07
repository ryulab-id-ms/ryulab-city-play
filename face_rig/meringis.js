// Mimik wajah Meringis: mata terpejam menahan sakit, alis berkerut, & gigi terkatup rapat

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('meringis', 'Meringis', function (hasil) {
    hasil.kelopakTutup = 0.90;
    hasil.sipitBawah = 0.56;
    hasil.alisY = -0.012;
    hasil.alisMiring = 0.14;
    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 1.14;
    hasil.mulutScaleY = 0.62;
    hasil.mulutY = -0.004;
    hasil.gigiRapat = true;
    hasil.tampilGigi = true;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.08;
    hasil.kepalaRoll = 0.08;
  });
})();

