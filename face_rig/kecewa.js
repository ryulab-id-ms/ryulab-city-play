// Mimik wajah Kecewa: kelopak mata berat menatap ke bawah, alis lesu, & sudut bibir melengkung turun

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('kecewa', 'Kecewa', function (hasil, waktu) {
    const t = waktu || 0;
    hasil.kelopakTutup = 0.56;
    hasil.sipitBawah = 0.12;
    hasil.irisOffsetY = -0.022;
    hasil.alisY = -0.008;
    hasil.alisMiring = 0.16;
    hasil.mulutMode = 'senyum';
    hasil.bibirFlipSedih = true;
    hasil.bibirScaleX = 0.90;
    hasil.bibirScaleY = 0.85;
    hasil.mulutY = -0.004;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.11;
    hasil.kepalaRoll = Math.sin(t * 1.1) * 0.015;
  });
})();

