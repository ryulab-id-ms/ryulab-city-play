// Properti Api Unggun Lengkap ('apiUnggun'): menggabungkan susunan batu perapian ('batuUnggun')
// dan nyala api berlapis beserta bara, firespark, asap, serta efek padam saat hujan ('api').

tambahProperti('apiUnggun', (g, opsi, { THREE }) => {
  const susunanBatu = typeof buatProperti === 'function' ? buatProperti('batuUnggun', THREE, g, { x: 0, y: 0, z: 0 }) : null;
  const api = typeof buatProperti === 'function' ? buatProperti('api', THREE, g, { x: 0, y: 0.04, z: 0, skala: opsi.skala || 1.0 }) : null;

  g.userData.susunanBatu = susunanBatu;
  g.userData.api = api;
  if (api && api.userData && api.userData.apiUnggun) {
    g.userData.apiUnggun = api.userData.apiUnggun;
  }
}, { tipe: 'perkemahan' });

