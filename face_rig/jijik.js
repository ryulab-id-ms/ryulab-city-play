// Mimik wajah Jijik: mata memicing asimetris, pangkal hidung berkerut, & bibir mencibir miring

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('jijik', 'Jijik', function (hasil) {
    hasil.kelopakTutup = 0.42;
    hasil.sipitBawah = 0.62;
    hasil.irisOffsetY = -0.006;
    hasil.alisY = -0.010;
    hasil.alisMiring = -0.14;
    hasil.alisAsimetriY = 0.005;
    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 0.96;
    hasil.mulutScaleY = 0.44;
    hasil.mulutY = -0.002;
    hasil.mulutOffsetX = 0.008;
    hasil.mulutRoll = 0.16;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.08;
    hasil.kepalaYaw = 0.10;
    hasil.kepalaRoll = -0.05;
  });
})();

