// Mimik wajah Panik: mata membelalak kaget, alis melengkung cemas tinggi, & mulut menganga panik

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('panik', 'Panik', function (hasil, waktu) {
    const getar = Math.sin((waktu || 0) * 26) * 0.012;
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0;
    hasil.alisY = 0.013;
    hasil.alisMiring = 0.20;
    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.86;
    hasil.mulutScaleY = 1.18;
    hasil.mulutY = -0.006;
    hasil.tampilGigi = true;
    hasil.tampilLidah = true;
    hasil.kepalaPitch = -0.05 + getar;
    hasil.kepalaRoll = getar * 1.4;
  });
})();

