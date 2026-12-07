// Properti rambu penanda parkir (P mobil/motor) & wheel stop pembatas ban kendaraan
tambahProperti('rambuParkir', (g, opsi, { kotak, tabung, kanvas }) => {
  const judul = opsi.teks || 'PARKIR';
  const sub = opsi.sub || 'PENGUNJUNG';
  const tiang = 0xd2d8de;

  // Umpak beton dasar + tiang pipa berhenti di bawah papan (tidak menembus huruf P / PARKIR)
  kotak(g, 0.42, 0.20, 0.42, 0x8d949c, 0, 0.10, 0);
  tabung(g, 0.04, 0.045, 1.78, 10, tiang, 0, 1.09, 0);
  kotak(g, 0.12, 0.14, 0.08, 0x555d66, 0, 1.94, 0);
  kotak(g, 0.72, 0.72, 0.04, 0x1e5ca8, 0, 2.34, 0);

  const gambarRambu = (ctx, cw, ch) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#1e5ca8';
    ctx.fillRect(10, 10, cw - 20, ch - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 118px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('P', cw / 2, ch * 0.42);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(judul.slice(0, 12), cw / 2, ch * 0.75);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(sub.slice(0, 14), cw / 2, ch * 0.88);
  };

  kanvas(g, 0.66, 0.66, '#1e5ca8', gambarRambu, 0, 2.34, 0.024, [192, 192]);
  const sisiBelakang = kanvas(g, 0.66, 0.66, '#1e5ca8', gambarRambu, 0, 2.34, -0.024, [192, 192]);
  sisiBelakang.rotation.y = Math.PI;
});
