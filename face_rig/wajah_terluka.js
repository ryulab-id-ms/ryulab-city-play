// Mimik wajah Terluka: plester & goresan luka tampak di wajah, mata meringis menahan perih, & gigi terkatup

(function () {
  if (typeof tambahEkspresiWajah !== 'function') return;
  tambahEkspresiWajah('wajah_terluka', 'Wajah Terluka', function (hasil, waktu) {
    const t = waktu || 0;
    const denyut = Math.sin(t * 5.2) * 0.02;

    hasil.tampilLuka = true;
    hasil.kelopakTutup = 0.48 + denyut;
    hasil.sipitBawah = 0.40;
    hasil.alisY = -0.009;
    hasil.alisMiring = 0.19;

    hasil.mulutMode = 'kesal';
    hasil.mulutScaleX = 1.04;
    hasil.mulutScaleY = 0.54;
    hasil.mulutY = -0.004;
    hasil.gigiRapat = true;
    hasil.tampilGigi = true;
    hasil.tampilLidah = false;

    hasil.kepalaPitch = 0.07;
    hasil.kepalaRoll = -0.09;
  });
})();

