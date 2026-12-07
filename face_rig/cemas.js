// Mimik wajah Cemas: tatapan gelisah melirik kiri-kanan, keringat dingin, alis mengerut, & bibir terkatup tegang

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('cemas', 'Cemas', function (hasil, waktu) {
    const t = waktu || 0;
    hasil.kelopakTutup = 0.08;
    hasil.sipitBawah = 0.14;
    hasil.irisOffsetX = Math.sin(t * 3.1) * 0.020;
    hasil.irisOffsetY = 0.004;
    hasil.irisScale = 0.86;
    hasil.tampilKeringat = true;
    hasil.alisY = 0.009;
    hasil.alisMiring = 0.26;
    hasil.mulutMode = 'datar';
    hasil.mulutScaleX = 0.86 + Math.sin(t * 14) * 0.04;
    hasil.mulutScaleY = 0.18;
    hasil.mulutY = -0.002;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;
    hasil.kepalaPitch = 0.03;
    hasil.kepalaYaw = Math.sin(t * 2.1) * 0.05;
  });
})();

