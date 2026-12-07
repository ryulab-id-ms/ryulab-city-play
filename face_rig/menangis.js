// Mimik wajah Menangis: mata menyipit basah berlinang air mata, alis menanjak cemas, & bibir terisak bergetar

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('menangis', 'Menangis', function (hasil, waktu) {
    const t = waktu || 0;
    const isak = 0.5 + 0.5 * Math.sin(t * 9.5);
    const getar = Math.sin(t * 22) * 0.015;

    hasil.kelopakTutup = 0.44 + isak * 0.14;
    hasil.sipitBawah = 0.46;
    hasil.tampilAirMata = 1;
    hasil.alisY = 0.003;
    hasil.alisMiring = 0.30;

    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 0.90 + isak * 0.12;
    hasil.mulutScaleY = 0.56 + isak * 0.44;
    hasil.mulutY = -0.006;
    hasil.gigiRapat = false;
    hasil.tampilGigi = false;
    hasil.tampilLidah = isak > 0.45;

    hasil.kepalaPitch = 0.08 + isak * 0.03;
    hasil.kepalaRoll = Math.sin(t * 2.4) * 0.045 + getar;
  });
})();

