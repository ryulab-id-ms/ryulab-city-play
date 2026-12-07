// Mimik wajah Netral: mengikuti ekspresi bawaan tokoh

tambahEkspresiWajah('netral', 'Netral', (hasil, _t, _st, wajah) => {
  const tipe = (wajah && wajah.tipeMulut) || 'lebar';
  hasil.mulutMode = tipe === 'senyum' ? 'senyum' : (tipe === 'datar' || tipe === 'garis' ? 'datar' : 'rongga');
  hasil.mulutScaleX = 1.0;
  hasil.mulutScaleY = 0.72;
  hasil.tampilGigi = tipe === 'lebar';
  hasil.tampilLidah = tipe === 'lebar';
});
