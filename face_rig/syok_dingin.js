// Mimik wajah Syok Dingin: mata terbuka kaku dengan pupil sangat mengecil, wajah membeku tak bereaksi

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('syok_dingin', 'Syok Dingin', function (hasil) {
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0;
    hasil.irisScale = 0.62;
    hasil.irisOffsetX = 0;
    hasil.irisOffsetY = 0;
    hasil.alisY = 0.008;
    hasil.alisMiring = 0.10;
    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.58;
    hasil.mulutScaleY = 0.42;
    hasil.mulutY = -0.004;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.02;
    hasil.kepalaRoll = 0;
    hasil.kepalaYaw = 0;
  });
})();

