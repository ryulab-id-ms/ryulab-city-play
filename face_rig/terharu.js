// Mimik wajah Terharu: mata berkaca-kaca berlinang haru, rona hangat, alis menanjak lembut, & senyum bergetar tulus

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('terharu', 'Terharu', function (hasil, waktu) {
    const t = waktu || 0;
    hasil.kelopakTutup = 0.20;
    hasil.sipitBawah = 0.36;
    hasil.irisScale = 1.15;
    hasil.irisOffsetY = 0.006;
    hasil.tampilAirMata = 0.90;
    hasil.tampilRona = true;
    hasil.alisY = 0.007;
    hasil.alisMiring = 0.24;
    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = false;
    hasil.bibirScaleX = 1.04;
    hasil.bibirScaleY = 1.08 + Math.sin(t * 8) * 0.04;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.04;
    hasil.kepalaRoll = 0.06;
  });
})();

