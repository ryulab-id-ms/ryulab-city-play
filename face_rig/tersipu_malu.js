// Mimik wajah Tersipu Malu: pipi merona hangat, lirikan mata menghindar, alis lembut, & senyum malu kecil

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('tersipu_malu', 'Tersipu Malu', function (hasil, waktu) {
    const t = waktu || 0;
    hasil.tampilRona = true;
    hasil.kelopakTutup = 0.28;
    hasil.sipitBawah = 0.42;
    hasil.irisOffsetX = 0.020;
    hasil.irisOffsetY = -0.008;
    hasil.irisScale = 1.08;
    hasil.alisY = 0.005;
    hasil.alisMiring = 0.12;
    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = false;
    hasil.bibirScaleX = 0.86;
    hasil.bibirScaleY = 0.88;
    hasil.mulutY = 0.001;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.08;
    hasil.kepalaYaw = -0.08;
    hasil.kepalaRoll = 0.10 + Math.sin(t * 2.2) * 0.015;
  });
})();

