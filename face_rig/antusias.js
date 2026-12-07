// Mimik wajah Antusias: mata berbinar dengan pupil membesar, alis terangkat tinggi, & senyum terbuka penuh energi

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('antusias', 'Antusias', function (hasil, waktu) {
    const t = waktu || 0;
    const gerak = Math.abs(Math.sin(t * 5.2));
    hasil.kelopakTutup = 0;
    hasil.sipitBawah = 0.16;
    hasil.irisScale = 1.18;
    hasil.irisOffsetY = 0.006;
    hasil.alisY = 0.012;
    hasil.alisMiring = 0.06;
    hasil.mulutMode = 'rongga';
    hasil.mulutScaleX = 1.24;
    hasil.mulutScaleY = 0.96 + gerak * 0.14;
    hasil.tampilGigi = true;
    hasil.tampilLidah = true;
    hasil.kepalaPitch = -0.06 + Math.sin(t * 5.2) * 0.02;
    hasil.kepalaRoll = Math.sin(t * 2.6) * 0.03;
  });
})();

