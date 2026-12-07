// Mimik wajah Meremehkan: kelopak setengah tertutup memandang rendah, satu alis naik angkuh, & seringai miring

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('meremehkan', 'Meremehkan', function (hasil) {
    hasil.kelopakTutup = 0.52;
    hasil.sipitBawah = 0.18;
    hasil.irisOffsetX = -0.018;
    hasil.irisOffsetY = -0.014;
    hasil.alisY = 0.002;
    hasil.alisMiring = -0.06;
    hasil.alisAsimetriY = 0.011;
    hasil.alisAsimetriMiring = 0.12;
    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = false;
    hasil.bibirScaleX = 0.88;
    hasil.bibirScaleY = 0.85;
    hasil.mulutOffsetX = 0.008;
    hasil.mulutRoll = 0.20;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.08;
    hasil.kepalaYaw = 0.08;
    hasil.kepalaRoll = 0.06;
  });
})();

