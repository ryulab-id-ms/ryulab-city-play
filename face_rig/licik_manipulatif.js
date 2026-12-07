// Mimik wajah Licik & Manipulatif: mata setengah terpejam penuh muslihat, alis menukik asimetris, & seringai miring

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('licik_manipulatif', 'Licik & Manipulatif', function (hasil) {
    hasil.kelopakTutup = 0.42;
    hasil.sipitBawah = 0.40;
    hasil.irisOffsetX = 0.020;
    hasil.irisOffsetY = 0.004;
    hasil.irisScale = 0.90;
    hasil.alisY = -0.014;
    hasil.alisMiring = -0.22;
    hasil.alisAsimetriY = 0.006;
    hasil.mulutMode = 'rongga';
    hasil.mulutScaleX = 1.12;
    hasil.mulutScaleY = 0.34;
    hasil.mulutOffsetX = 0.008;
    hasil.mulutRoll = 0.22;
    hasil.tampilGigi = true;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.08;
    hasil.kepalaYaw = -0.07;
    hasil.kepalaRoll = -0.06;
  });
})();

