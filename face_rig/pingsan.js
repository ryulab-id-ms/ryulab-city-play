// Mimik wajah Pingsan: mata sayu terangkat (terbalik lemah), kelopak hampir tertutup, & kepala terkulai berayun

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('pingsan', 'Pingsan', function (hasil, waktu) {
    const t = waktu || 0;
    const pusing = Math.sin(t * 2.2);

    hasil.kelopakTutup = 0.78 + Math.sin(t * 3.0) * 0.05;
    hasil.sipitBawah = 0.36;
    hasil.irisOffsetY = 0.036;
    hasil.alisY = 0.004;
    hasil.alisMiring = 0.12;

    hasil.mulutMode = 'bulat';
    hasil.mulutScaleX = 0.56;
    hasil.mulutScaleY = 0.44 + Math.sin(t * 1.9) * 0.06;
    hasil.mulutY = -0.006;
    hasil.tampilGigi = false;
    hasil.tampilLidah = false;

    hasil.kepalaPitch = 0.18 + Math.sin(t * 1.6) * 0.035;
    hasil.kepalaRoll = pusing * 0.18;
    hasil.kepalaYaw = Math.cos(t * 1.3) * 0.10;
  });
})();

