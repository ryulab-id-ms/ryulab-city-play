// Mimik wajah Curiga: mata menyipit tajam melirik ke samping, satu alis terangkat asimetris, & bibir rapat mengamat-amati

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('curiga', 'Curiga', function (hasil) {
    hasil.kelopakTutup = 0.48;
    hasil.sipitBawah = 0.44;
    hasil.irisOffsetX = 0.026;
    hasil.irisOffsetY = 0.004;
    hasil.irisScale = 0.90;
    hasil.alisY = -0.006;
    hasil.alisMiring = -0.14;
    hasil.alisAsimetriY = 0.012;
    hasil.alisAsimetriMiring = 0.16;
    hasil.mulutMode = 'datar';
    hasil.mulutScaleX = 0.84;
    hasil.mulutScaleY = 0.14;
    hasil.mulutOffsetX = 0.005;
    hasil.mulutRoll = -0.06;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.04;
    hasil.kepalaYaw = -0.09;
    hasil.kepalaRoll = -0.05;
  });
})();

