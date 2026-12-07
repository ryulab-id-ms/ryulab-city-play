// Mimik wajah Bingung: satu alis naik heran asimetris, pandangan bertanya-tanya, mulut kecil miring, & kepala miring

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('bingung', 'Bingung', function (hasil, waktu) {
    const t = waktu || 0;
    hasil.kelopakTutup = 0.12;
    hasil.sipitBawah = 0;
    hasil.irisOffsetX = Math.sin(t * 1.4) * 0.016;
    hasil.irisOffsetY = 0.010;
    hasil.alisY = 0.004;
    hasil.alisMiring = 0.08;
    hasil.alisAsimetriY = 0.011;
    hasil.alisAsimetriMiring = 0.16;
    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.48;
    hasil.mulutScaleY = 0.46;
    hasil.mulutOffsetX = 0.010;
    hasil.mulutRoll = 0.12;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = -0.03;
    hasil.kepalaRoll = 0.14 + Math.sin(t * 1.8) * 0.02;
  });
})();

