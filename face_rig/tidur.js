// Mimik wajah Tidur: mata terpejam rapat, kepala terkulai tenang, dan napas halus

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('tidur', 'Tidur', function (hasil, waktu) {
    var t = waktu || 0;
    var napas = 0.5 + 0.5 * Math.sin(t * 1.8);

    hasil.kelopakTutup = 1.0;
    hasil.sipitBawah = 0.46;
    hasil.alisY = -0.006;
    hasil.alisMiring = 0.03;

    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.36 + napas * 0.12;
    hasil.mulutScaleY = 0.24 + napas * 0.18;
    hasil.mulutY = -0.006;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;

    hasil.kepalaPitch = 0.14 + napas * 0.025;
    hasil.kepalaRoll = 0.08 + Math.sin(t * 0.9) * 0.015;
  });
})();

