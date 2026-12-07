// Mimik wajah Putus Asa: pandangan hampa menunduk dalam, kelopak sayu, & alis patah murung

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('putus_asa', 'Putus Asa', function (hasil) {
    hasil.kelopakTutup = 0.64;
    hasil.sipitBawah = 0.08;
    hasil.irisOffsetY = -0.028;
    hasil.irisScale = 0.84;
    hasil.alisY = -0.014;
    hasil.alisMiring = 0.30;
    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 0.86;
    hasil.mulutScaleY = 0.42;
    hasil.mulutY = -0.008;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.16;
    hasil.kepalaRoll = 0.05;
  });
})();

