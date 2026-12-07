// Mimik wajah Menahan Tangis: kelopak bawah terangkat menahan air mata, alis bergetar cemas, & bibir terkatup gemetar

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('menahan_tangis', 'Menahan Tangis', function (hasil, waktu) {
    const t = waktu || 0;
    hasil.kelopakTutup = 0.34;
    hasil.sipitBawah = 0.54;
    hasil.irisOffsetY = 0.006;
    hasil.tampilAirMata = 0.75;
    hasil.alisY = 0.008;
    hasil.alisMiring = 0.30 + Math.sin(t * 16) * 0.025;
    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = true;
    hasil.bibirScaleX = 0.86;
    hasil.bibirScaleY = 0.82;
    hasil.mulutY = -0.004 + Math.sin(t * 18) * 0.0018;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.09;
    hasil.kepalaRoll = Math.sin(t * 15) * 0.012;
  });
})();

