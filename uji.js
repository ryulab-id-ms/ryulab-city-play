// THREE tiruan: hanya menguji bahwa kode berjalan, bukan tampilan
const fs = require('fs'), vm = require('vm');
class V { constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});} set(x,y,z){Object.assign(this,{x,y,z});return this;} }
V.prototype.setScalar=function(s){if(typeof s==='number'){this.x=s;this.y=s;this.z=s;}return this;};
for (const n of ['copy','clamp','sub','normalize','negate','multiplyScalar','add','fromBufferAttribute']) V.prototype[n]=function(){return this;};
V.prototype.clone=function(){return new V();};
class G { constructor(){ this.userData={}; this.attributes={position:{count:1,setXYZ(){}},normal:{setXYZ(){}}}; }
  setAttribute(n,a){ this.attributes[n]=a; return this; }
  setIndex(){ return this; }
  computeVertexNormals(){ return this; }
  rotateX(){ return this; }
  rotateY(){ return this; }
  rotateZ(){ return this; }
  computeBoundingBox(){ this.boundingBox={min:new V(),max:new V(1,1,1)}; } }
let mesh=0;
class O { constructor(){ this.position=new V(); this.rotation=new V(); this.scale=new V(1,1,1); this.matrix={}; this.userData={}; this.children=[]; this.parent=null; this.visible=true; this.castShadow=false; this.receiveShadow=false; }
  add(...anak){ for (const c of anak) if (c) { this.children.push(c); c.parent=this; } }
  updateMatrix(){} }
class IM extends O { constructor(g,m,c){ super(); this.geometry=g; this.material=m; this.count=c; this.isInstancedMesh=true; this.instanceMatrix={needsUpdate:false}; this.instanceColor={needsUpdate:false}; mesh++; }
  setMatrixAt(){} setColorAt(){} }
const THREE={Group:O,Object3D:O,InstancedMesh:IM,Mesh:class extends O{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true;mesh++;}},Vector3:V,FrontSide:0,BackSide:1,DoubleSide:2,AdditiveBlending:2,PCFSoftShadowMap:2,ACESFilmicToneMapping:4,sRGBEncoding:3001};
for (const n of ['MeshToonMaterial','MeshBasicMaterial','SpriteMaterial','DataTexture','CanvasTexture','BufferGeometry','BoxGeometry','SphereGeometry','IcosahedronGeometry','CylinderGeometry','ConeGeometry','PlaneGeometry','TorusGeometry','CircleGeometry']) THREE[n]=G;
THREE.Float32BufferAttribute = class { constructor(arr, itemSize){ this.array=arr; this.itemSize=itemSize; this.count=Math.floor(((arr&&arr.length)||0)/(itemSize||1)); } setXYZ(){} };
THREE.Sprite = class extends O { constructor(m){super();this.material=m;} };
THREE.MeshLambertMaterial = class extends G {
  constructor(opt = {}) {
    super();
    this.color = (opt && opt.color !== undefined) ? opt.color : 0;
    let hex = (opt && opt.emissive !== undefined) ? opt.emissive : 0;
    this.emissive = { getHex: () => hex, setHex: (v) => { hex = v; } };
  }
};
class CahayaTiruan extends O {
  constructor(warna = 0xffffff, intensitas = 1) {
    super();
    let w = warna;
    this.color = { setHex: v => { w = v; }, getHex: () => w };
    this.groundColor = { setHex(){} };
    this.intensity = intensitas;
    this.target = new O();
    this.shadow = { mapSize: { set(){} }, camera: { near: 1, far: 100, left: -5, right: 5, top: 5, bottom: -5, updateProjectionMatrix(){} } };
  }
}
THREE.HemisphereLight = CahayaTiruan;
THREE.DirectionalLight = CahayaTiruan;
THREE.SpotLight = CahayaTiruan;
THREE.PointLight = CahayaTiruan;
THREE.FogExp2 = class { constructor(w, k) { let c = w; this.color = { setHex: v => { c = v; } }; this.density = k; } };
THREE.Color = class { constructor(w = 0) { this.hex = w; } setHex(v) { this.hex = v; return this; } };
const html = fs.readFileSync('index.html', 'utf8');
const path = require('path');
const daftarFileRekursif = dir => {
  const hasil = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${ent.name}`;
    if (ent.isDirectory()) hasil.push(...daftarFileRekursif(p));
    else if (ent.name.endsWith('.js')) hasil.push(p);
  }
  return hasil.sort();
};
const skripHtml = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
const fileAkar = fs.readdirSync('.').filter(f => f.endsWith('.js') && f !== 'uji.js');
if (fileAkar.length) throw new Error('masih ada file .js tercampur di akar proyek: ' + fileAkar.join(', '));
for (const folder of ['karakter', 'gaya_rambut', 'properti', 'bangunan', 'animasi', 'face_rig', 'dunia', 'kamera', 'sistem']) {
  for (const f of daftarFileRekursif(folder)) {
    if (!skripHtml.includes(f)) throw new Error('belum dimuat di index.html: ' + f);
  }
}
if (fs.existsSync('karakter/botak.js')) throw new Error('karakter/botak.js harus dipindahkan ke folder gaya_rambut/');
if (!skripHtml.includes('gaya_rambut/gaya_rambut.js') || !skripHtml.includes('gaya_rambut/botak.js') || !skripHtml.includes('gaya_rambut/semula.js')) {
  throw new Error('folder gaya_rambut/ belum dimuat lengkap di index.html');
}
if (skripHtml.indexOf('gaya_rambut/gaya_rambut.js') > skripHtml.indexOf('gaya_rambut/botak.js') || skripHtml.indexOf('gaya_rambut/gaya_rambut.js') > skripHtml.indexOf('gaya_rambut/semula.js')) {
  throw new Error('gaya_rambut/gaya_rambut.js harus dimuat sebelum file model rambut');
}

if (!skripHtml.includes('sistem/proporsi.js')) throw new Error('belum dimuat di index.html: sistem/proporsi.js');
if (!skripHtml.includes('sistem/physics.js')) throw new Error('belum dimuat di index.html: sistem/physics.js');
if (skripHtml.indexOf('sistem/physics.js') > skripHtml.indexOf('sistem/kolisi.js')) throw new Error('sistem/physics.js harus dimuat sebelum sistem/kolisi.js');
if (skripHtml.indexOf('sistem/proporsi.js') > skripHtml.indexOf('sistem/kolisi.js')) throw new Error('sistem/proporsi.js harus dimuat sebelum sistem/kolisi.js');
if (!skripHtml.includes('sistem/lod.js')) throw new Error('belum dimuat di index.html: sistem/lod.js');
if (!skripHtml.includes('sistem/waktu.js')) throw new Error('belum dimuat di index.html: sistem/waktu.js');
if (!skripHtml.includes('sistem/cuaca.js')) throw new Error('belum dimuat di index.html: sistem/cuaca.js');
if (!skripHtml.includes('sistem/lighting.js')) throw new Error('belum dimuat di index.html: sistem/lighting.js');
if (skripHtml.indexOf('sistem/waktu.js') > skripHtml.indexOf('sistem/lighting.js')) throw new Error('sistem/waktu.js harus dimuat sebelum sistem/lighting.js');
if (skripHtml.indexOf('sistem/cuaca.js') > skripHtml.indexOf('sistem/lighting.js')) throw new Error('sistem/cuaca.js harus dimuat sebelum sistem/lighting.js');
if (skripHtml.indexOf('sistem/lighting.js') > skripHtml.indexOf('properti/properti.js')) throw new Error('sistem/lighting.js harus dimuat sebelum properti/properti.js');
if (skripHtml.indexOf('sistem/lighting.js') > skripHtml.indexOf('sistem/vfx.js')) throw new Error('sistem/lighting.js harus dimuat sebelum sistem/vfx.js');
if (skripHtml.indexOf('sistem/lod.js') > skripHtml.indexOf('properti/properti.js')) throw new Error('sistem/lod.js harus dimuat sebelum properti/properti.js');
if (skripHtml.indexOf('sistem/lod.js') > skripHtml.indexOf('kamera/kamera.js')) throw new Error('sistem/lod.js harus dimuat sebelum kamera/kamera.js');
if (!skripHtml.includes('properti/properti.js')) throw new Error('belum dimuat di index.html: properti/properti.js');
if (skripHtml.indexOf('dunia/daun.js') > skripHtml.indexOf('properti/properti.js')) throw new Error('dunia/daun.js harus dimuat sebelum properti/properti.js');
if (!skripHtml.includes('dunia/bentuk_jalan.js')) throw new Error('belum dimuat di index.html: dunia/bentuk_jalan.js');
if (skripHtml.indexOf('dunia/bentuk_jalan.js') > skripHtml.indexOf('dunia/jalan_raya.js')) {
  throw new Error('dunia/bentuk_jalan.js harus dimuat sebelum dunia/jalan_raya.js');
}
if (!skripHtml.includes('dunia/jalan_raya.js')) throw new Error('belum dimuat di index.html: dunia/jalan_raya.js');
if (!skripHtml.includes('dunia/jalan_setapak.js')) throw new Error('belum dimuat di index.html: dunia/jalan_setapak.js');
if (!skripHtml.includes('dunia/dasar_pondasi.js')) throw new Error('belum dimuat di index.html: dunia/dasar_pondasi.js');
if (!skripHtml.includes('dunia/jalan.js')) throw new Error('belum dimuat di index.html: dunia/jalan.js');
if (skripHtml.indexOf('dunia/jalan_raya.js') > skripHtml.indexOf('dunia/jalan.js')) throw new Error('dunia/jalan_raya.js harus dimuat sebelum dunia/jalan.js');
if (skripHtml.indexOf('dunia/jalan_setapak.js') > skripHtml.indexOf('dunia/jalan.js')) throw new Error('dunia/jalan_setapak.js harus dimuat sebelum dunia/jalan.js');
if (!skripHtml.includes('dunia/terrain.js')) throw new Error('belum dimuat di index.html: dunia/terrain.js');
if (skripHtml.indexOf('dunia/terrain.js') > skripHtml.indexOf('dunia/peta.js')) {
  throw new Error('dunia/terrain.js harus dimuat sebelum dunia/peta.js');
}
if (skripHtml.indexOf('dunia/dasar_pondasi.js') > skripHtml.indexOf('dunia/peta.js')) throw new Error('dunia/dasar_pondasi.js harus dimuat sebelum dunia/peta.js');
if (skripHtml.indexOf('dunia/jalan.js') > skripHtml.indexOf('dunia/peta.js')) throw new Error('dunia/jalan.js harus dimuat sebelum dunia/peta.js');
if (!skripHtml.includes('kamera/kamera.js')) throw new Error('belum dimuat di index.html: kamera/kamera.js');
if (!skripHtml.includes('dunia/jalur.js')) throw new Error('belum dimuat di index.html: dunia/jalur.js');
if (!skripHtml.includes('sistem/kolisi.js')) throw new Error('belum dimuat di index.html: sistem/kolisi.js');
if (!skripHtml.includes('sistem/constraints.js')) throw new Error('belum dimuat di index.html: sistem/constraints.js');
if (!skripHtml.includes('sistem/role.js')) throw new Error('belum dimuat di index.html: sistem/role.js');
if (!skripHtml.includes('sistem/skenario.js')) throw new Error('belum dimuat di index.html: sistem/skenario.js');
if (skripHtml.indexOf('sistem/constraints.js') > skripHtml.indexOf('sistem/skenario.js')) throw new Error('sistem/constraints.js harus dimuat sebelum sistem/skenario.js');
if (skripHtml.indexOf('sistem/constraints.js') > skripHtml.indexOf('sistem/ai.js')) throw new Error('sistem/constraints.js harus dimuat sebelum sistem/ai.js');
if (skripHtml.indexOf('sistem/role.js') > skripHtml.indexOf('sistem/ai.js')) throw new Error('sistem/role.js harus dimuat sebelum sistem/ai.js');
if (skripHtml.indexOf('sistem/skenario.js') > skripHtml.indexOf('sistem/ai.js')) throw new Error('sistem/skenario.js harus dimuat sebelum sistem/ai.js');
if (!skripHtml.includes('sistem/sensor.js')) throw new Error('belum dimuat di index.html: sistem/sensor.js');
if (!skripHtml.includes('sistem/barbershop.js')) throw new Error('belum dimuat di index.html: sistem/barbershop.js');
if (!skripHtml.includes('sistem/medis.js')) throw new Error('belum dimuat di index.html: sistem/medis.js');
if (!skripHtml.includes('sistem/pertarungan.js')) throw new Error('belum dimuat di index.html: sistem/pertarungan.js');
if (skripHtml.indexOf('sistem/medis.js') > skripHtml.indexOf('bangunan/bangunan.js')) throw new Error('sistem/medis.js harus dimuat sebelum bangunan/bangunan.js');
if (skripHtml.indexOf('sistem/pertarungan.js') > skripHtml.indexOf('bangunan/bangunan.js')) throw new Error('sistem/pertarungan.js harus dimuat sebelum bangunan/bangunan.js');
if (skripHtml.indexOf('sistem/barbershop.js') > skripHtml.indexOf('bangunan/bangunan.js')) throw new Error('sistem/barbershop.js harus dimuat sebelum bangunan/bangunan.js');
if (skripHtml.indexOf('sistem/sensor.js') > skripHtml.indexOf('bangunan/bangunan.js')) throw new Error('sistem/sensor.js harus dimuat sebelum bangunan/bangunan.js');
if (!skripHtml.includes('kamera/kamera_ruangan.js')) throw new Error('belum dimuat di index.html: kamera/kamera_ruangan.js');
if (!skripHtml.includes('kamera/kamera_focus_on_selected_character.js')) throw new Error('belum dimuat di index.html: kamera/kamera_focus_on_selected_character.js');
if (skripHtml.indexOf('kamera/kamera.js') > skripHtml.indexOf('kamera/kamera_focus_on_selected_character.js')) {
  throw new Error('kamera/kamera.js harus dimuat sebelum kamera/kamera_focus_on_selected_character.js');
}
if (!html.includes('id="panelFokusKarakter"') || !html.includes('id="pilihFokusKarakter"') || !html.includes('id="daftarFokusKarakter"') || !html.includes('id="tombolFokusDefault"') || !html.includes('id="pilihPovFokusKarakter"') || !html.includes('id="grupPovFokusKarakter"') || !html.includes('id="pilihShotFokusKarakter"') || !html.includes('id="pilihLensaFokusKarakter"') || !html.includes('id="tombolPutarFokusKarakter"') || !html.includes('id="tombolGetarFokusKarakter"') || !html.includes('id="tombolResetFokusKarakter"')) {
  throw new Error('UI khusus panel pilih fokus karakter beserta seluruh menu POV/kamera belum lengkap di index.html');
}
if (!skripHtml.includes('karakter/pedagang_ikan.js') || !skripHtml.includes('karakter/pedagang_ayam.js') || !skripHtml.includes('karakter/pedagang_sayur_buah.js') || !skripHtml.includes('karakter/pedagang_tahu_tempe.js') || !skripHtml.includes('karakter/pedagang_kelapa.js') || !skripHtml.includes('karakter/pedagang_beras_telur.js')) {
  throw new Error('6 file karakter pedagang pasar (.js masing-masing) belum dimuat di index.html');
}
if (!html.includes('id="filterTipeKarakter"') || !html.includes('id="infoRoleKarakter"') || !html.includes('id="judulBagianKarakter"')) {
  throw new Error('UI rapi menu karakter & role pedagang pasar belum ada di index.html');
}
if (!html.includes('<details class="bagian" id="panelAnimasiGerakan">') || !html.includes('id="grupAnimasiGerakan"') || !html.includes('id="filterTipeAnimasi"') || !html.includes('id="tombolResetAnimasiGerakan"')) {
  throw new Error('Menu khusus Animasi Gerakan yang default menutup (tidak expand) belum lengkap di index.html');
}
const bagianPanelAside = html.split('<aside id="panelKontrol"')[1].split('</aside>')[0];
if (/<section\b[^>]*class="[^"]*\bbagian\b/.test(bagianPanelAside)) {
  throw new Error('Masih ada menu <section class="bagian"> yang belum punya toggle expand & tutup (<details>) di #panelKontrol');
}
if (!skripHtml.includes('sistem/controller.js')) throw new Error('belum dimuat di index.html: sistem/controller.js');
if (skripHtml.indexOf('sistem/kolisi.js') > skripHtml.indexOf('bangunan/bangunan.js')) throw new Error('sistem/kolisi.js harus dimuat sebelum bangunan/bangunan.js');
if (skripHtml.indexOf('kamera/kamera_ruangan.js') > skripHtml.indexOf('bangunan/bangunan.js')) throw new Error('kamera/kamera_ruangan.js harus dimuat sebelum bangunan/bangunan.js');

const ctx={}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('karakter/karakter.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('karakter/tokoh.js','utf8'),ctx);
for (const f of skripHtml.filter(s => s.startsWith('karakter/') && s !== 'karakter/karakter.js' && s !== 'karakter/tokoh.js')) {
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
}
for (const f of skripHtml.filter(s => s.startsWith('gaya_rambut/'))) {
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
}
vm.runInContext('this.T=DAFTAR_TOKOH;this.GR={DAFTAR_GAYA_RAMBUT,URUTAN_GAYA_RAMBUT,ambilDaftarGayaRambut,terapkanGayaRambut,pulihkanRambutAsli}',ctx);
for (const t of ctx.T) { ctx.buatKarakter(THREE,t); console.log('ok',t.nama); }
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
// Pastikan guard index.html tidak mengecek konstanta top-level via window.<CONST> (karena const tidak menempel ke window di browser)
if (/!window\.[A-Z0-9_]+\b/.test(html.split('<script>')[1].split('</script>')[0].replace(/!window\.THREE/g, ''))) {
  throw new Error('guard index.html memakai !window.<CONST>; gunakan typeof <CONST> === "undefined"');
}
ctx.buatKarakter(THREE);
console.log('karakter.js jalan, mesh:',mesh);

// Uji animasi: semua sudut harus berupa angka
const R=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z});}});
const J=()=>({position:R(),rotation:R()});
const L=()=>({bahu:J(),siku:J()}), K=()=>({paha:J(),lutut:J()});
const sd={pinggul:J(),badan:J(),kepala:J(),lenganKiri:L(),lenganKanan:L(),kakiKiri:K(),kakiKanan:K()};
vm.runInContext(fs.readFileSync('animasi/animasi.js','utf8')+';this.G=GERAKAN',ctx);
for (const f of skripHtml.filter(s => s.startsWith('animasi/') && s !== 'animasi/animasi.js')) {
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
}
vm.runInContext('this.DA=DAFTAR_ANIMASI;this.DAI=typeof DAFTAR_ANIMASI_IKAN!=="undefined"?DAFTAR_ANIMASI_IKAN:{};this.DK={cariTempatDudukTerdekat,cariKursiPenuhTerdekat,aturPenghuniTempatDuduk,ambilInfoTempatDuduk}',ctx);
for (const g of Object.keys(ctx.DA)) for (let t=0;t<5;t+=0.05) {
  ctx.animasikan({userData:{sendi:sd}},g,t);
  if (JSON.stringify(sd).includes('null')) throw new Error('nilai tidak valid: '+g);
}
if (!skripHtml.includes('animasi/smartphone_anim.js') || !skripHtml.includes('animasi/calling.js') || !skripHtml.includes('properti/elektronik/smartphone.js')) {
  throw new Error('animasi/smartphone_anim.js, animasi/calling.js, atau properti/elektronik/smartphone.js belum dimuat di index.html');
}
if (!ctx.DA.diam || !ctx.DA.jalan || !ctx.DA.lari || !ctx.DA.lambai || !ctx.DA.lompat || !ctx.DA.berenang || !ctx.DA.mengambang || !ctx.DA.duduk || !ctx.DA.duduk_santai || !ctx.DA.duduk_santai_masuk || !ctx.DA.duduk_santai_keluar || !ctx.DA.duduk_pos || !ctx.DA.duduk_pos_masuk || !ctx.DA.duduk_pos_keluar || !ctx.DA.duduk_ngopi || !ctx.DA.meniup_kopi || !ctx.DA.minum_kopi || !ctx.DA.smartphone || !ctx.DA.menelepon || !ctx.DA.duduk_cukur || !ctx.DA.duduk_cukur_masuk || !ctx.DA.duduk_cukur_keluar || !ctx.DA.duduk_tunggu || !ctx.DA.duduk_tunggu_masuk || !ctx.DA.duduk_tunggu_keluar || !ctx.DA.mencukur || !ctx.DA.dicukur || !ctx.DA.pukul_kanan || !ctx.DA.pukul_kiri || !ctx.DA.tendang || !ctx.DA.injak || !ctx.DA.tendang_bawah || !ctx.DA.kena_pukul || !ctx.DA.terkapar_pingsan || !ctx.DA.terkapar_tewas || !ctx.DA.terkapar_tandu || !ctx.DA.gotong_tandu || !ctx.DA.periksa_medis || !ctx.DA.dokter_stetoskop || !ctx.DA.suster_infus || !ctx.DA.pasien_dirawat || !ctx.DA.angkat_pasien || !ctx.DA.angkat_tandu || !ctx.DA.naik_ambulan || !ctx.DA.tarik_masuk_tandu || !ctx.DA.dorong_tandu || !ctx.DA.dorong_blankar || !ctx.DA.pasien_bangun_blankar || !ctx.DA.kabur_hutan || !ctx.DA.sembunyi_hutan || !ctx.DA.tangkap_borgol || !ctx.DA.terborgol_jalan || !ctx.DA.terborgol_diam || !ctx.DA.giring_polisi || !ctx.DA.masukkan_tahanan || !ctx.DA.masuk_mobil_tahanan || !ctx.DA.masuk_mobil || !ctx.DA.keluar_mobil || !ctx.DA.duduk_motor || !ctx.DA.masuk_motor || !ctx.DA.keluar_motor || !ctx.DA.duduk_skuter || !ctx.DA.masuk_skuter || !ctx.DA.keluar_skuter || !ctx.DA.jongkok || !ctx.DA.jalan_jongkok || !ctx.DA.tiarap || !ctx.DA.jalan_tiarap || !ctx.DA.jatuh_terpelanting || !ctx.DA.jatuh_meluncur || !ctx.DA.jatuh_terkapar || !ctx.DA.bangkit_jatuh) {
  throw new Error('pose/animasi di folder animasi/ belum terdaftar lengkap');
}
// Uji animasi smartphone_anim.js & calling.js (ambil dari saku -> tatap/scroll atau tekan nomor/tempel pipi/bicara -> masukkan lagi ke saku)
const karHPUji = ctx.buatKarakter(THREE, ctx.T[0]);
if (!karHPUji.userData.alatSmartphone) throw new Error('karakter.js belum memiliki slot alatSmartphone');
ctx.animasikan(karHPUji, 'smartphone', 0.1);
if (karHPUji.userData.alatSmartphone.visible) throw new Error('smartphone harus masih di saku (tersembunyi) pada awal pengambilan');
ctx.animasikan(karHPUji, 'smartphone', 4.0);
if (!karHPUji.userData.alatSmartphone.visible || !karHPUji.userData._sedangPakaiSmartphone || karHPUji.userData._sedangPakaiSmartphone.tahap !== 'scroll') {
  throw new Error('animasi smartphone gagal masuk ke tahap scroll dengan smartphone terlihat');
}
ctx.animasikan(karHPUji, 'smartphone', 7.2);
if (karHPUji.userData.alatSmartphone.visible) throw new Error('smartphone seharusnya kembali masuk saku pada akhir siklus');
ctx.animasikan(karHPUji, 'menelepon', 2.0);
if (!karHPUji.userData.alatSmartphone.visible || karHPUji.userData._sedangPakaiSmartphone.tahap !== 'tekan_nomor' || karHPUji.userData._sedangPakaiSmartphone.berbicara) {
  throw new Error('animasi calling.js gagal masuk tahap menekan nomor di layar');
}
ctx.animasikan(karHPUji, 'menelepon', 5.0);
if (!karHPUji.userData.alatSmartphone.visible || !karHPUji.userData._sedangPakaiSmartphone.berbicara) {
  throw new Error('animasi calling.js gagal mengaktifkan tahap menempel di pipi dan berbicara');
}
ctx.animasikan(karHPUji, 'menelepon', 9.2);
if (karHPUji.userData.alatSmartphone.visible) throw new Error('animasi calling.js seharusnya memasukkan smartphone kembali ke saku');
ctx.animasikan(karHPUji, 'diam', 0);
if (karHPUji.userData.alatSmartphone.visible || karHPUji.userData._sedangPakaiSmartphone) {
  throw new Error('beralih ke diam harus menyembunyikan alatSmartphone dan membersihkan state smartphone');
}
ctx.animasikan({ userData: { sendi: sd } }, 'duduk_santai', 0.2);
if (sd.pinggul.position.y > 0.24 || sd.kakiKiri.paha.rotation.x > -1.4 || sd.kakiKiri.lutut.rotation.x > 0.2) {
  throw new Error('pose duduk_santai harus duduk di tanah dengan kaki terlentang');
}
ctx.animasikan({ userData: { sendi: sd } }, 'duduk_pos', 0.2);
if (sd.pinggul.position.y < 0.55 || sd.kakiKiri.lutut.rotation.x < 1.2) {
  throw new Error('pose duduk_pos harus duduk di bangku Pos Ronda dengan lutut menekuk turun');
}
// Uji pose.js: penghalusan transisi eksponensial ketika dtHalus diberikan (tidak lompat langsung dalam 1 frame)
const karPoseUji = { userData: { sendi: { pinggul: J(), badan: J(), kepala: J(), lenganKiri: L(), lenganKanan: L(), kakiKiri: K(), kakiKanan: K() } } };
ctx.animasikan(karPoseUji, 'diam', 0, 0.016);
const yDiamPose = karPoseUji.userData.sendi.pinggul.position.y;
ctx.animasikan(karPoseUji, 'duduk_santai', 0.1, 0.016);
const ySatuFrame = karPoseUji.userData.sendi.pinggul.position.y;
if (ySatuFrame >= yDiamPose - 0.01 || ySatuFrame <= 0.22) {
  throw new Error('pose.js gagal menghaluskan transisi diam -> duduk_santai: y=' + ySatuFrame);
}
console.log('animasi.js & animasi/ jalan:', Object.keys(ctx.DA).join(', '));

// Uji face_rig.js & folder face_rig/: mimik ekspresi, kedipan kelopak mata, dan mulut berbicara
if (!skripHtml.includes('face_rig/face_rig.js')) throw new Error('belum dimuat di index.html: face_rig/face_rig.js');
if (skripHtml.indexOf('face_rig/face_rig.js') > skripHtml.indexOf('dunia/dunia.js')) throw new Error('face_rig/face_rig.js harus dimuat sebelum dunia/dunia.js');
vm.runInContext(fs.readFileSync('face_rig/face_rig.js', 'utf8'), ctx);
for (const f of skripHtml.filter(s => s.startsWith('face_rig/') && s !== 'face_rig/face_rig.js')) {
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
}
vm.runInContext('this.FR={DAFTAR_EKSPRESI_WAJAH,URUTAN_EKSPRESI_WAJAH,PENGOLAH_WAJAH,DAFTAR_FONEM_BICARA,VISIM_BICARA}', ctx);
for (const m of ['netral', 'senang', 'bahagia', 'tertawa', 'sedih', 'murung', 'marah', 'kaget', 'ngantuk', 'tidur', 'panik', 'meringis', 'senyum', 'menangis', 'bicara_marah', 'tewas', 'pingsan', 'wajah_terluka', 'wajah_memar']) {
  if (!ctx.FR.DAFTAR_EKSPRESI_WAJAH[m]) throw new Error('mimik face_rig/ belum terdaftar: ' + m);
}
for (const f of ['A', 'I', 'U', 'E', 'O', 'Zz', 'Tss', 'Em', 'eJ', 'Ek']) {
  if (!ctx.FR.DAFTAR_FONEM_BICARA.includes(f) || !ctx.FR.VISIM_BICARA[f]) {
    throw new Error('visem fonem bicara belum lengkap: ' + f);
  }
}
if (!ctx.FR.PENGOLAH_WAJAH.kelopak_kedip || !ctx.FR.PENGOLAH_WAJAH.mulut_bicara) {
  throw new Error('pengolah kelopak_kedip.js / mulut_bicara.js belum terdaftar');
}
const karWajah = ctx.buatKarakter(THREE, ctx.T[0]);
const wRig = karWajah.userData && karWajah.userData.wajah;
if (!wRig || !Array.isArray(wRig.mata) || wRig.mata.length < 2 || !wRig.mata[0].kelopakAtas || !wRig.mulut || !wRig.rongga) {
  throw new Error('rig wajah karakter.js tidak lengkap');
}
const stWajah = ctx.buatStateFaceRig();
ctx.perbaruiFaceRig(karWajah, stWajah, 0);
if (wRig.mata[0].kelopakAtas.visible || wRig.mata[0].kelopakBawah.visible) {
  throw new Error('kelopak mata harus tersembunyi bersih saat terbuka penuh');
}
const rotKelopakBuka = wRig.mata[0].kelopakAtas.rotation.x;
ctx.picuKedipWajah(stWajah);
ctx.perbaruiStateFaceRig(stWajah, 0.08);
ctx.perbaruiFaceRig(karWajah, stWajah, 0.08);
const rotKelopakKedip = wRig.mata[0].kelopakAtas.rotation.x;
if (!wRig.mata[0].kelopakAtas.visible || !(rotKelopakKedip > rotKelopakBuka + 0.5)) {
  throw new Error('kelopak mata tidak menutup saat berkedip: buka=' + rotKelopakBuka + ' kedip=' + rotKelopakKedip);
}
const stBicara = ctx.buatStateFaceRig();
stBicara.berbicara = true;
const skalaMulut = [];
for (const tb of [0.04, 0.14, 0.27, 0.42]) {
  ctx.perbaruiFaceRig(karWajah, stBicara, tb);
  const ronggaAktif = wRig.rongga.visible ? wRig.rongga : (wRig.ronggaBulat && wRig.ronggaBulat.visible ? wRig.ronggaBulat : null);
  if (!ronggaAktif || !Number.isFinite(ronggaAktif.scale.y)) {
    throw new Error('rongga mulut gagal aktif saat berbicara');
  }
  skalaMulut.push(ronggaAktif.scale.y);
}
if (Math.max(...skalaMulut) - Math.min(...skalaMulut) < 0.08) {
  throw new Error('mulut tidak bergerak saat berbicara: ' + skalaMulut.join(','));
}
for (const m of ctx.FR.URUTAN_EKSPRESI_WAJAH) {
  const stM = ctx.buatStateFaceRig();
  stM.mimik = m;
  const hM = ctx.perbaruiFaceRig(karWajah, stM, 0.35);
  if (!hM || !Number.isFinite(hM.kelopakTutup) || !Number.isFinite(wRig.mata[0].kelopakAtas.rotation.x)) {
    throw new Error('hasil face rig tidak valid untuk mimik: ' + m);
  }
  if (wRig.alis[0].mesh.position.y > wRig.alis[0].dasarY + 0.015) {
    throw new Error('alis terlalu tinggi menembus rambut pada mimik: ' + m);
  }
}
const stSedih = ctx.buatStateFaceRig();
stSedih.mimik = 'sedih';
ctx.perbaruiFaceRig(karWajah, stSedih, 0.2);
if (!wRig.bibir.visible || wRig.bibir.rotation.z > 1.0) {
  throw new Error('mimik sedih tidak membalik kurva bibir sedih');
}
// Uji 7 mimik face_rig baru: senyum, menangis, bicara_marah, tewas, pingsan, wajah_terluka, wajah_memar
const stSenyum = ctx.buatStateFaceRig();
stSenyum.mimik = 'senyum';
ctx.perbaruiFaceRig(karWajah, stSenyum, 0.2);
if (!wRig.bibir.visible || wRig.bibir.rotation.z <= 2.0) throw new Error('mimik senyum tidak mengaktifkan kurva senyum');

const stMenangis = ctx.buatStateFaceRig();
stMenangis.mimik = 'menangis';
ctx.perbaruiFaceRig(karWajah, stMenangis, 0.25);
if (!wRig.mata[0].airMata.visible) throw new Error('mimik menangis gagal menampilkan air mata');

const stBicaraMarah = ctx.buatStateFaceRig();
stBicaraMarah.mimik = 'bicara_marah';
const skalaBicaraMarah = [0.05, 0.20, 0.38].map(tb => {
  ctx.perbaruiFaceRig(karWajah, stBicaraMarah, tb);
  const rg = wRig.rongga.visible ? wRig.rongga : wRig.ronggaBulat;
  return rg.scale.y;
});
if (Math.max(...skalaBicaraMarah) - Math.min(...skalaBicaraMarah) < 0.08) {
  throw new Error('mimik bicara_marah tidak menggerakkan mulut secara dinamis');
}

const stTewas = ctx.buatStateFaceRig();
stTewas.mimik = 'tewas';
ctx.perbaruiFaceRig(karWajah, stTewas, 0.2);
if (!wRig.mata[0].mataX.visible || wRig.mata[0].irisGrup.visible) {
  throw new Error('mimik tewas gagal mengaktifkan mata silang (X_X)');
}

// Uji mimik wajah_memar tidak boleh menumpuk rotasi kepala (mencegah kepala berputar aneh antar-frame)
const stMemarUji = ctx.buatStateFaceRig();
stMemarUji.mimik = 'wajah_memar';
ctx.animasikan(karWajah, 'diam', 0, 1);
for (let fm = 0; fm < 12; fm++) ctx.perbaruiFaceRig(karWajah, stMemarUji, 0.2 + fm * 0.016);
if (Math.abs(karWajah.userData.sendi.kepala.rotation.x) > 0.25 || Math.abs(karWajah.userData.sendi.kepala.rotation.z) > 0.25) {
  throw new Error('perbaruiFaceRig wajah_memar menumpuk rotasi kepala: x=' + karWajah.userData.sendi.kepala.rotation.x);
}
const stPingsan = ctx.buatStateFaceRig();
stPingsan.mimik = 'pingsan';
ctx.perbaruiFaceRig(karWajah, stPingsan, 0.3);
if (!wRig.mata[0].irisGrup.visible || wRig.mata[0].irisGrup.position.y <= 0.02 || !wRig.mata[0].kelopakAtas.visible) {
  throw new Error('mimik pingsan gagal mengatur mata terkulai');
}

const stTerluka = ctx.buatStateFaceRig();
stTerluka.mimik = 'wajah_terluka';
ctx.perbaruiFaceRig(karWajah, stTerluka, 0.2);
if (!wRig.aksen.luka.visible || wRig.aksen.memar.visible) {
  throw new Error('mimik wajah_terluka gagal menampilkan plester & goresan luka');
}

const stMemar = ctx.buatStateFaceRig();
stMemar.mimik = 'wajah_memar';
ctx.perbaruiFaceRig(karWajah, stMemar, 0.2);
if (!wRig.aksen.memar.visible || wRig.aksen.luka.visible) {
  throw new Error('mimik wajah_memar gagal menampilkan memar di wajah');
}
const stBahagia = ctx.buatStateFaceRig();
stBahagia.mimik = 'bahagia';
ctx.perbaruiFaceRig(karWajah, stBahagia, 0.2);
if (!wRig.rongga.visible || !wRig.mata[0].kelopakBawah.visible || !wRig.gigi.visible) {
  throw new Error('mimik bahagia gagal mengaktifkan senyum & sipit kelopak bawah');
}
const stTertawa = ctx.buatStateFaceRig();
stTertawa.mimik = 'tertawa';
ctx.perbaruiFaceRig(karWajah, stTertawa, 0.12);
if (!wRig.gigi.visible || !wRig.lidah.visible || !wRig.mata[0].kelopakBawah.visible) {
  throw new Error('mimik tertawa tidak menampilkan gigi, lidah & kelopak bawah');
}
const stKaget = ctx.buatStateFaceRig();
stKaget.mimik = 'kaget';
ctx.perbaruiFaceRig(karWajah, stKaget, 0.12);
if (!wRig.ronggaBulat || !wRig.ronggaBulat.visible) {
  throw new Error('mimik kaget gagal mengaktifkan rongga mulut bulat');
}
const stMarah = ctx.buatStateFaceRig();
stMarah.mimik = 'marah';
ctx.perbaruiFaceRig(karWajah, stMarah, 0.2);
if (!wRig.rongga.visible || wRig.rongga.rotation.z < 2.5 || !wRig.gigi.visible) {
  throw new Error('mimik marah harus membentuk mulut kesal/menggeram terbalik + gigi rapat');
}
const stNgantuk = ctx.buatStateFaceRig();
stNgantuk.mimik = 'ngantuk';
const hNgantuk = ctx.perbaruiFaceRig(karWajah, stNgantuk, 0.5);
if (!hNgantuk || hNgantuk.kelopakTutup < 0.45) {
  throw new Error('mimik ngantuk tidak menurunkan kelopak mata');
}
const stTidur = ctx.buatStateFaceRig();
stTidur.mimik = 'tidur';
const hTidur = ctx.perbaruiFaceRig(karWajah, stTidur, 0.5);
if (!hTidur || hTidur.kelopakTutup !== 1 || !wRig.mata[0].kelopakAtas.visible) {
  throw new Error('mimik tidur harus menutup penuh kedua kelopak mata');
}
for (const fon of ['A', 'I', 'U', 'E', 'O', 'Zz', 'Tss', 'Em', 'eJ', 'Ek']) {
  const stFon = ctx.buatStateFaceRig();
  stFon.fonemBicara = fon;
  const hFon = ctx.perbaruiFaceRig(karWajah, stFon, 0.25);
  if (!hFon || stFon.fonemAktif !== fon) throw new Error('fonem bicara gagal diterapkan: ' + fon);
  if ((fon === 'Tss' || fon === 'Zz') && !wRig.gigi.visible) throw new Error('fonem ' + fon + ' harus menampilkan gigi rapat');
  if (fon === 'Em' && (!wRig.ronggaBulat.visible || wRig.gigi.visible)) throw new Error('fonem Em harus menutup mulut datar');
}
// Uji 17 ekspresi face_rig tambahan beserta fitur pupil, aksen rona/keringat, asimetri alis, & stabilitas kepala
const daftar17EkspresiBaru = [
  'takut', 'jijik', 'tersipu_malu', 'terharu', 'antusias', 'murka_geram',
  'kecewa', 'putus_asa', 'cemas', 'curiga', 'meremehkan', 'syok_dingin',
  'menahan_tangis', 'bingung', 'lelah', 'licik_manipulatif', 'stoik_tegas'
];
for (const m17 of daftar17EkspresiBaru) {
  if (!ctx.FR.DAFTAR_EKSPRESI_WAJAH[m17]) throw new Error('mimik 17 baru belum terdaftar: ' + m17);
  const st17 = ctx.buatStateFaceRig();
  st17.mimik = m17;
  ctx.animasikan(karWajah, 'diam', 0, 1);
  let h17 = null;
  for (let f17 = 0; f17 < 8; f17++) h17 = ctx.perbaruiFaceRig(karWajah, st17, 0.1 + f17 * 0.05);
  if (!h17) throw new Error('perbaruiFaceRig mengembalikan null untuk mimik: ' + m17);
  if (Math.abs(karWajah.userData.sendi.kepala.rotation.x) > 0.35 || Math.abs(karWajah.userData.sendi.kepala.rotation.z) > 0.35) {
    throw new Error('rotasi kepala menumpuk pada mimik: ' + m17);
  }
}
const cekMimik = (namaM, tb = 0.25) => {
  const stC = ctx.buatStateFaceRig();
  stC.mimik = namaM;
  return ctx.perbaruiFaceRig(karWajah, stC, tb);
};
cekMimik('tersipu_malu');
if (!wRig.aksen.rona.visible || Math.abs(wRig.mata[0].irisGrup.position.x) < 0.01) {
  throw new Error('mimik tersipu_malu gagal mengaktifkan rona pipi atau lirikan mata');
}
const hTakut = cekMimik('takut');
if (!wRig.aksen.keringat.visible || hTakut.irisScale >= 0.85) {
  throw new Error('mimik takut gagal menampilkan keringat dingin atau penyusutan pupil');
}
cekMimik('terharu');
if (!wRig.mata[0].airMata.visible || !wRig.aksen.rona.visible) {
  throw new Error('mimik terharu gagal menampilkan mata berkaca air mata & rona hangat');
}
cekMimik('menahan_tangis');
if (!wRig.mata[0].airMata.visible || !wRig.bibir.visible || wRig.bibir.rotation.z > 1.0) {
  throw new Error('mimik menahan_tangis gagal menampilkan air mata & bibir sedih bergetar');
}
cekMimik('curiga');
if (Math.abs(wRig.alis[0].mesh.position.y - wRig.alis[1].mesh.position.y) < 0.015) {
  throw new Error('mimik curiga gagal menerapkan asimetri alis kiri/kanan');
}
const hSyok = cekMimik('syok_dingin');
if (hSyok.kelopakTutup !== 0 || hSyok.irisScale > 0.70) {
  throw new Error('mimik syok_dingin gagal mengatur mata terbuka kaku & pupil mengecil');
}
cekMimik('licik_manipulatif');
if (!wRig.rongga.visible || Math.abs(wRig.mulut.rotation.z) < 0.15) {
  throw new Error('mimik licik_manipulatif gagal membentuk seringai miring');
}
console.log('face_rig.js & face_rig/ jalan:', ctx.FR.URUTAN_EKSPRESI_WAJAH.join(', '));
new vm.Script(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]);
if (!/buatTombolDunia\('Peta besar'[\s\S]*?setModeKamera\('ikuti'/.test(html)) {
  throw new Error('tombol Peta besar belum mengaktifkan mode kamera POV Ikuti Belakang (ikuti)');
}
console.log('sintaks index.html OK');

// Uji dunia dengan THREE serba-tiruan (hanya alur kode dan angka)
const apa = () => new Proxy(function(){}, { get:(o,k)=> k===Symbol.toPrimitive ? ()=>0 : k==='count' ? 4 : (k in o && k!=='length' && k!=='name') ? o[k] : (o[k]=apa()), set:(o,k,v)=>{o[k]=v;return true;}, apply:()=>apa(), construct:()=>apa() });
const hitung = [];
const T3 = new Proxy({}, { get:(o,k)=> k==='InstancedMesh' ? new Proxy(function(){}, {construct:(a,[g,m,n])=>{hitung.push(n);return apa();}}) : apa() });
vm.runInContext(fs.readFileSync('dunia/pohon.js','utf8')+';this.PHN={ATURAN_POHON,buatGeometriBatangCemara,buatGeometriDaunCemara,buatGeometriBatangRindang,buatGeometriDaunRindang,buatGeometriPohonKering,buatInstancedPohonRealistis}',ctx);
vm.runInContext(fs.readFileSync('dunia/dunia.js','utf8')+';this.D={jalurX,tinggiTanah,LOKASI}',ctx);
const d = ctx.buatDunia(T3); d.setCuaca('hujan'); d.perbarui(0.016,{x:0,y:0,z:0});
for (let x=-65;x<=65;x++) for (let z=-65;z<=65;z++) if (!Number.isFinite(ctx.D.tinggiTanah(x,z))) throw new Error('medan tidak valid');
const P = ctx.D.LOKASI.pabrik; if (Math.abs(ctx.D.tinggiTanah(P.x,P.z))>0.001) throw new Error('lahan pabrik tidak rata');
console.log('dunia.js jalan, jumlah [semak,batang,daun,awan]:', hitung.join(','));

if (!skripHtml.includes('dunia/daun.js')) throw new Error('belum dimuat di index.html: dunia/daun.js');
vm.runInContext(fs.readFileSync('sistem/proporsi.js','utf8')+';this.PR_SZ={ATURAN_PROPORSI,skalaProporsionalPeta,tinggiFisikKarakter}',ctx);
if (ctx.PR_SZ.tinggiFisikKarakter(ctx.PR_SZ.ATURAN_PROPORSI.skalaKarakterPeta) > 1.95) {
  throw new Error('proporsi tinggi manusia peta kebesaran');
}
vm.runInContext(fs.readFileSync('sistem/physics.js','utf8')+';this.PH={ATURAN_PHYSICS,evaluasiPermukaanFisik,perbaruiFisikaAirKarakter,hitungOrientasiMedan4Roda,perbaruiDinamikaLajuMobil,perbaruiFisikaSuspensiKendaraan}',ctx);
vm.runInContext(fs.readFileSync('sistem/lod.js','utf8')+';this.LD={ATURAN_LOD,hitungRentangKameraLOD,buatPengelolaLOD,perbaruiVisibilitasLODAktor,perbaruiVisibilitasLODKendaraan}',ctx);
vm.runInContext(fs.readFileSync('sistem/render_optimasi.js','utf8')+';this.RO={ATURAN_RENDER_OPTIMASI,bekukanMatriksStatis,buatPengelolaOptimasiRender}',ctx);
vm.runInContext(fs.readFileSync('sistem/waktu.js','utf8')+';this.WK={DAFTAR_WAKTU,ATURAN_WAKTU,tentukanFaseDariJam,formatJamWIB,buatSistemWaktu}',ctx);
vm.runInContext(fs.readFileSync('sistem/cuaca.js','utf8')+';this.CC={DAFTAR_CUACA,ATURAN_CUACA,hitungPaletCuacaWaktu,buatSistemCuaca}',ctx);
vm.runInContext(fs.readFileSync('dunia/matahari.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('dunia/bulan.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('dunia/awan.js','utf8'),ctx);
vm.runInContext(';this.SKY={ATURAN_MATAHARI,hitungPosisiMatahari,buatSistemMatahari,ATURAN_BULAN,hitungPosisiBulan,buatSistemBulan,ATURAN_AWAN,buatSistemAwan}',ctx);
vm.runInContext(fs.readFileSync('sistem/lighting.js','utf8')+';this.LT={ATURAN_CAHAYA,DAFTAR_LAMPU_OTONOM,bersihkanLampuOtonom,daftarkanLampuOtonom,buatBerkasVolumetrik,buatHaloRem,buatPendarTanahOtonom,aturIntensitasBerkasVolumetrik,buatSistemLighting}',ctx);
vm.runInContext(fs.readFileSync('sistem/particle.js','utf8')+';this.PTK={buatSistemPartikelApi}',ctx);
vm.runInContext(fs.readFileSync('dunia/daun.js','utf8')+';this.DN={ATURAN_DAUN,buatDaun}',ctx);
for (const jd of Object.keys(ctx.DN.ATURAN_DAUN.jenis)) {
  ctx.DN.buatDaun(T3, {add(){}}, { jenis: jd });
}
vm.runInContext(fs.readFileSync('properti/properti.js','utf8'),ctx);
for (const f of skripHtml.filter(s => s.startsWith('properti/') && s !== 'properti/properti.js')) {
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
}
vm.runInContext('this.PR=DAFTAR_PROPERTI;this.IK={DAFTAR_IKAN,buatIkan,ambilDaftarJenisIkan};this.TP={DAFTAR_TIPE_PROPERTI,TIPE_PROPERTI,ambilTipeProperti,kelompokkanProperti}',ctx);
ctx.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},strokeRect(){},beginPath(){},arc(){},ellipse(){},fill(){},stroke(){}})})};
for (const namaProp of Object.keys(ctx.PR)) {
  ctx.buatProperti(namaProp, T3, {add(){}});
  if (!ctx.TP.TIPE_PROPERTI[namaProp]) throw new Error('properti belum memiliki tipe di TIPE_PROPERTI: ' + namaProp);
}
const daftarUjiTipe = Object.keys(ctx.PR).filter(n => n !== 'buah');
const hasilKelompokProp = ctx.TP.kelompokkanProperti(daftarUjiTipe);
const totalKelompokProp = hasilKelompokProp.reduce((a, k) => a + k.item.length, 0);
if (totalKelompokProp !== daftarUjiTipe.length || hasilKelompokProp.length < 6) {
  throw new Error('pengelompokan tipe properti tidak lengkap');
}
if (!ctx.PR.penandaHarga || !ctx.PR.plangJalan || !ctx.PR.barberPole || !ctx.PR.mobilAmbulan || !ctx.PR.mobilPolisi || !ctx.PR.tanduMedis || !ctx.PR.blankar || !ctx.PR.borgol || !ctx.PR.selPenjara || !ctx.PR.ranjangPasien || !ctx.PR.monitorMedis || !ctx.PR.mejaResepsionis || !ctx.PR.lemariMedis || !ctx.PR.kursiStandby || !ctx.PR.cangkirKopi || !ctx.PR.alatPeriksa || !ctx.PR.smartphone || !ctx.PR.api || !ctx.PR.apiUnggun || !ctx.PR.batuUnggun || !ctx.PR.batangDuduk || !ctx.PR.tenda || !ctx.PR.kursiCukur || !ctx.PR.kursiTunggu || !ctx.PR.majalah || !ctx.PR.colokanListrik || !ctx.PR.lampuRuangan || !ctx.PR.alatCukur || !ctx.PR.posterRambut || !ctx.PR.hiasanDinding || !ctx.PR.tumpukanRambut || !ctx.PR.bankRambut || !ctx.PR.sapuBarbershop || !ctx.PR.parkiranBarbershop || !ctx.PR.wafer || !ctx.PR.snackTabung || !ctx.PR.cokelat || !ctx.PR.apel || !ctx.PR.pisang || !ctx.PR.semangka || !ctx.PR.anggur || !ctx.PR.ikanSegar || !ctx.PR.ayamPotong || !ctx.PR.sayuranSegar || !ctx.PR.tahuTempe || !ctx.PR.kelapaSegar || !ctx.PR.berasKarung || !ctx.PR.telurTray || !ctx.PR.timbanganPasar || !ctx.PR.halamanParkir || !ctx.PR.mobilParkir || !ctx.PR.motorParkir || !ctx.PR.palangParkir || !ctx.PR.troli || Object.keys(ctx.PR).length < 72) {
  throw new Error('properti smartphone/pasar/snack/buah/parkir/barbershop/ambulan/tanduMedis/rumahSakit/perkemahan belum terdaftar lengkap');
}
// Uji api.js, particle.js (firespark & asap), tenda.js, batuUnggun, batangDuduk, & padam saat hujan/disiram air
if (!skripHtml.includes('sistem/particle.js') || skripHtml.indexOf('sistem/particle.js') > skripHtml.indexOf('properti/fasilitas/api.js')) {
  throw new Error('sistem/particle.js harus dimuat di index.html sebelum properti/fasilitas/api.js');
}
const gApiUji = ctx.buatProperti('apiUnggun', THREE);
const tendaUji = ctx.buatProperti('tenda', THREE);
if (!gApiUji || !gApiUji.userData || !gApiUji.userData.apiUnggun || !gApiUji.userData.apiUnggun.partikel || !tendaUji || tendaUji.children.length < 15) {
  throw new Error('properti apiUnggun/particle/tenda tidak lengkap');
}
for (let f = 0; f < 10; f++) gApiUji.userData.apiUnggun.perbarui(0.08, { hujan: false });
const sparksAktif = gApiUji.userData.apiUnggun.partikel.poolPercikan.some(p => p.aktif);
const asapAktif = gApiUji.userData.apiUnggun.partikel.poolAsap.some(p => p.aktif);
if (!sparksAktif || !asapAktif || gApiUji.userData.apiUnggun.padam) {
  throw new Error('firespark atau asap api unggun gagal aktif pada cuaca cerah');
}
for (let h = 0; h < 30; h++) gApiUji.userData.apiUnggun.perbarui(0.1, { hujan: true });
const uapBasahAktif = gApiUji.userData.apiUnggun.partikel.poolUapPadam.some(p => p.aktif);
if (!gApiUji.userData.apiUnggun.padam || gApiUji.userData.apiUnggun.intensitas > 0.02 || !uapBasahAktif) {
  throw new Error('api unggun gagal padam & mengeluarkan uap saat terkena hujan');
}
for (let c = 0; c < 30; c++) gApiUji.userData.apiUnggun.perbarui(0.1, { hujan: false });
if (gApiUji.userData.apiUnggun.padam) {
  throw new Error('api unggun gagal menyala kembali saat hujan reda');
}
gApiUji.userData.apiUnggun.siramAir(1.0);
if (!gApiUji.userData.apiUnggun.padam) {
  throw new Error('api unggun gagal padam ketika disiram air');
}
const gPlangUji = ctx.buatProperti('plangJalan', THREE, null, { nama: 'Jl. Raya Utama', berkas: 'dunia/jalan/raya_utama.js', jenis: 'raya' });
if (!gPlangUji || !gPlangUji.children || gPlangUji.children.length < 10) {
  throw new Error('properti plangJalan tidak lengkap');
}
const plangTiangTembus = gPlangUji.children.some(m => m && m.position && m.scale && m.scale.y > 1.8 && (m.position.y + m.scale.y * 0.5) > 2.38);
if (plangTiangTembus) {
  throw new Error('tiang plangJalan masih menembus papan nama jalan');
}
console.log('properti.js jalan, jumlah:', Object.keys(ctx.PR).length);
vm.runInContext(fs.readFileSync('sistem/kolisi.js','utf8')+';this.KL={ATURAN_KOLISI,RINTANGAN_3D,tambahKolisi3D,ambilStatistikGridKolisi,hitungKotakHumanoid,dorongKeluarKolisi3D,gerakDenganKolisi3D,gerakMobilDenganKolisi3D,sinkronKotakKendaraan,perbaruiSemuaKendaraanDinamis,buatPreviewKolisi}',ctx);
vm.runInContext(fs.readFileSync('sistem/constraints.js','utf8')+';this.CT={STATUS_MEDIS_TERLARANG_KEJAR,STATUS_NONAKTIF_TUGAS,BATASAN_KEWENANGAN,CONSTRAINT_LARANGAN_AREA_KEBAKARAN,CONSTRAINT_WAKTU_HARIAN,ambilInfoPertarunganKarakter,ambilStatusTargetPertarungan,apakahKarakterTakBerdayaTugas,apakahPenjahatTakBerdayaMedis,cekKewenanganMenjalankanTugas,cekKewenanganKejarPenjahat,ambilBatasanKewenangan,validasiAksiKewenangan,apakahNPCDilarangMasukArea,apakahWaktuIstirahatWarga,apakahLampuJalanWajibNyala,ambilAturanWaktuHarian,cekConstraintWaktuAktivitas}',ctx);
vm.runInContext(fs.readFileSync('sistem/role.js','utf8')+';this.RL={DAFTAR_ROLE,ambilRoleKarakter,ambilDaftarTugasRole,ambilSemuaRole}',ctx);
vm.runInContext(fs.readFileSync('sistem/skenario.js','utf8'),ctx);
for (const fSk of skripHtml.filter(s => s.startsWith('sistem/skenario/'))) {
  vm.runInContext(fs.readFileSync(fSk,'utf8'),ctx);
}
vm.runInContext(';this.SK={ATURAN_SKENARIO,DAFTAR_SKENARIO,tentukanTindakanHansip,apakahKendaraanTidakWajar,tentukanTindakanSupirAmbulan,evaluasiSkenarioDunia,evaluasiSkenarioUntukRole,ambilTugasKontekstualAktor,ambilSkenarioAktif}',ctx);
vm.runInContext(fs.readFileSync('sistem/ai.js','utf8')+';this.AI={ATURAN_AI,ZONA_BANGUNAN_AI,DAFTAR_NPC_AI,DAFTAR_UNIT_POLISI_AI,DAFTAR_HANSIP_AI,bersihkanAI,bersihkanPolisiAI,bersihkanHansipAI,inisialisasiWargaKotaAI,daftarkanNPCAI,daftarkanUnitPolisiAI,daftarkanHansipAI,apakahAktorDikendalikanAI,apakahAktorSedangBerjalanAI,apakahAktorBertugasPolisi,apakahAktorBertugasHansip,ambilInfoPolisiAktif,ambilInfoHansipAktif,buatRuteAI,rencanakanRuteKeluarMasuk,_rutePintasanPenjahat,_rutePenjahatCariKorban,cariJalurAStarLokal,navigasiLangkahAI,perbaruiSemuaAI}',ctx);
vm.runInContext(fs.readFileSync('sistem/polisi_lalulintas.js','utf8')+';this.PL={DAFTAR_POLISI_LALULINTAS,bersihkanPolisiLaluLintas,daftarkanPolisiLaluLintas,ambilUnitPolisiLaluLintasSiaga,ambilInfoPolisiLaluLintasAktif,tugaskanPolisiLaluLintasKeTkp,perbaruiSemuaPolisiLaluLintas}',ctx);
vm.runInContext(fs.readFileSync('sistem/status.js','utf8')+';this.ST={STATUS_SISTEM,aturTampilStatus,toggleTampilStatus,kumpulkanStatusRealtime,perbaruiOverlayStatus3D,resetPelacakStatus,resetPelacakStatusEntitas}',ctx);
vm.runInContext(fs.readFileSync('sistem/ai_autofix.js','utf8')+';this.AF={AI_AUTOFIX,aturAIAutoFix,resetAIAutoFix,ambilRingkasanAIAutoFix,perbaruiAIAutoFix}',ctx);
vm.runInContext(fs.readFileSync('sistem/sensor.js','utf8')+';this.SN={ATURAN_SENSOR,DAFTAR_PALANG_SENSOR,daftarkanPalangSensor,daftarkanSemuaPalangSensor,apakahKendaraanMemicuSensor,perbaruiSensor}',ctx);
vm.runInContext(fs.readFileSync('sistem/barbershop.js','utf8')+';this.BB={DAFTAR_BARBERSHOP,bersihkanBarbershop,daftarkanStasiunBarbershop,ambilStasiunBarberSibuk,mulaiCukurRambut,mulaiBersihkanRambut,batalkanCukurRambut,apakahSedangCukur,perbaruiBarbershop}',ctx);
vm.runInContext(fs.readFileSync('sistem/medis.js','utf8')+';this.MD={DAFTAR_UNIT_MEDIS,bersihkanMedis,daftarkanUnitMedis,panggilTimMedis,apakahMedisAktif,apakahAktorSedangBertugasMedis,perbaruiMedis,_titikParkirAmbulan}',ctx);
vm.runInContext(fs.readFileSync('sistem/pertarungan.js','utf8')+';this.PTG={ATURAN_PERTARUNGAN,DAFTAR_TARGET_PERTARUNGAN,bersihkanPertarungan,daftarkanTargetPertarungan,sinkronDaftarTargetAktor,cariTargetSerangTerdekat,apakahSedangMenyerang,ambilStatusAksiPemain,apakahAktorDalamPertarungan,ambilEkspresiTarget,picuSeranganX,terapkanSeranganNPC,perbaruiPertarungan}',ctx);
vm.runInContext(fs.readFileSync('sistem/pantai.js','utf8')+';this.PN={SISTEM_PANTAI,bersihkanSistemPantai,hitungTinggiOmbakPantai,daftarkanSistemPantai,apakahAktorPantai,perbaruiSistemPantai}',ctx);
vm.runInContext(fs.readFileSync('sistem/aturan_ikan.js','utf8')+';this.AIK={UKURAN_IKAN,URUTAN_UKURAN_IKAN,ATURAN_IKAN,ambilAturanUkuranIkan,daftarAturanUkuranIkan,aturUkuranStrikeManual,pilihUkuranIkanUntukStrike}',ctx);
vm.runInContext(fs.readFileSync('sistem/phisics_ikan.js','utf8')+';this.PI={ATURAN_PHISICS_IKAN,buatStateFisikaIkan,perbaruiFisikaSatuIkan}',ctx);
vm.runInContext(fs.readFileSync('sistem/phisics_koja.js','utf8')+';this.PKJ={ATURAN_PHISICS_KOJA,buatStateFisikaKoja,perbaruiFisikaKoja}',ctx);
vm.runInContext(fs.readFileSync('sistem/vfx_ikan_berenang.js','utf8')+';this.VI={buatSistemVfxIkanBerenang}',ctx);
vm.runInContext(fs.readFileSync('sistem/danau.js','utf8')+';this.DN_M={SISTEM_DANAU,bersihkanSistemDanau,daftarkanSistemDanau,apakahAktorDanau,ambilDaftarIkanDanau,pilihKameraIkan,ambilTargetKameraIkan,picuStrikePemancing,perbaruiSistemDanau}',ctx);
vm.runInContext(fs.readFileSync('sistem/hantu.js','utf8')+';this.HT={SISTEM_HANTU,bersihkanSistemHantu,daftarkanSistemHantu,apakahAktorHantu,perbaruiSistemHantu}',ctx);
vm.runInContext(fs.readFileSync('sistem/masjid.js','utf8')+';this.MS={AREA_DALAM_MASJID,SISTEM_MASJID,apakahDiDalamMasjid,aturAlasKakiKarakter,terapkanAturanAlasKakiMasjid,bersihkanSistemMasjid,daftarkanSistemMasjid,apakahAktorMasjid,perbaruiSistemMasjid}',ctx);
vm.runInContext(fs.readFileSync('sistem/lift.js','utf8')+';this.LF={DAFTAR_LIFT,bersihkanLift,daftarkanLift,apakahSedangNaikLift,ambilInfoLiftAktif,cariLiftTerdekat,mulaiNaikLift,perbaruiSistemLift}',ctx);
vm.runInContext(fs.readFileSync('sistem/aktivitas_npc.js','utf8')+';this.AKT={PETA_GERAK_TUGAS_TOKOH,PETA_ALAT_TANGAN_TOKOH,ambilGerakTugasAktor,pasangAlatTanganAktor,ambilStateFaceRigAktor}',ctx);
vm.runInContext(fs.readFileSync('sistem/alam_aktor.js','utf8')+';this.ALM={DAFTAR_AKTOR_ALAM,inisialisasiAktorAlam,perbaruiAktorAlam,bersihkanAktorAlam}',ctx);
vm.runInContext(fs.readFileSync('sistem/vfx/vfx_kebakaran.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/vfx/vfx_semprot_air.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/vfx/vfx_kendaraan_rusak.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/vfx/vfx_renovasi.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/vfx/vfx_pemakaman.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/spbu.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/bengkel_mobil.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/bengkel_motor.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/tambal_ban.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/tukang_parkir.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/kendaraan_kru.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/tukang_bangunan.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/evakuasi_kebakaran.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/kebakaran.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/outfit_duka.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('sistem/pemakaman.js','utf8'),ctx);
vm.runInContext(';this.PMK={URUTAN_FASE_PEMAKAMAN,ATURAN_PEMAKAMAN,SISTEM_PEMAKAMAN,picuSkenarioPemakaman,lompatFasePemakaman,aturAutoPemakaman,perbaruiSistemPemakaman,ambilRingkasanPemakaman,ambilTargetKameraPemakaman,terimaJenazahDariMedis,bersihkanSistemPemakaman,DAFTAR_EVAKUASI_API,mulaiEvakuasiKebakaran,akhiriEvakuasiKebakaran,perbaruiEvakuasiKebakaran,ambilRingkasanEvakuasiApi,apakahAktorEvakuasiApi,terapkanOutfitDuka,pulihkanOutfitDuka,pulihkanSemuaOutfitDuka,jumlahAktorBeroutfitDuka,CONSTRAINT_DUKA_CITA,apakahSedangProsesPemakaman,apakahAktivitasNPCDipauseDuka}',ctx);
vm.runInContext(';this.SIM={ATURAN_SPBU,picuNPCIsiBensin,perbaruiSistemSPBU,ambilRingkasanSPBU,cobaIsiBensinPemain,ATURAN_BENGKEL_MOBIL,picuMobilRusak,perbaruiBengkelMobil,ambilRingkasanBengkelMobil,ATURAN_BENGKEL_MOTOR,picuMotorRusak,perbaruiBengkelMotor,ambilRingkasanBengkelMotor,ATURAN_TAMBAL_BAN,DAFTAR_RANJAU_PAKU,hitungDurasiTambal,tebarRanjauPaku,bersihkanSemuaRanjauPaku,picuBanBocor,periksaRanjauPakuKendaraan,perbaruiSistemTambalBan,ambilRingkasanTambalBan,DAFTAR_TUKANG_PARKIR,perbaruiTukangParkir,ambilRingkasanTukangParkir,ATURAN_RENOVASI,daftarkanMarkasKonstruksi,panggilRenovasiBangunan,perbaruiTukangBangunan,ambilRingkasanRenovasi,ambilTargetKameraKonstruksi,ATURAN_KEBAKARAN,LOKASI_TERLARANG_KEBAKARAN,PENYEBAB_KEBAKARAN,apakahLokasiBolehTerbakar,daftarLokasiBolehTerbakar,cariSumberAirTerdekat,ambilZonaTerlarangKebakaran,apakahTitikDiAreaKebakaran,apakahLokasiSedangKebakaran,picuKebakaran,perbaruiSistemKebakaran,ambilRingkasanKebakaran,buatVfxKebakaran,terapkanHangusBangunan,pulihkanMaterialBangunan,picuPenjahatTebarPaku}',ctx);
vm.runInContext(fs.readFileSync('sistem/katalog_proyek.js','utf8')+';this.KAT={DAFTAR_FILE_PROYEK,PETA_FILE_PROPERTI,ambilFileProperti,cariFileProyek,ringkasanKatalogProyek}',ctx);
vm.runInContext(fs.readFileSync('kamera/kamera_ruangan.js','utf8')+';this.KR={ATURAN_KAMERA_RUANGAN,DAFTAR_RUANGAN,ruanganAktif}',ctx);
vm.runInContext(fs.readFileSync('bangunan/bangunan.js','utf8'),ctx);
for (const f of skripHtml.filter(s => s.startsWith('bangunan/') && s !== 'bangunan/bangunan.js')) {
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
}
vm.runInContext('this.B={RINTANGAN,RENCANA,TERBANGUN,DAFTAR_KENDARAAN}',ctx);
vm.runInContext(fs.readFileSync('dunia/alam.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('dunia/bentuk_jalan.js','utf8')+';this.BJ={ATURAN_BENTUK_JALAN,haluskanKurvaJalan,cacahKurvaBentukJalan,hitungFrameKurvaJalan,adalahTikunganLSimpang}',ctx);
vm.runInContext(fs.readFileSync('dunia/jalan_raya.js','utf8')+';this.JR={ATURAN_JALAN_RAYA,haluskanJalurJalanRaya,cacahPolylineJalan,buatJalanRaya}',ctx);
vm.runInContext(fs.readFileSync('dunia/jalan_setapak.js','utf8')+';this.JS={ATURAN_JALAN_SETAPAK,haluskanJalurSetapak,buatJalanSetapak}',ctx);
vm.runInContext(fs.readFileSync('dunia/dasar_pondasi.js','utf8')+';this.DP={ATURAN_PONDASI,pilihGayaPondasi,buatDasarPondasi}',ctx);
vm.runInContext(fs.readFileSync('dunia/jalan.js','utf8'),ctx);
for (const f of skripHtml.filter(s => s.startsWith('dunia/jalan/'))) {
  if (skripHtml.indexOf(f) < skripHtml.indexOf('dunia/jalan.js') || skripHtml.indexOf(f) > skripHtml.indexOf('dunia/peta.js')) {
    throw new Error('urutan script jalan tidak valid di index.html: ' + f);
  }
  vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
}
vm.runInContext('this.JL_DATA={JENIS_JALAN,DAFTAR_JALAN,JALAN,ANGKAT,jarakRuas,tinggiJaringTanah,tinggiDiJalan,tinggiPendekatanJembatan,temukanPersimpanganJalanBesar,diPersimpanganJalanBesar,cariJalanDiTitik,buatModelJalanEtalase}',ctx);
vm.runInContext(fs.readFileSync('dunia/terrain.js','utf8')+';this.TR={ATURAN_TERRAIN,DAFTAR_GUNUNG,hitungTinggiTerrainDasar,ambilWarnaTerrain}',ctx);
vm.runInContext(fs.readFileSync('dunia/peta.js','utf8')+';this.M={LOKASI_PETA,tinggiPeta,tinggiPermukaanPeta,tinggiTanahNyataPeta,pijakan,sungaiZ}',ctx);
if (!ctx.TR.DAFTAR_GUNUNG || ctx.TR.DAFTAR_GUNUNG.length < 4) {
  throw new Error('DAFTAR_GUNUNG di dunia/terrain.js belum lengkap');
}
const hGunungTeh = ctx.M.tinggiPeta(-55, 340);
const hGunungPinus = ctx.M.tinggiPeta(148, 350);
if (hGunungTeh < 65 || hGunungPinus < 65) {
  throw new Error('gunung di belakang kebun teh & hutan pinus terlalu rendah: ' + hGunungTeh.toFixed(1) + ', ' + hGunungPinus.toFixed(1));
}
if (ctx.JL_DATA.DAFTAR_JALAN.length < 14 || ctx.JL_DATA.DAFTAR_JALAN.length !== ctx.JL_DATA.JALAN.length) {
  throw new Error('daftar jalan modular dunia/jalan/*.js belum lengkap: ' + ctx.JL_DATA.DAFTAR_JALAN.length);
}
for (const d of ctx.JL_DATA.DAFTAR_JALAN) {
  if (!d.nama || !d.berkas || !fs.existsSync(d.berkas)) throw new Error('berkas/nama jalan tidak valid: ' + JSON.stringify(d));
  const mEtalase = ctx.JL_DATA.buatModelJalanEtalase(THREE, d);
  if (!mEtalase || !mEtalase.children || mEtalase.children.length < 4) {
    throw new Error('buatModelJalanEtalase gagal membangun etalase untuk ' + d.id);
  }
}
if (!html.includes('id="grupJalanEtalase"') || !html.includes("plangJalan: 'Plang Jalan'")) {
  throw new Error('menu Etalase Jalan atau Plang Jalan belum terpasang di index.html');
}
const badanReset = html.match(/function resetSeleksiEtalase\(\)\s*\{([\s\S]*?)\}/);
if (!badanReset || badanReset[1].includes('resetSeleksiEtalase()') || !badanReset[1].includes("setPropertiAktif('')") || !badanReset[1].includes("setJalanAktif('')")) {
  throw new Error('fungsi resetSeleksiEtalase di index.html bermasalah atau rekursif');
}
const cekNamaJalan = ctx.JL_DATA.cariJalanDiTitik(-50, 135);
if (!cekNamaJalan || cekNamaJalan.nama !== 'Jl. Raya Selatan' || cekNamaJalan.berkas !== 'dunia/jalan/raya_selatan.js') {
  throw new Error('cariJalanDiTitik gagal mengidentifikasi nama & berkas jalan: ' + JSON.stringify(cekNamaJalan));
}
if (!(ctx.JL_DATA.JENIS_JALAN.setapak.angkat < ctx.JL_DATA.JENIS_JALAN.raya.angkat && ctx.JL_DATA.JENIS_JALAN.raya.angkat < ctx.JL_DATA.JENIS_JALAN.tol.angkat)) {
  throw new Error('urutan tinggi lapisan jalan salah (setapak harus di bawah raya)');
}
if (!ctx.JR.buatJalanRaya || !ctx.JS.buatJalanSetapak || !ctx.DP.buatDasarPondasi) {
  throw new Error('jalan_raya.js, jalan_setapak.js, atau dasar_pondasi.js belum termuat');
}
const kurvaUjiRaya = ctx.JR.haluskanJalurJalanRaya([[0, 0], [0, 30], [30, 30]], 9, 10);
if (kurvaUjiRaya.length <= 10) throw new Error('haluskanJalurJalanRaya tidak menghaluskan belokan');
const grupPondasiUji = new THREE.Group();
const pondasiPos = ctx.DP.buatDasarPondasi(THREE, grupPondasiUji, { nama: 'Pos ronda', x: -110, z: -58, r: 10 }, { tanpaKolisi: true });
if (!pondasiPos || !grupPondasiUji.children.length) throw new Error('dasar_pondasi.js gagal membangun pelat pondasi');
if (ctx.JL_DATA.temukanPersimpanganJalanBesar().length < 7) throw new Error('deteksi persimpangan seamless jalan_raya.js tidak lengkap');
const hJembRamp = ctx.JL_DATA.tinggiPendekatanJembatan(0, ctx.M.sungaiZ(0) + 22);
if (!(hJembRamp > 0.25 && hJembRamp < 0.58)) throw new Error('tanjakan pendekatan jembatan tidak landai: ' + hJembRamp);
const grupJalanUji = new THREE.Group();
const jmlKolisiSebelumUjiJalan = ctx.KL.RINTANGAN_3D.length;
vm.runInContext('this._buatJaringanJalan = buatJaringanJalan', ctx);
const penandaJalanUji = ctx._buatJaringanJalan(THREE, grupJalanUji, { tinggiTanah: ctx.M.tinggiPeta, fungsiSungaiZ: ctx.M.sungaiZ, bahan: w => new THREE.MeshLambertMaterial({ color: w }) });
const punyaAspalRaya = grupJalanUji.children.some(m => m && m.material && m.material.color === 0x4a4e53 && m.geometry && m.geometry.attributes && m.geometry.attributes.position && m.geometry.attributes.position.count > 100);
if (!punyaAspalRaya) throw new Error('permukaan aspal jalan raya (0x4a4e53) hilang di jalan_raya.js');
if (!penandaJalanUji || !penandaJalanUji.children || penandaJalanUji.children.length < 30) {
  throw new Error('penanda jalan & label simpul belum dibuat oleh buatPlangDanPenandaJalan');
}
if (!ctx.KL.RINTANGAN_3D.slice(jmlKolisiSebelumUjiJalan).some(b => b.kategori === 'jalan')) {
  throw new Error('kotak kolisi koridor jalan belum terdaftar');
}
ctx.KL.RINTANGAN_3D.length = jmlKolisiSebelumUjiJalan;
const spBelakangPerumahan = ctx.JL_DATA.temukanPersimpanganJalanBesar().find(p => Math.abs(p.x - (-72)) < 2 && Math.abs(p.z - (-140)) < 2);
if (!spBelakangPerumahan || !ctx.BJ.adalahTikunganLSimpang(spBelakangPerumahan)) {
  throw new Error('tikungan L di belakang Perumahan (-72, -140) harus terdeteksi sebagai tikungan melengkung L');
}
const defBandara = ctx.JL_DATA.DAFTAR_JALAN.find(d => d.id === 'raya_bandara');
const halusBandara = ctx.BJ.haluskanKurvaJalan(defBandara.titik, defBandara.radiusTikungan || 10, 10);
if (halusBandara.some(([bx, bz]) => bx > 189.5 && bz < -159)) {
  throw new Error('Jl. Raya Bandara masih masuk menimpa pelat Bandara');
}
const defSelatan = ctx.JL_DATA.DAFTAR_JALAN.find(d => d.id === 'raya_selatan');
const halusSelatan = ctx.BJ.haluskanKurvaJalan(defSelatan.titik, defSelatan.radiusTikungan || 8.5, 10);
if (halusSelatan.some(([sx, sz]) => sx > 210.5 && sz > 140.5)) {
  throw new Error('Jl. Raya Selatan masih menimpa pelat tenda Camping ground');
}
const kurvaRayaUtama = ctx.JL_DATA.DAFTAR_JALAN.find(d => d.id === 'raya_utama');
const titikHalusUtama = ctx.BJ.haluskanKurvaJalan(kurvaRayaUtama.titik, kurvaRayaUtama.radiusTikungan || 18, 12);
if (titikHalusUtama.length <= 15 || ctx.M.tinggiPeta(-142, -26) < -0.2) {
  throw new Error('Jl. Raya Utama sisi Pos ronda belum melengkung aman dari sungai');
}
const defDanau = ctx.JL_DATA.DAFTAR_JALAN.find(d => d.id === 'setapak_danau');
const halusDanau = ctx.BJ.haluskanKurvaJalan(defDanau.titik, defDanau.radiusTikungan || 8, 10);
if (halusDanau.some(([dx, dz]) => Math.abs(dx - (-135)) < 24.5 && Math.abs(dz - 150) < 24.5)) {
  throw new Error('Setapak Danau masih menabrak kotak pelat Pabrik (-135, 150, r=24)');
}
if (!ctx.JL_DATA.diPersimpanganJalanBesar(0, 135) || ctx.JL_DATA.diPersimpanganJalanBesar(50, 135)) {
  throw new Error('deteksi persimpangan jalan besar tidak akurat');
}
const M=ctx.M;
for (const L of M.LOKASI_PETA) {
  if (Math.abs(L.x)>390||Math.abs(L.z)>390) throw new Error('di luar peta: '+L.nama);
  if (L.r && Math.abs(M.tinggiPeta(L.x,L.z))>0.01) console.log('PERHATIAN lahan tidak rata:',L.nama,M.tinggiPeta(L.x,L.z).toFixed(2));
}
const A=M.LOKASI_PETA.filter(L=>L.r);
for (let i=0;i<A.length;i++) for (let j=i+1;j<A.length;j++)
  if (Math.hypot(A[i].x-A[j].x,A[i].z-A[j].z) < A[i].r+A[j].r) console.log('PERHATIAN bertumpuk:',A[i].nama,A[j].nama);
vm.runInContext('this.J={JALAN,JENIS_JALAN,jarakRuas}',ctx);
for (const [jenis,t] of ctx.J.JALAN) for (let i=1;i<t.length;i++) {
  const a=t[i-1], b=t[i], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  for (let k=0;k<=n;k++) { const x=a[0]+(b[0]-a[0])*k/n, z=a[1]+(b[1]-a[1])*k/n;
    if (M.pijakan(x,z)===null) throw new Error('jalan putus '+jenis+' '+x.toFixed(0)+','+z.toFixed(0)); }
  if (jenis!=='setapak') for (const L of M.LOKASI_PETA) if (L.r) {
    const sela=ctx.J.jarakRuas(L.x,L.z,a,b)-L.r-ctx.J.JENIS_JALAN[jenis].lebar/2;
    if (sela<0) console.log('PERHATIAN jalan menimpa lahan:',L.nama,jenis,JSON.stringify([a,b]),sela.toFixed(1));
  }
}
if (fs.readFileSync('dunia/peta.js', 'utf8').includes('CircleGeometry')) throw new Error('dunia/peta.js masih memakai CircleGeometry bulat untuk lahan');
if (M.pijakan(-240,190)!==null) throw new Error('danau tidak berair');
;ctx.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},strokeRect(){},beginPath(){},arc(){},ellipse(){},fill(){},stroke(){}})})};
const petaObj = ctx.buatPeta(T3);
console.log('peta.js jalan, lokasi:',M.LOKASI_PETA.length);
if (M.pijakan(130, -19.1) === null) throw new Error('halaman parkir supermarket jalur tengah harus bisa dilewati');

// Uji sistem LOD: rentang near/far dinamis & visibilitas objek berdasar jarak kamera
const lodDalam = ctx.LD.hitungRentangKameraLOD(5, { dalamRuangan: true, diPeta: true });
const lodDekat = ctx.LD.hitungRentangKameraLOD(36, { diPeta: true });
const lodJauh = ctx.LD.hitungRentangKameraLOD(900, { diPeta: true });
if (!(lodDalam.near < lodDekat.near && lodDekat.near < lodJauh.near && lodDalam.far < lodJauh.far)) {
  throw new Error('tingkat near/far LOD kamera tidak terurut');
}
if (!petaObj.lod) throw new Error('lod belum terpasang pada buatPeta');
if (!petaObj.penandaJalan) throw new Error('penandaJalan belum terpasang pada buatPeta');
const lodUji = ctx.LD.buatPengelolaLOD();
const akarLod = new THREE.Group();
akarLod.position.set(130, 0, -33);
ctx.buatProperti('showcasePendingin', THREE, akarLod, { x: 0, y: 0.1, z: -5.6 });
ctx.buatProperti('halamanParkir', THREE, akarLod, { x: 0, y: 0.11, z: 13.9 });
lodUji.daftarkan(akarLod);
const hasilDekat = lodUji.perbarui({ x: 130, z: -26 });
const hasilSedang = lodUji.perbarui({ x: 130, z: -130 });
const hasilJauh = lodUji.perbarui({ x: 130, z: -420 });
if (hasilDekat.total <= 10 || hasilDekat.terlihat !== hasilDekat.total || hasilSedang.tersembunyi <= 0 || hasilJauh.tersembunyi !== hasilDekat.total) {
  throw new Error('culling LOD jarak tidak bekerja: dekat=' + JSON.stringify(hasilDekat) + ' sedang=' + JSON.stringify(hasilSedang) + ' jauh=' + JSON.stringify(hasilJauh));
}
lodUji.perbarui({ x: 130, z: -26 });
console.log('lod.js jalan, entri:', hasilDekat.total, 'terlihat@Supermarket:', hasilDekat.terlihat, 'sisa@130m:', hasilSedang.terlihat, 'sisa@420m:', hasilJauh.terlihat);

for (const L of M.LOKASI_PETA) if (ctx.B.TERBANGUN[L.nama] && M.pijakan(L.x, L.z + L.r*0.8)===null) throw new Error('titik datang terhalang: '+L.nama);
const RT=ctx.B.RINTANGAN;
for (let i=0;i<RT.length;i++) for (let j=i+1;j<RT.length;j++)
  if (Math.abs(RT[i][0]-RT[j][0]) < (RT[i][2]+RT[j][2])/2 && Math.abs(RT[i][1]-RT[j][1]) < (RT[i][3]+RT[j][3])/2) throw new Error('bangunan bertumpuk '+i+','+j);
ctx.buatBangunan(T3, {add(){}});
vm.runInContext('this.BE={DAFTAR_BANGUNAN,buatModelBangunan}', ctx);
if (!ctx.BE.DAFTAR_BANGUNAN.length) throw new Error('DAFTAR_BANGUNAN kosong');
for (const item of ctx.BE.DAFTAR_BANGUNAN) ctx.BE.buatModelBangunan(T3, item.nama);
console.log('bangunan.js jalan, unit:', ctx.B.RENCANA.length, 'katalog:', ctx.BE.DAFTAR_BANGUNAN.length);

// Uji ruangan & pintu fungsional Supermarket
vm.runInContext('this.PT={DAFTAR_PINTU,RINTANGAN_PINTU,aturModePintu,perbaruiBangunan}', ctx);
if (!ctx.PT.DAFTAR_PINTU.length) throw new Error('pintu supermarket tidak terdaftar');
ctx.PT.aturModePintu('tutup');
ctx.PT.perbaruiBangunan(1, { x: 130, z: -20 }, 0.5);
if (M.pijakan(130, -26.2) !== null) throw new Error('pintu tertutup harus menghalangi jalan masuk');
ctx.PT.aturModePintu('otomatis');
ctx.PT.perbaruiBangunan(1, { x: 130, z: -24 }, 1.0);
if (M.pijakan(130, -26.2) === null) throw new Error('pintu sensor tidak terbuka saat karakter mendekat');
if (M.pijakan(130, -33) === null) throw new Error('bagian dalam lorong supermarket tidak bisa dilewati');
ctx.PT.perbaruiBangunan(2, { x: 0, z: 0 }, 2.0);
if (ctx.PT.DAFTAR_PINTU[0].progres > 0.1) throw new Error('pintu otomatis tidak menutup saat karakter menjauh');
// Uji pintu fungsional, ruangan interior, dan kelengkapan properti rumah Perumahan (unit #0: x=-67, z=-111.5)
const pintuPerumUji = ['Gerbang Depan Rumah', 'Gerbang Garasi Rumah', 'Pintu Utama Rumah', 'Pintu Garasi Rumah', 'Pintu Belakang Rumah', 'Pintu Kamar Tidur', 'Pintu Toilet Rumah'];
for (const nmP of pintuPerumUji) {
  if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === nmP)) {
    throw new Error('Pintu fungsional Perumahan belum terdaftar: ' + nmP);
  }
}
const pUtamaPerum = ctx.PT.DAFTAR_PINTU.find(p => p.nama === 'Pintu Utama Rumah' && Math.abs(p.xDunia - (-71.2)) < 0.2);
if (!pUtamaPerum) throw new Error('Pintu Utama Rumah unit pertama Perumahan tidak ditemukan');
ctx.PT.aturModePintu('tutup');
ctx.PT.perbaruiBangunan(1, { x: pUtamaPerum.xDunia, z: pUtamaPerum.zDunia + 2.0 }, 2.2);
if (M.pijakan(pUtamaPerum.xDunia, pUtamaPerum.zDunia) !== null) throw new Error('Pintu Utama Perumahan tertutup harus menghalangi jalan masuk');
ctx.PT.aturModePintu('otomatis');
ctx.PT.perbaruiBangunan(1, { x: pUtamaPerum.xDunia, z: pUtamaPerum.zDunia + 1.2 }, 2.5);
if (M.pijakan(pUtamaPerum.xDunia, pUtamaPerum.zDunia) === null) throw new Error('Pintu Utama Perumahan tidak terbuka saat karakter mendekat');
if (M.pijakan(-71.2, -109.1) === null || M.pijakan(-67.4, -116.0) === null || M.pijakan(-61.5, -115.8) === null || M.pijakan(-67.1, -120.0) === null) {
  throw new Error('Area dalam Ruang Tamu / Dapur / Garasi / Halaman Belakang rumah Perumahan tidak dapat dilewati');
}
ctx.PT.perbaruiBangunan(2, { x: 0, z: 0 }, 3.0);
console.log('pintu bangunan jalan, jumlah pintu:', ctx.PT.DAFTAR_PINTU.length);

const jml=[]; const T4=new Proxy({}, {get:(o,k)=>k==='InstancedMesh'?new Proxy(function(){},{construct:(a,[g,m,n])=>{jml.push(n);return apa();}}):apa()});
ctx.buatAlam(T4,{add(){}}).perbarui(0.016);
for (const L of M.LOKASI_PETA) if (L.nama!=='Jembatan' && ctx.B.TERBANGUN[L.nama] && !L.r && M.pijakan(L.x,L.z+4)===null) throw new Error('titik datang terhalang: '+L.nama);
console.log('alam.js jalan, [teh,teh,batang,daun]:', jml.join(','));

vm.runInContext('this.A={KOLAM,ALIRAN}',ctx);
for (const t of ctx.A.ALIRAN) for (let i=1;i<t.length;i++) for (let k=0;k<=100;k++) {
  const x=t[i-1][0]+(t[i][0]-t[i-1][0])*k/100, z=t[i-1][1]+(t[i][1]-t[i-1][1])*k/100;
  if (M.tinggiPeta(x,z)>=-1.2) throw new Error('aliran putus di '+x.toFixed(0)+','+z.toFixed(0)+' tinggi '+M.tinggiPeta(x,z).toFixed(1));
}
const naik=[0,8,12,16,20,26].map(m=>M.tinggiPeta(-197-m*0.707,-197-m*0.707).toFixed(0));
console.log('aliran tersambung; profil tebing (jarak 0,8,12,16,20,26):', naik.join(' '));

// Uji kamera.js: aturan POV, anti-tembus tanah/air/bangunan, kepala POV1, framing objek, sinematik
vm.runInContext(fs.readFileSync('kamera/kamera.js','utf8')+';this.ATURAN_KAMERA=ATURAN_KAMERA',ctx);
vm.runInContext(fs.readFileSync('kamera/kamera_focus_on_selected_character.js','utf8')+';this.FK={FOKUS_KARAKTER_DEFAULT_ID,ambilTransformDuniaKarakter,kumpulkanDaftarFokusKarakter,ambilDaftarModePOVFokus,ambilDaftarShotPOVFokus,ambilDaftarLensaPOVFokus,buatPengelolaFokusKarakterKamera,buatMenuFokusKarakterUI}',ctx);
const camMock = {
  fov: 35, aspect: 9 / 16, near: 1, far: 5000,
  position: { x: 0, y: 0, z: 0, set(x,y,z){ Object.assign(this,{x,y,z}); } },
  lookAtTarget: null,
  lookAt(x,y,z){ this.lookAtTarget = {x,y,z}; },
  updateProjectionMatrix(){ this.projUpdated = (this.projUpdated || 0) + 1; }
};
const kepalaMock = { visible: true };
const karMock = {
  position: { x: 0, y: 0, z: 0 },
  rotation: { y: 0 },
  scale: { y: 1 },
  userData: { sendi: { kepala: kepalaMock } }
};
const ctrl = ctx.buatPengontrolKamera(T3, camMock);
const semuaMode = Object.keys(ctx.ATURAN_KAMERA.mode);
for (const m of semuaMode) {
  ctrl.aturMode(m, { instan: true });
  const h = ctrl.perbarui(0.016, { karakter: karMock, gerak: 'lari', waktu: 1.2 });
  if (!Number.isFinite(camMock.position.x) || !Number.isFinite(camMock.position.y) || !Number.isFinite(camMock.position.z)) {
    throw new Error('posisi kamera tidak valid pada mode: ' + m);
  }
  if (m === 'pov1' && kepalaMock.visible !== false) throw new Error('kepala harus disembunyikan saat pov1');
  if (m !== 'pov1' && kepalaMock.visible !== true) throw new Error('kepala harus pulih di luar pov1: ' + m);
  if (!Number.isFinite(h.arahMaju)) throw new Error('arahMaju tidak valid: ' + m);
}
ctrl.aturMode('orbit', { instan: true });
ctrl.aturShot('closeup', 1);
if (ctrl.state.shot !== 'closeup') throw new Error('shot closeup gagal');
ctrl.aturFov(24);
ctrl.perbarui(0.2, { karakter: karMock });
if (camMock.fov > 30) throw new Error('preset lensa tele tidak berubah: ' + camMock.fov);
ctrl.aturPutarOtomatis(true);
const sSebelum = ctrl.state.targetSudut;
ctrl.perbarui(0.5, { karakter: karMock });
if (ctrl.state.targetSudut === sSebelum) throw new Error('putar otomatis tidak bergerak');
ctrl.reset();
if (ctrl.state.shot !== 'auto' || ctrl.state.fovKustom !== null || ctrl.state.putarOtomatis) throw new Error('reset kamera gagal');
ctrl.aturMode('orbit', { instan: true });
ctrl.perbarui(0.016, { karakter: karMock, diPeta: true, tinggiTanah: () => 50, mukaAir: 40 });
if (camMock.position.y < 52) throw new Error('kamera menembus tanah peta: ' + camMock.position.y);
ctrl.aturMode('orbit', { sudut: 0, tinggi: 0, jarak: 20, instan: true });
ctrl.perbarui(0.016, { karakter: karMock, rintangan: [[0, 6, 4, 2]] });
if (camMock.position.z > 4.6) throw new Error('kamera menembus dinding rintangan: z=' + camMock.position.z);
ctrl.fokusKeObjek({ x: 60, y: 0, z: -95, w: 30, h: 34, d: 30 }, { instan: true });
if (ctrl.state.jarak < 20) throw new Error('jarak framing objek terlalu dekat: ' + ctrl.state.jarak);
ctrl.guncang(0.4, 0.3);
ctrl.putarSinematik([{ durasi: 1, fokus: [0,1,0], posisi: [0,3,8], fov: 32 }, { durasi: 1, fokus: [2,2,0], posisi: [4,4,10], fov: 36 }]);
ctrl.perbarui(0.5, {});
if (!Number.isFinite(camMock.position.y)) throw new Error('kamera sinematik tidak valid');
console.log('kamera.js jalan, mode:', Object.keys(ctx.ATURAN_KAMERA.mode).join(', '));

// Uji jalur.js: graf jalan, penjepit jalan, rute ke seluruh 25 lokasi, dan sutradara kamera film
vm.runInContext(fs.readFileSync('dunia/jalur.js','utf8')+';this.JL={ATURAN_JALUR,ATURAN_KAMERA_FILM,bangunGrafJalan,cariRuteJalan,diDalamJalan,jepitKeJalan,titikTerdekatDiJalan,buatPengarahPerjalanan}',ctx);
const graf = ctx.JL.bangunGrafJalan();
if (graf.simpul.length < 10 || graf.sisi.length < 10) throw new Error('graf jalan tidak terbentuk');
for (const L of M.LOKASI_PETA) {
  const r = ctx.JL.cariRuteJalan('Warung', L.nama);
  if (!r || !r.titik.length) throw new Error('rute jalan gagal ke: ' + L.nama);
  for (const pt of r.titik) {
    if (!ctx.JL.diDalamJalan(pt.x, pt.z)) throw new Error('titik rute keluar jalan ke ' + L.nama);
  }
}
const terjepit = ctx.JL.jepitKeJalan(100, 100);
if (!ctx.JL.diDalamJalan(terjepit.x, terjepit.z)) throw new Error('jepitKeJalan gagal menjaga di jalur jalan');

const pengarah = ctx.JL.buatPengarahPerjalanan();
const karJalan = {
  position: { x: -50, y: 0, z: -8, set(x,y,z){ Object.assign(this,{x,y,z}); } },
  rotation: { y: 0 },
  scale: { y: 1 },
  userData: { sendi: { kepala: kepalaMock } }
};
const ruteFilm = pengarah.mulaiKeLokasi({ asal: { x: -50, z: -8 }, tujuan: 'Sekolah', gayaGerak: 'lari', gayaFilm: 'otomatis' });
if (!ruteFilm) throw new Error('mulaiKeLokasi gagal');
const faseTerlihat = new Set();
let selesaiFilm = false;
for (let step = 0; step < 600; step++) {
  const res = pengarah.perbarui(0.1, karJalan, {
    pijakan: M.pijakan, animasikan(){}, waktu: step * 0.1,
    pengontrolKamera: ctrl, karakter: karJalan,
    diPeta: true, tinggiTanah: M.tinggiPeta, mukaAir: -1.2, rintangan: RT
  });
  if (!ctx.JL.diDalamJalan(karJalan.position.x, karJalan.position.z)) {
    throw new Error('karakter keluar jalan pada langkah ' + step);
  }
  if (res && res.fase) faseTerlihat.add(res.fase);
  if (res && res.selesai) { selesaiFilm = true; break; }
}
if (!selesaiFilm) throw new Error('perjalanan film tidak mencapai tujuan');
if (faseTerlihat.size < 3) throw new Error('fase sutradara otomatis tidak berganti: ' + [...faseTerlihat].join(', '));
for (const gaya of Object.keys(ctx.JL.ATURAN_KAMERA_FILM.gaya)) {
  pengarah.mulaiKeLokasi({ asal: 'Pasar', tujuan: 'Barbershop', gayaGerak: 'jalan', gayaFilm: gaya });
  pengarah.perbarui(0.05, karJalan, {
    pijakan: M.pijakan, animasikan(){}, waktu: 0.5,
    pengontrolKamera: ctrl, karakter: karJalan,
    diPeta: true, tinggiTanah: M.tinggiPeta, mukaAir: -1.2, rintangan: RT
  });
  if (!Number.isFinite(camMock.position.x) || !Number.isFinite(camMock.position.y)) throw new Error('gaya film gagal: ' + gaya);
}
ctrl.aturMode('orbit', { instan: true });
ctrl.perbarui(0.016, { karakter: karJalan });
if (kepalaMock.visible !== true) throw new Error('kepala tidak pulih setelah gaya pov1 film');
console.log('jalur.js jalan, simpul:', graf.simpul.length, 'sisi:', graf.sisi.length, 'fase:', [...faseTerlihat].join(' -> '));

// Uji controller.js: WASD, lari 'R', lompat 'SPACE', dan wall sliding
vm.runInContext(fs.readFileSync('sistem/vfx.js','utf8')+';this.VFX={buatSistemVFX}',ctx);
vm.runInContext(fs.readFileSync('sistem/controller.js','utf8')+';this.CR={ATURAN_CONTROLLER,buatControllerKarakter}',ctx);
vm.runInContext(fs.readFileSync('sistem/smartphone_controller_web.js','utf8')+';this.SCW={ATURAN_SMARTPHONE_CONTROLLER,deteksiPerangkatSmartphone,hitungVektorJoystick,buatSmartphoneControllerWeb}',ctx);
const ctrlKar = ctx.CR.buatControllerKarakter();
const pKontrol = { position: { x: 0, y: 0, z: -8, set(x,y,z){ Object.assign(this,{x,y,z}); } }, rotation: { y: 0 } };
ctrlKar.padaKeyDown({ code: 'KeyW', key: 'w' });
const rJalan = ctrlKar.perbarui(0.1, pKontrol, { sudutKamera: 0, pijakan: M.pijakan });
if (!rJalan.bergerak || rJalan.gerak !== 'jalan' || pKontrol.position.z >= -8) throw new Error('WASD W gagal maju');
ctrlKar.padaKeyDown({ code: 'KeyR', key: 'r', repeat: false });
const rLari = ctrlKar.perbarui(0.1, pKontrol, { sudutKamera: 0, pijakan: M.pijakan });
if (!rLari.lari || rLari.gerak !== 'lari') throw new Error('tombol R gagal mengaktifkan lari');
ctrlKar.padaKeyDown({ code: 'Space', key: ' ', repeat: false });
const rLompat = ctrlKar.perbarui(0.05, pKontrol, { sudutKamera: 0, pijakan: M.pijakan });
if (rLompat.diTanah || rLompat.tinggiLompat <= 0 || rLompat.gerak !== 'lompat') throw new Error('Space gagal melompat');
for (let k = 0; k < 40; k++) ctrlKar.perbarui(0.05, pKontrol, { sudutKamera: 0, pijakan: M.pijakan });
if (!ctrlKar.state.diTanah || ctrlKar.state.tinggiLompat !== 0) throw new Error('karakter tidak mendarat setelah lompat');
ctrlKar.padaKeyUp({ code: 'KeyW', key: 'w' });
ctrlKar.padaKeyUp({ code: 'KeyR', key: 'r' });
// Uji trigger Q untuk berjalan otomatis & toggle berhenti
ctrlKar.aturLari(false);
const zSebelumQ = pKontrol.position.z;
let statusJalanCb = null;
const ctrlQ = ctx.CR.buatControllerKarakter({ padaUbahJalan(j) { statusJalanCb = j; } });
const pQ = { position: { x: 0, y: 0, z: zSebelumQ, set(x,y,z){ Object.assign(this,{x,y,z}); } }, rotation: { y: 0 } };
ctrlQ.padaKeyDown({ code: 'KeyQ', key: 'q', repeat: false });
const rQJalan = ctrlQ.perbarui(0.1, pQ, { sudutKamera: 0, pijakan: M.pijakan });
if (!ctrlQ.state.jalanToggle || statusJalanCb !== true || !rQJalan.bergerak || rQJalan.gerak !== 'jalan' || pQ.position.z >= zSebelumQ) {
  throw new Error('trigger Q gagal mengaktifkan jalan otomatis: ' + JSON.stringify(rQJalan));
}
ctrlQ.padaKeyUp({ code: 'KeyQ', key: 'q' });
ctrlQ.padaKeyDown({ code: 'KeyQ', key: 'q', repeat: false });
const rQBerhenti = ctrlQ.perbarui(0.1, pQ, { sudutKamera: 0, pijakan: M.pijakan, gerakCadangan: 'diam' });
if (ctrlQ.state.jalanToggle || statusJalanCb !== false || rQBerhenti.bergerak || rQBerhenti.gerak !== 'diam') {
  throw new Error('trigger Q gagal menonaktifkan jalan saat ditekan ulang');
}
console.log('controller.js jalan: WASD, Q jalan, R lari, SPACE lompat');

// Uji kolisi 3D: ambang pintu supermarket bebas lompat, bentur atap rendah, dan mendarat di atas meja kasir
const ctrl3D = ctx.CR.buatControllerKarakter();
const pPintu = { position: { x: 130, y: 0.2, z: -26.2, set(x,y,z){ Object.assign(this,{x,y,z}); } }, rotation: { y: 0 }, scale: { y: 1 } };
ctrl3D.lompat();
let maksKepalaPintu = 0;
for (let k = 0; k < 25; k++) {
  ctrl3D.perbarui(0.04, pPintu, { pijakanDasar: M.tinggiPermukaanPeta });
  maksKepalaPintu = Math.max(maksKepalaPintu, pPintu.position.y + ctx.KL.ATURAN_KOLISI.tinggiKarakter);
}
if (maksKepalaPintu > 4.9) throw new Error('kepala terbentur ambang pintu supermarket: ' + maksKepalaPintu);

const pKanopi = { position: { x: 130, y: 0.08, z: -25.1, set(x,y,z){ Object.assign(this,{x,y,z}); } }, rotation: { y: 0 }, scale: { y: 1 } };
ctrl3D.lompat(16); // lompatan super tinggi untuk menguji batas bentur kanopi (yMin=5.32)
for (let k = 0; k < 20; k++) {
  ctrl3D.perbarui(0.03, pKanopi, { pijakanDasar: M.tinggiPermukaanPeta });
  if (pKanopi.position.y + ctx.KL.ATURAN_KOLISI.tinggiKarakter > 5.33) {
    throw new Error('kepala menembus kanopi 3D: ' + (pKanopi.position.y + ctx.KL.ATURAN_KOLISI.tinggiKarakter));
  }
}

// Uji mendarat di atas meja kasir (yMax = 1.15)
const pMeja = { position: { x: 123.2, y: 1.5, z: -30.6, set(x,y,z){ Object.assign(this,{x,y,z}); } }, rotation: { y: 0 }, scale: { y: 1 } };
for (let k = 0; k < 25; k++) ctrl3D.perbarui(0.04, pMeja, { pijakanDasar: M.tinggiPermukaanPeta });
if (Math.abs(pMeja.position.y - 1.15) > 0.05) throw new Error('gagal mendarat di atas meja kasir: y=' + pMeja.position.y);

// Uji dorong keluar bila karakter sempat bertumpang dengan meja kasir saat melompat
const pTembusMeja = { position: { x: 123.2, y: 0.93, z: -30.6, set(x,y,z){ Object.assign(this,{x,y,z}); } }, rotation: { y: 0 }, scale: { y: 1 } };
const kotak3D = ctx.KL.RINTANGAN_3D;
const dMeja = ctx.KL.dorongKeluarKolisi3D(123.2, -30.6, 0.93, 0.36, 1.85, kotak3D);
if (Math.abs(dMeja.x - 123.2) < 0.5 && Math.abs(dMeja.z - (-30.6)) < 0.5) {
  throw new Error('karakter di dalam meja kasir gagal didorong keluar');
}

// Uji kamera_ruangan.js saat masuk ke Supermarket: jarak tidak terlalu zoom / nempel tas, FOV melebar, di bawah plafon, bebas glitch saat putar manual
if (!ctx.KR.DAFTAR_RUANGAN.length) throw new Error('DAFTAR_RUANGAN belum terisi dari bangunan');
const karDalamRuang = { position: { x: 136.0, y: 0.1, z: -34.0 }, rotation: { y: 0 }, scale: { y: 1 }, userData: { sendi: { kepala: kepalaMock } } };
ctrl.aturMode('orbit', { diPeta: true, jarak: 36, tinggi: 0.35, sudut: 0, instan: true });
camMock.aspect = 16 / 9;
for (let step = 0; step < 5; step++) ctrl.perbarui(0.1, { karakter: karDalamRuang, gerak: 'diam', diPeta: true, rintangan: RT });
const jarakCamKeKar = Math.hypot(camMock.position.x - karDalamRuang.position.x, camMock.position.z - karDalamRuang.position.z);
if (ctrl.state.ruanganAktif === null) throw new Error('ruanganAktif tidak terdeteksi di dalam Supermarket');
if (jarakCamKeKar < 2.3 || jarakCamKeKar > 8.5) throw new Error('jarak kamera dalam ruangan tidak nyaman: ' + jarakCamKeKar.toFixed(2));
if (camMock.position.y >= 7.4) throw new Error('kamera menembus atap ruangan: ' + camMock.position.y.toFixed(2));
if (camMock.fov < 50) throw new Error('FOV kamera ruangan kurang lebar: ' + camMock.fov.toFixed(1));

// Uji rotasi manual 360 derajat di antara rak gondola & showcase buah: tidak boleh terpental/glitch
let prevCamX = camMock.position.x, prevCamY = camMock.position.y, prevCamZ = camMock.position.z;
let maksLonjakanPos = 0, maksLonjakanY = 0;
for (let k = 0; k < 120; k++) {
  ctrl.putar(5.236, 0); // ~3 derajat per langkah
  ctrl.perbarui(0.016, { karakter: karDalamRuang, gerak: 'diam', diPeta: true, rintangan: RT });
  const lonjak = Math.hypot(camMock.position.x - prevCamX, camMock.position.y - prevCamY, camMock.position.z - prevCamZ);
  maksLonjakanPos = Math.max(maksLonjakanPos, lonjak);
  maksLonjakanY = Math.max(maksLonjakanY, Math.abs(camMock.position.y - prevCamY));
  if (camMock.position.y >= 7.4) throw new Error('kamera menembus atap saat putar manual');
  prevCamX = camMock.position.x; prevCamY = camMock.position.y; prevCamZ = camMock.position.z;
}
if (maksLonjakanPos > 0.65 || maksLonjakanY > 0.15) {
  throw new Error('kamera ruangan bergetar/loncat saat rotasi manual: pos=' + maksLonjakanPos.toFixed(2) + ' y=' + maksLonjakanY.toFixed(2));
}

// Uji preview kolisi 3D
const prvKolisi = ctx.KL.buatPreviewKolisi(T3);
prvKolisi.setTampil(true);
prvKolisi.bangunUlang({ hanyaPeta: true, ruangan: ctx.KR.DAFTAR_RUANGAN });
prvKolisi.perbarui(karDalamRuang, { radius: 0.36, tinggi: 1.85, hanyaPeta: true });
const statKolisi = prvKolisi.statistik(true);
if (statKolisi.bangunan <= 0 || statKolisi.objek <= 0 || statKolisi.alam <= 400 || statKolisi.jalan <= 0 || statKolisi.lantai <= 0 || statKolisi.total <= 500) {
  throw new Error('preview kolisi gagal membangun kotak wireframe seluruh map: ' + JSON.stringify(statKolisi));
}
// Uji kolisi pagar jembatan (tidak bisa tembus keluar sisi jembatan yang telah dilebarkan)
const bPagarJembatan = ctx.KL.gerakDenganKolisi3D({
  x: 4.3, y: 0.60, z: 40, nx: 5.7, nz: 40, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (!bPagarJembatan.terbenturDinding || bPagarJembatan.x >= 5.2) {
  throw new Error('pagar jembatan tidak menahan karakter dari samping (masih tembus): ' + JSON.stringify(bPagarJembatan));
}
// Uji kolisi tiang papan penanda lokasi (Bandara: 270, -244)
const bTiangPenanda = ctx.KL.gerakDenganKolisi3D({
  x: 270, y: 0.08, z: -245.2, nx: 270, nz: -243.8, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (!bTiangPenanda.terbenturDinding) {
  throw new Error('tiang papan penanda lokasi tidak memiliki kolisi 3D');
}
// Uji naik dari rumput ke jalan raya (0.20m) & jalan menanjak di setapak air terjun mulus tanpa tersangkut kotak jalan
const bNaikJalan = ctx.KL.gerakDenganKolisi3D({
  x: 20, y: 0.0, z: -13.0, nx: 20, nz: -11.5, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (bNaikJalan.terbenturDinding) {
  throw new Error('karakter tersangkut saat naik dari rumput ke jalan raya: ' + JSON.stringify(bNaikJalan));
}
// Uji sistem sensor palang parkir (mati/terkunci untuk pejalan kaki, buka otomatis saat kendaraan mendekat)
const gParkirUji = new THREE.Group();
gParkirUji.position.set(130, 0, -30);
ctx.buatProperti('halamanParkir', THREE, gParkirUji, { x: 0, y: 0.11, z: 15.9 });
ctx.SN.daftarkanSemuaPalangSensor(gParkirUji);
if (!ctx.SN.DAFTAR_PALANG_SENSOR || ctx.SN.DAFTAR_PALANG_SENSOR.length < 2) {
  throw new Error('sensor palang parkir supermarket belum terdaftar otomatis: ' + ctx.SN.DAFTAR_PALANG_SENSOR.length);
}
const palangMasuk = ctx.SN.DAFTAR_PALANG_SENSOR[0];
const statSensorManusia = ctx.SN.perbaruiSensor(0.4, {
  posisiKarakter: { x: palangMasuk.x, y: 0.1, z: palangMasuk.z },
  sedangMengemudi: false,
  kendaraanAktif: null,
  daftarKendaraan: ctx.B.DAFTAR_KENDARAAN
});
if (statSensorManusia.sensorAktif !== 0 || palangMasuk.terbuka || !palangMasuk.kotakPalang.aktif) {
  throw new Error('sensor palang parkir seharusnya mati saat karakter manusia berjalan kaki mendekat');
}
const cekPalangManusia = ctx.KL.gerakDenganKolisi3D({
  x: palangMasuk.x, y: 0.1, z: palangMasuk.z - 0.8, nx: palangMasuk.x, nz: palangMasuk.z + 0.1,
  skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (!cekPalangManusia.terbenturDinding) {
  throw new Error('palang parkir tertutup tidak memiliki kolisi (karakter manusia masih tembus)');
}
const mobilSensorUji = { position: { x: palangMasuk.x, y: 0.1, z: palangMasuk.z + 3.0 } };
let statSensorMobil;
for (let step = 0; step < 12; step++) {
  statSensorMobil = ctx.SN.perbaruiSensor(0.15, {
    kendaraanAktif: mobilSensorUji,
    sedangMengemudi: true,
    daftarKendaraan: ctx.B.DAFTAR_KENDARAAN
  });
}
if (statSensorMobil.sensorAktif < 1 || !palangMasuk.terbuka || palangMasuk.kotakPalang.aktif || palangMasuk.palang.lengan.rotation.z <= 0.8) {
  throw new Error('sensor palang parkir gagal membuka otomatis saat kendaraan mendekat');
}
const cekPalangMobil = ctx.KL.gerakMobilDenganKolisi3D({
  x: palangMasuk.x, y: 0.1, z: palangMasuk.z + 2.5, nx: palangMasuk.x, nz: palangMasuk.z - 1.5,
  rotY: Math.PI, lebar: 1.96, panjang: 4.30, tinggi: 1.54, pijakanDasar: M.tinggiPermukaanPeta
});
if (cekPalangMobil.terbentur) {
  throw new Error('kendaraan masih terbentur palang yang sudah terbuka sensor');
}
// Uji masuk lurus lewat gerbang palang kiri (x = 116.5) hingga koridor parkir dalam (-20.5) tanpa terhalang kanopi motor
const cekMasukDalam = ctx.KL.gerakMobilDenganKolisi3D({
  x: 116.5, y: 0.1, z: -13.2, nx: 116.5, nz: -20.0,
  rotY: Math.PI, lebar: 1.96, panjang: 4.30, tinggi: 1.54, pijakanDasar: M.tinggiPermukaanPeta
});
if (cekMasukDalam.terbentur) {
  throw new Error('jalur masuk setelah palang kiri masih terhalang kanopi/motor parkir: ' + JSON.stringify(cekMasukDalam));
}
if (palangMasuk.palang.lampu.material === ctx.SN.DAFTAR_PALANG_SENSOR[1].palang.lampu.material) {
  throw new Error('material lampu indikator palang parkir tidak boleh berbagi satu instance');
}
// Uji palang pintu keluar (x = 144.3, z = -13.2): bebas dari rambu parkir & bisa dilewati motor miring maupun mobil
const palangKeluar = ctx.SN.DAFTAR_PALANG_SENSOR[1];
const motorKeluarUji = { position: { x: palangKeluar.x, y: 0.1, z: palangKeluar.z + 2.5 } };
for (let step = 0; step < 12; step++) {
  ctx.SN.perbaruiSensor(0.12, {
    kendaraanAktif: motorKeluarUji,
    sedangMengemudi: true,
    daftarKendaraan: ctx.B.DAFTAR_KENDARAAN
  });
}
if (!palangKeluar.terbuka || palangKeluar.kotakPalang.aktif) {
  throw new Error('sensor palang keluar supermarket gagal membuka untuk kendaraan');
}
const cekMotorKeluar = ctx.KL.gerakMobilDenganKolisi3D({
  x: palangKeluar.x, y: 0.1, z: palangKeluar.z - 1.5, nx: palangKeluar.x, nz: palangKeluar.z + 2.0,
  rotY: 0.45, lebar: 0.80, panjang: 2.16, tinggi: 1.24, pijakanDasar: M.tinggiPermukaanPeta
});
if (cekMotorKeluar.terbentur) {
  throw new Error('kendaraan masih tersangkut/stuck di gerbang palang keluar supermarket: ' + JSON.stringify(cekMotorKeluar));
}
// Kembalikan palang ke posisi tertutup saat kendaraan menjauh
mobilSensorUji.position.x = 0;
mobilSensorUji.position.z = -8;
for (let step = 0; step < 16; step++) {
  ctx.SN.perbaruiSensor(0.15, {
    kendaraanAktif: mobilSensorUji,
    sedangMengemudi: true,
    daftarKendaraan: ctx.B.DAFTAR_KENDARAAN
  });
}
if (palangMasuk.terbuka || !palangMasuk.kotakPalang.aktif || palangKeluar.terbuka || !palangKeluar.kotakPalang.aktif) {
  throw new Error('palang parkir gagal menutup & mengunci kolisi kembali setelah kendaraan menjauh');
}

// Uji kolisi tiang lampu & rambu parkir & kanopi motor & bengkel mobil & batas dunia 3D
const bTiangLampu = ctx.KL.gerakDenganKolisi3D({
  x: 118.6, y: 0.1, z: -25.0, nx: 118.6, nz: -23.5, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (!bTiangLampu.terbenturDinding) throw new Error('tiang lampu parkir tidak memiliki kolisi');

const bGarasiDalam = ctx.KL.gerakDenganKolisi3D({
  x: 262, y: 0.1, z: -31.0, nx: 262, nz: -32.0, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (bGarasiDalam.terbenturDinding || bGarasiDalam.atapY === null) {
  throw new Error('garasi bengkel mobil harus bisa dimasuki & punya atap 3D');
}
const bTepiDunia = ctx.KL.gerakDenganKolisi3D({
  x: 388, y: 0.1, z: 0, nx: 395, nz: 0, skala: 0.72, pijakanDasar: () => 0
});
if (bTepiDunia.x > 388) throw new Error('karakter lolos keluar batas peta');

// Uji kolisi humanoid lengkap mengikuti semua bagian tubuh saat bergerak (14 segmen dengan ransel, 13 tanpa ransel)
const karLambai = ctx.buatKarakter(THREE, { lambai: true });
ctx.animasikan(karLambai, 'lambai', 0.25);
const bagHuman = ctx.KL.hitungKotakHumanoid(142.3, 0.25, -33, 0.72, 0, karLambai.userData.sendi, karLambai.userData.punyaRansel);
if (bagHuman.length !== 14) throw new Error('jumlah bagian kolisi humanoid beransel harus 14: ' + bagHuman.length);

const karTanpaRansel = ctx.buatKarakter(THREE, { ransel: false });
const bagTanpaRansel = ctx.KL.hitungKotakHumanoid(0, 0, 0, 1, 0, karTanpaRansel.userData.sendi, karTanpaRansel.userData.punyaRansel);
if (bagTanpaRansel.length !== 13) throw new Error('jumlah bagian kolisi humanoid tanpa ransel harus 13: ' + bagTanpaRansel.length);

const bagLambai = ctx.KL.hitungKotakHumanoid(0, 0, 0, 1, 0, karLambai.userData.sendi, karLambai.userData.punyaRansel);
const lenganKananLambai = bagLambai.find(b => b.nama === 'lenganBawahKanan');
if (!lenganKananLambai || lenganKananLambai.cy <= 1.75 || Math.abs(lenganKananLambai.cx) <= 0.45) {
  throw new Error('kotak kolisi lengan kanan tidak mengikuti pose lambai: ' + JSON.stringify(lenganKananLambai));
}

const karLari = ctx.buatKarakter(THREE, {});
ctx.animasikan(karLari, 'lari', 0.25);
const bagLari = ctx.KL.hitungKotakHumanoid(0, 0, 0, 1, 0, karLari.userData.sendi, karLari.userData.punyaRansel);
const spKiriLari = bagLari.find(b => b.nama === 'sepatuKiri');
const spKananLari = bagLari.find(b => b.nama === 'sepatuKanan');
if (!spKiriLari || !spKananLari || Math.abs(spKiriLari.cz - spKananLari.cz) <= 0.4) {
  throw new Error('kotak kolisi kaki/sepatu tidak mengikuti ayunan langkah lari');
}
if (prvKolisi.statistik(false, [], karLambai).tubuh !== 14 || prvKolisi.statistik(false, [], karTanpaRansel).tubuh !== 13) {
  throw new Error('statistik jumlah tubuh kolisi tidak sesuai dengan bagian tubuh karakter');
}

// Uji penerapan kolisi humanoid penuh pada SEMUA karakter (NPC bertingkat dalam bangunan & daftar multi-karakter)
const grupSupermarketUji = new THREE.Group();
grupSupermarketUji.position.set(130, 0, -33);
const npcKasirUji = ctx.buatKarakter(THREE, { ransel: false });
npcKasirUji.position.set(-9.5, 0.1, 2.4);
npcKasirUji.rotation.y = Math.PI / 2;
npcKasirUji.scale.set(0.6912, 0.6912, 0.6912);
grupSupermarketUji.add(npcKasirUji);

const bTabrakKasir = ctx.KL.gerakDenganKolisi3D({
  x: 120.5, y: 0.1, z: -29.8, nx: 120.5, nz: -30.4, skala: 0.72,
  pijakanDasar: M.tinggiPermukaanPeta,
  konteks: { aktor: [npcKasirUji] }
});
if (!bTabrakKasir.terbenturDinding) {
  throw new Error('kolisi humanoid NPC Kasir gagal menghadang pemain pada koordinat dunia');
}

const statMultiKar = prvKolisi.statistik(false, [npcKasirUji], [karLambai, karTanpaRansel]);
if (statMultiKar.karakter !== 3 || statMultiKar.tubuh !== 40) {
  throw new Error('statistik multi-karakter kolisi humanoid salah: ' + JSON.stringify(statMultiKar));
}
prvKolisi.perbarui([karLambai, karTanpaRansel], { hanyaPeta: false, aktor: [npcKasirUji] });

// Tangan & kepala dekat dinding kanan Supermarket (x=141.8, tebal=0.4 -> xMax=142.0) tidak boleh tembus
const bTanganDinding = ctx.KL.gerakDenganKolisi3D({
  x: 142.45, y: 0.25, z: -33, nx: 142.35, nz: -33, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (!bTanganDinding.terbenturDinding) {
  throw new Error('tangan/kepala humanoid menembus sisi luar dinding');
}

// Berdiri & naik trotoar depan Supermarket (0.25m) agar sepatu tidak tenggelam ke paving
const bTrotoar = ctx.KL.gerakDenganKolisi3D({
  x: 130, y: 0.17, z: -23.0, nx: 130, nz: -24.5, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (Math.abs(bTrotoar.lantaiY - 0.25) > 0.03) {
  throw new Error('karakter gagal menapak di atas trotoar Supermarket: y=' + bTrotoar.lantaiY);
}

// Uji duduk.js + pose.js + Pos Ronda realistis + trigger 'Z': transisi halus diam -> duduk -> berdiri -> diam
const karDudukUji = ctx.buatKarakter(THREE);
karDudukUji.scale.set(0.72, 0.72, 0.72);
karDudukUji.position.set(10, 0.2, -8); // di atas jalan raya jauh dari Pos Ronda
const ctrlDuduk = ctx.buatControllerKarakter({ ambilKarakter: () => karDudukUji });
ctrlDuduk.padaKeyDown({ code: 'KeyZ', key: 'z', repeat: false });
const hTransMasuk = ctrlDuduk.perbarui(0.15, karDudukUji, { pijakanDasar: M.tinggiPermukaanPeta });
if (!ctrlDuduk.state.sedangDuduk || hTransMasuk.gerak !== 'duduk_santai_masuk' || !(hTransMasuk.progresAnimasi > 0 && hTransMasuk.progresAnimasi < 1)) {
  throw new Error('transisi masuk duduk manusia tidak aktif: ' + JSON.stringify(hTransMasuk));
}
let hDudukJalan = hTransMasuk;
for (let s = 0; s < 18; s++) hDudukJalan = ctrlDuduk.perbarui(0.05, karDudukUji, { pijakanDasar: M.tinggiPermukaanPeta });
if (!ctrlDuduk.state.sedangDuduk || hDudukJalan.gerak !== 'duduk_santai' || hDudukJalan.modeDuduk !== 'tanah') {
  throw new Error('trigger Z gagal mendudukkan karakter kaki terlentang di rumput/jalan: ' + JSON.stringify(hDudukJalan));
}
ctrlDuduk.padaKeyDown({ code: 'KeyZ', key: 'z', repeat: false });
const hTransKeluar = ctrlDuduk.perbarui(0.15, karDudukUji, { pijakanDasar: M.tinggiPermukaanPeta });
if (ctrlDuduk.state.sedangDuduk || hTransKeluar.gerak !== 'duduk_santai_keluar') {
  throw new Error('transisi berdiri dari duduk tidak aktif: ' + JSON.stringify(hTransKeluar));
}
let hBerdiriJalan = hTransKeluar;
for (let s = 0; s < 18; s++) hBerdiriJalan = ctrlDuduk.perbarui(0.05, karDudukUji, { pijakanDasar: M.tinggiPermukaanPeta });
if (hBerdiriJalan.gerak !== 'diam' || ctrlDuduk.state.transisiPose !== null) {
  throw new Error('karakter gagal kembali ke diam setelah transisi berdiri: ' + JSON.stringify(hBerdiriJalan));
}

// Uji naik tangga 2 tingkat -> geladak, papan POS RONDA di atap depan, & transisi duduk di bangku Pos Ronda (54, 111)
const bTangga1 = ctx.KL.gerakDenganKolisi3D({
  x: 54, y: 0.08, z: 113.7, nx: 54, nz: 113.35, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
const bTangga2 = ctx.KL.gerakDenganKolisi3D({
  x: 54, y: bTangga1.lantaiY, z: 113.35, nx: 54, nz: 112.90, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
const bNaikPos = ctx.KL.gerakDenganKolisi3D({
  x: 54, y: bTangga2.lantaiY, z: 112.90, nx: 54, nz: 112.2, skala: 0.72, pijakanDasar: M.tinggiPermukaanPeta
});
if (Math.abs(bTangga1.lantaiY - 0.26) > 0.05 || Math.abs(bTangga2.lantaiY - 0.44) > 0.05 || Math.abs(bNaikPos.lantaiY - 0.61) > 0.05) {
  throw new Error('tangga & geladak Pos Ronda tidak bisa dinaiki bertahap mulus: y1=' + bTangga1.lantaiY + ' y2=' + bTangga2.lantaiY + ' geladak=' + bNaikPos.lantaiY);
}
karDudukUji.position.set(54, 0.61, 111.5);
ctrlDuduk.padaKeyDown({ code: 'KeyZ', key: 'z', repeat: false });
let hDudukPos = null;
for (let s = 0; s < 20; s++) hDudukPos = ctrlDuduk.perbarui(0.05, karDudukUji, { pijakanDasar: M.tinggiPermukaanPeta });
if (!ctrlDuduk.state.sedangDuduk || hDudukPos.gerak !== 'duduk_pos' || hDudukPos.modeDuduk !== 'posRonda' || Math.abs(karDudukUji.position.z - 110.12) > 0.05) {
  throw new Error('trigger Z di Pos Ronda gagal mendudukkan karakter di bangku Pos Ronda: ' + JSON.stringify(hDudukPos));
}
ctrlDuduk.padaKeyDown({ code: 'KeyZ', key: 'z', repeat: false });
let hKeluarPos = null;
for (let s = 0; s < 20; s++) hKeluarPos = ctrlDuduk.perbarui(0.05, karDudukUji, { pijakanDasar: M.tinggiPermukaanPeta });
if (ctrlDuduk.state.sedangDuduk || hKeluarPos.gerak !== 'diam' || karDudukUji.position.z < 110.5) {
  throw new Error('berdiri kembali dari bangku Pos Ronda gagal menempatkan karakter di geladak');
}

// Uji bentuk mobil realistis, pintu buka/tutup nyata, animasi masuk/keluar, putaran ban, WASD kemudi, & SPACE turbo
const mobilUji = ctx.buatProperti('mobilParkir', THREE, null, { x: 7.5, y: 0.2, z: -10.5, putarY: 0 });
const kdUji = mobilUji.userData.kendaraan;
if (!kdUji || kdUji.rodaSemua.length !== 4 || kdUji.rodaDepan.length !== 2 || !kdUji.stir || !kdUji.pintu || !kdUji.pintu.kanan || !kdUji.pintu.kiri || kdUji.knalpotApi.length !== 2) {
  throw new Error('struktur rig kendaraan atau pintu mobilParkir belum lengkap');
}
ctx.aturPintuMobil(mobilUji, 'kanan', 1);
if (kdUji.pintu.kanan.engsel.rotation.y <= 0.9 || kdUji.pintu.kiri.engsel.rotation.y !== 0) {
  throw new Error('mekanisme engsel buka pintu kanan mobil gagal');
}
ctx.aturPintuMobil(mobilUji, 'semua', 0);

ctx.putarRodaMobil(mobilUji, 1.4, 0.35, { turbo: true, akselerasi: 20 });
if (Math.abs(kdUji.rodaDepan[0].spin.rotation.x - 4.0) > 0.05 || kdUji.rodaDepan[0].belok.rotation.y !== 0.35 || kdUji.rodaSemua[2].belok.rotation.y !== 0 || !kdUji.knalpotApi[0].visible) {
  throw new Error('mekanisme putaran ban, belok kemudi, atau api turbo mobil gagal');
}

const supirUji = ctx.buatKarakter(THREE, { lambai: false });
supirUji.position.set(6.0, 0.2, -10.5);
const daftarMobilUji = [mobilUji];
const ctrlMobil = ctx.buatControllerKarakter({
  padaTriggerInteraksi() {
    if (ctrlMobil.state.transisiMobil) return;
    if (ctrlMobil.state.sedangMengemudi) ctrlMobil.keluarMobil(supirUji, { pijakanDasar: M.tinggiPermukaanPeta });
    else {
      const m = ctrlMobil.cariMobilTerdekat(supirUji.position, daftarMobilUji);
      if (m) ctrlMobil.masukMobil(m, supirUji);
    }
  }
});

// Trigger E -> buka pintu + animasi masuk_mobil hingga duduk menutup pintu
ctrlMobil.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
if (!ctrlMobil.state.transisiMobil || ctrlMobil.state.transisiMobil.jenis !== 'masuk') {
  throw new Error('trigger E tidak memulai animasi masuk mobil');
}
let maksBukaPintuMasuk = 0;
let maksLututMasuk = 0;
for (let s = 0; s < 26; s++) {
  ctrlMobil.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
  maksBukaPintuMasuk = Math.max(maksBukaPintuMasuk, kdUji.pintu.kanan.progres);
  maksLututMasuk = Math.max(maksLututMasuk, supirUji.userData.sendi.kakiKiri.lutut.rotation.x);
}
if (!ctrlMobil.state.sedangMengemudi || ctrlMobil.state.mobilAktif !== mobilUji || maksBukaPintuMasuk < 0.7 || kdUji.pintu.kanan.target !== 0 || maksLututMasuk <= 1.0) {
  throw new Error('urutan buka pintu & animasi masuk_mobil tidak tuntas');
}
ctx.animasikan(supirUji, 'duduk', 0.1);
if (supirUji.userData.sendi.kakiKiri.lutut.rotation.x <= 1.0) {
  throw new Error('pose duduk pengemudi di dalam mobil tidak aktif');
}

// Kendali WASD + SPACE turbo
ctrlMobil.padaKeyDown({ code: 'KeyW', key: 'w' });
ctrlMobil.padaKeyDown({ code: 'KeyA', key: 'a' });
const zSebelumGas = mobilUji.position.z;
for (let s = 0; s < 15; s++) ctrlMobil.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (mobilUji.position.z <= zSebelumGas + 1.0 || mobilUji.rotation.y <= 0.05 || kdUji.putaranRoda <= 5) {
  throw new Error('kemudi WASD & putaran ban mobil tidak menggerakkan mobil');
}
ctrlMobil.padaKeyDown({ code: 'Space', key: ' ', repeat: false });
for (let s = 0; s < 20; s++) ctrlMobil.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (!ctrlMobil.state.sedangTurbo || !ctrlMobil.state.diTanah || ctrlMobil.state.kelajuanMobil <= 26) {
  throw new Error('SPACE turbo gagal mempercepat mobil tanpa melompat: ' + ctrlMobil.state.kelajuanMobil);
}
ctrlMobil.padaKeyUp({ code: 'KeyW', key: 'w' });
ctrlMobil.padaKeyUp({ code: 'KeyA', key: 'a' });
ctrlMobil.padaKeyUp({ code: 'Space', key: ' ' });

// Trigger E -> buka pintu + animasi keluar_mobil hingga berdiri di luar dan pintu menutup
ctrlMobil.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
if (!ctrlMobil.state.transisiMobil || ctrlMobil.state.transisiMobil.jenis !== 'keluar') {
  throw new Error('trigger E tidak memulai animasi keluar mobil');
}
let maksBukaPintuKeluar = 0;
for (let s = 0; s < 26; s++) {
  ctrlMobil.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
  maksBukaPintuKeluar = Math.max(maksBukaPintuKeluar, kdUji.pintu.kanan.progres);
}
if (ctrlMobil.state.sedangMengemudi || ctrlMobil.state.mobilAktif !== null || maksBukaPintuKeluar < 0.7 || kdUji.pintu.kanan.target !== 0) {
  throw new Error('urutan buka pintu & animasi keluar_mobil tidak tuntas');
}

// Uji motor realistis: ukuran proporsional, shockbreaker depan-belakang, asap knalpot, & jejak ban tipis vs rem tegas
const motorUji = ctx.buatProperti('motorParkir', THREE, null, { x: -12, y: 0.2, z: -10, putarY: 0 });
const kmUji = motorUji.userData.kendaraan;
if (!kmUji || kmUji.jenis !== 'motor' || !kmUji.porosKemudi || !kmUji.standar || !kmUji.suspensi || !kmUji.suspensi.forkAtas || !kmUji.suspensi.pegasBelakang || !kmUji.suspensi.lenganAyun || kmUji.rodaSemua.length !== 2 || !kmUji.knalpotApi.length || kmUji.panjang < 2.1 || kmUji.radiusRoda < 0.32) {
  throw new Error('rig sepeda motor proporsional & suspensi belum lengkap');
}
const efekUji = ctx.VFX.buatSistemVFX(THREE, { add(){} });
supirUji.position.set(-12.9, 0.2, -10);
const daftarMotorUji = [motorUji];
const ctrlMotor = ctx.buatControllerKarakter({
  padaTriggerInteraksi() {
    if (ctrlMotor.state.transisiMobil) return;
    if (ctrlMotor.state.sedangMengemudi) ctrlMotor.keluarMobil(supirUji, { pijakanDasar: M.tinggiPermukaanPeta });
    else {
      const m = ctrlMotor.cariMobilTerdekat(supirUji.position, daftarMotorUji);
      if (m) ctrlMotor.masukMobil(m, supirUji);
    }
  }
});
ctrlMotor.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
if (!ctrlMotor.state.transisiMobil || ctrlMotor.state.transisiMobil.jenisKendaraan !== 'motor') {
  throw new Error('trigger E gagal memulai transisi menaiki motor');
}
for (let s = 0; s < 18; s++) ctrlMotor.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (!ctrlMotor.state.sedangMengemudi || ctrlMotor.state.mobilAktif !== motorUji || kmUji.standar.rotation.x < 1.2 || Math.abs(kmUji.standar.rotation.z) > 0.2) {
  throw new Error('karakter gagal naik ke motor atau standar samping tidak melipat ke belakang');
}
if (kmUji.kursiSupir.y < 0.56 || !kmUji.sorotDepan || !kmUji.sorotDepan[0].visible || kmUji.lampuDepan[0].material.emissive.getHex() !== 0xfef08a) {
  throw new Error('kursi motor atau lampu depan saat dinaiki belum aktif');
}
ctrlMotor.padaKeyDown({ code: 'KeyW', key: 'w' });
ctrlMotor.padaKeyDown({ code: 'KeyD', key: 'd' });
const zMotorAwal = motorUji.position.z;
let hasilMotor = null;
for (let s = 0; s < 16; s++) {
  hasilMotor = ctrlMotor.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false, waktu: s * 0.05 });
  efekUji.perbarui(0.05, { kendaraan: motorUji, kecepatan: hasilMotor.kecepatan, gas: hasilMotor.gas, rem: hasilMotor.rem, turbo: hasilMotor.turbo, sudutStir: hasilMotor.sudutStir, pijakanDasar: M.tinggiPermukaanPeta });
}
const asapAktifJalan = efekUji.poolAsap.filter(a => a.aktif).length;
const jejakTipis = efekUji.poolJejak.filter(j => j.aktif);
if (motorUji.position.z <= zMotorAwal + 1.0 || Math.abs(kmUji.porosKemudi.rotation.y) < 0.05 || kmUji.putaranRoda <= 5 || hasilMotor.pose !== 'duduk_motor' || asapAktifJalan < 1 || !jejakTipis.length || jejakTipis[0].opacityAwal >= 0.35 || !efekUji.sorotTanah.luar.mesh.visible) {
  throw new Error('kendali WASD, putaran roda, asap, sorot tanah, atau jejak ban tipis motor gagal');
}
// Uji rem: shockbreaker depan menukik kompresi, jejak ban rem tegas, & lampu rem menyala terang + pendar tanah merah
ctrlMotor.padaKeyUp({ code: 'KeyW', key: 'w' });
ctrlMotor.padaKeyDown({ code: 'KeyS', key: 's' });
let maksKompresiDepanRem = -1;
let remNyalaTerang = false;
for (let s = 0; s < 8; s++) {
  const hr = ctrlMotor.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false, waktu: 1 + s * 0.05 });
  maksKompresiDepanRem = Math.max(maksKompresiDepanRem, hr.kompresiDepan || 0);
  if (kmUji.pendarRem && kmUji.pendarRem[0].visible && kmUji.lampuRem[0].material.emissive.getHex() === 0xff1e38) {
    remNyalaTerang = true;
  }
  efekUji.perbarui(0.05, { kendaraan: motorUji, kecepatan: hr.kecepatan, gas: hr.gas, rem: hr.rem, lampuRem: hr.lampuRem, turbo: hr.turbo, sudutStir: hr.sudutStir, pijakanDasar: M.tinggiPermukaanPeta });
}
const jejakRemTebal = efekUji.poolJejak.filter(j => j.aktif && j.opacityAwal >= 0.6);
if (maksKompresiDepanRem <= 0.015 || kmUji.suspensi.forkAtas.position.y >= -0.005 || !jejakRemTebal.length || !remNyalaTerang || !efekUji.pendarTanahRem.mesh.visible) {
  throw new Error('mekanisme shockbreaker depan, lampu rem terang, pendar rem tanah, atau jejak ban rem tegas gagal: komp=' + maksKompresiDepanRem);
}

// Uji sistem/waktu.js, sistem/cuaca.js, & sistem/lighting.js: warna cerah, gabung cuaca+waktu, & sorot kendaraan
const wkUji = ctx.WK.buatSistemWaktu('siang');
const ccUji = ctx.CC.buatSistemCuaca('cerah');
if (wkUji.daftar.length < 7 || !wkUji.aturan.dini_hari || !wkUji.aturan.sunrise || !wkUji.aturan.siang || !wkUji.aturan.sore || !wkUji.aturan.sunset || !ccUji.aturan.hujan) {
  throw new Error('sistem/waktu.js atau sistem/cuaca.js belum lengkap');
}
ccUji.atur('hujan');
const gabungUji = ccUji.gabungDenganWaktu(wkUji.atur('sore'));
if (!gabungUji || gabungUji.langitBg === wkUji.aturan.sore.langitBg || gabungUji.faktorBerkasKendaraan <= wkUji.aturan.sore.faktorBerkasKendaraan) {
  throw new Error('penggabungan cuaca.js dan waktu.js tidak berjalan');
}
const adeganUjiLampu = new THREE.Group();
const rendererTiruan = { shadowMap: { enabled: false, type: 0 }, toneMapping: 0 };
const sistemCahayaUji = ctx.LT.buatSistemLighting(THREE, adeganUjiLampu, rendererTiruan);
if (rendererTiruan.shadowMap.type !== THREE.PCFSoftShadowMap) {
  throw new Error('lighting.js gagal mengaktifkan PCFSoftShadowMap');
}
ctx.LT.bersihkanLampuOtonom();
ctx.buatProperti('tiangLampu', THREE, adeganUjiLampu, { x: 118.6, y: 0, z: -23.5, duaLengan: true });
const marketUji = ctx.BE.buatModelBangunan(THREE, 'Supermarket');
marketUji.position.set(130, 0, -33);
adeganUjiLampu.add(marketUji);

sistemCahayaUji.aturWaktu('siang');
sistemCahayaUji.aturCuaca('cerah');
const infoCahayaSiang = sistemCahayaUji.perbarui({ diPeta: true, fokus: { x: 130, y: 0, z: -26 } });
if (infoCahayaSiang.lampuOtonomAktif || sistemCahayaUji.poolLampuJalan[0].intensity !== 0 || sistemCahayaUji.poolLampuInterior[0].intensity !== 0) {
  throw new Error('lampu jalan dan interior supermarket harus padam otomatis saat siang cerah');
}

sistemCahayaUji.aturWaktu('malam');
sistemCahayaUji.aturCuaca('cerah');
const infoCahayaMalam = sistemCahayaUji.perbarui({ diPeta: true, mengemudi: true, kendaraan: motorUji, lampuAktif: true, lampuRem: true, fokus: { x: 130, y: 0, z: -26 } });
if (infoCahayaMalam.waktu !== 'malam' || !infoCahayaMalam.lampuOtonomAktif || sistemCahayaUji.lampuDepanSpot.intensity < 2 || sistemCahayaUji.lampuRemPoint.intensity < 1.5 || !kmUji.sorotDepan[0].userData.bahanBerkas) {
  throw new Error('lighting.js malam atau berkas volumetrik kendaraan tidak bekerja');
}
if (infoCahayaMalam.jumlahJalanMenyala < 2 || infoCahayaMalam.jumlahInteriorMenyala < 2 || sistemCahayaUji.poolLampuJalan[0].intensity < 0.8 || sistemCahayaUji.poolLampuJalan[0].intensity > 1.8 || sistemCahayaUji.poolLampuInterior[0].intensity < 0.7 || sistemCahayaUji.poolLampuInterior[0].intensity > 1.6) {
  throw new Error('intensitas lampu jalan atau interior supermarket malam belum realistis/seimbang');
}
const lampuJalanPertama = ctx.LT.DAFTAR_LAMPU_OTONOM.find(l => l.tipe === 'jalan');
const lampuMarketUji = ctx.LT.DAFTAR_LAMPU_OTONOM.find(l => l.tipe === 'interior');
if (!lampuJalanPertama || !lampuJalanPertama.berkas[0].visible || !lampuJalanPertama.pendar[0].visible || lampuJalanPertama.panelMaterial[0].emissive.getHex() !== 0xffe4a3 || !lampuMarketUji || lampuMarketUji.panelMaterial[0].emissive.getHex() !== 0xffeec8) {
  throw new Error('panel emissive, berkas turun, atau pendar tanah lampu malam tidak aktif');
}
ctrlMotor.padaKeyUp({ code: 'KeyS', key: 's' });
ctrlMotor.padaKeyDown({ code: 'KeyW', key: 'w' });
ctrlMotor.padaKeyDown({ code: 'Space', key: ' ', repeat: false });
for (let s = 0; s < 20; s++) ctrlMotor.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (!ctrlMotor.state.sedangTurbo || !kmUji.knalpotApi[0].visible || ctrlMotor.state.kelajuanMobil <= 26) {
  throw new Error('SPACE turbo motor gagal aktif: ' + ctrlMotor.state.kelajuanMobil);
}
ctrlMotor.padaKeyUp({ code: 'KeyW', key: 'w' });
ctrlMotor.padaKeyUp({ code: 'KeyD', key: 'd' });
ctrlMotor.padaKeyUp({ code: 'Space', key: ' ' });
ctrlMotor.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
for (let s = 0; s < 18; s++) ctrlMotor.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (ctrlMotor.state.sedangMengemudi || kmUji.standar.rotation.x > 0.3 || kmUji.sorotDepan[0].visible) {
  throw new Error('trigger E turun motor, penurunan standar, atau pemadaman lampu gagal');
}

// Uji skuter_matic.js: model proporsional, pose duduk_skuter, physics skuter, lampu depan/rem, & VFX turbo/air/rem
const skuterUji = ctx.buatProperti('skuterMatic', THREE, null, { x: 14, y: 0.2, z: -10, putarY: 0 });
const ksUji = skuterUji.userData.kendaraan;
if (!ksUji || ksUji.jenis !== 'skuter' || !ksUji.porosKemudi || !ksUji.standar || !ksUji.suspensi || ksUji.rodaSemua.length !== 2 || !ksUji.knalpotApi.length || ksUji.panjang < 2.0) {
  throw new Error('rig skuterMatic belum lengkap: ' + JSON.stringify(ksUji));
}
supirUji.position.set(13.1, 0.2, -10);
const daftarSkuterUji = [skuterUji];
const ctrlSkuter = ctx.buatControllerKarakter({
  padaTriggerInteraksi() {
    if (ctrlSkuter.state.transisiMobil) return;
    if (ctrlSkuter.state.sedangMengemudi) ctrlSkuter.keluarMobil(supirUji, { pijakanDasar: M.tinggiPermukaanPeta });
    else {
      const s = ctrlSkuter.cariMobilTerdekat(supirUji.position, daftarSkuterUji);
      if (s) ctrlSkuter.masukMobil(s, supirUji);
    }
  }
});
ctrlSkuter.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
if (!ctrlSkuter.state.transisiMobil || ctrlSkuter.state.transisiMobil.jenisKendaraan !== 'skuter') {
  throw new Error('trigger E gagal memulai transisi menaiki skuter matic');
}
for (let s = 0; s < 16; s++) ctrlSkuter.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (!ctrlSkuter.state.sedangMengemudi || ctrlSkuter.state.mobilAktif !== skuterUji || ksUji.standar.rotation.x < 1.2 || Math.abs(ksUji.standar.rotation.z) > 0.2) {
  throw new Error('karakter gagal menaiki skuter matic atau standar tidak melipat ke belakang');
}
if (ksUji.kursiSupir.y < 0.51 || !ksUji.sorotDepan || !ksUji.sorotDepan[0].visible) {
  throw new Error('posisi kursi skuter atau sorot lampu depan skuter gagal');
}
ctrlSkuter.padaKeyDown({ code: 'KeyW', key: 'w' });
ctrlSkuter.padaKeyDown({ code: 'KeyA', key: 'a' });
ctrlSkuter.padaKeyDown({ code: 'Space', key: ' ', repeat: false });
let hasilSkuter = null;
for (let s = 0; s < 18; s++) {
  hasilSkuter = ctrlSkuter.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false, waktu: s * 0.05 });
  efekUji.perbarui(0.05, { kendaraan: skuterUji, kecepatan: hasilSkuter.kecepatan, gas: hasilSkuter.gas, rem: hasilSkuter.rem, turbo: hasilSkuter.turbo, diAir: true, sudutStir: hasilSkuter.sudutStir, pijakanDasar: M.tinggiPermukaanPeta });
}
const vfxTurboAktif = efekUji.poolTurbo.filter(p => p.aktif).length;
const vfxPercikanAktif = efekUji.poolPercikan.filter(p => p.aktif).length;
if (hasilSkuter.pose !== 'duduk_skuter' || !ctrlSkuter.state.sedangTurbo || !ksUji.knalpotApi[0].visible || vfxTurboAktif < 1 || vfxPercikanAktif < 1 || ksUji.putaranRoda <= 5) {
  throw new Error('physics / animasi duduk_skuter / VFX turbo & percikan skuter matic gagal');
}
ctrlSkuter.padaKeyUp({ code: 'KeyW', key: 'w' });
ctrlSkuter.padaKeyUp({ code: 'KeyA', key: 'a' });
ctrlSkuter.padaKeyUp({ code: 'Space', key: ' ' });
ctrlSkuter.padaKeyDown({ code: 'KeyS', key: 's' });
let remSkuterNyala = false;
for (let s = 0; s < 6; s++) {
  ctrlSkuter.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false, waktu: 2 + s * 0.05 });
  if (ksUji.pendarRem && ksUji.pendarRem[0].visible && ksUji.lampuRem[0].material.emissive.getHex() === 0xff1e38) {
    remSkuterNyala = true;
  }
}
if (!remSkuterNyala) throw new Error('lampu rem skuter matic gagal menyala terang saat mengerem');
ctrlSkuter.padaKeyUp({ code: 'KeyS', key: 's' });
ctrlSkuter.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
for (let s = 0; s < 16; s++) ctrlSkuter.perbaruiMobil(0.05, supirUji, { pijakanDasar: M.tinggiPermukaanPeta, kolisi3D: false });
if (ctrlSkuter.state.sedangMengemudi || ksUji.standar.rotation.x > 0.3 || ksUji.sorotDepan[0].visible) {
  throw new Error('trigger E turun dari skuter matic gagal');
}

// Uji physics.js: keselarasan lereng 4 roda, penahan tebing curam, serta mekanisme masuk air & gaya apung (karakter + mobil)
const medanMiring = (tx, tz) => tx * 0.25 + tz * 0.30;
const hMobilLereng = ctx.KL.gerakMobilDenganKolisi3D({
  x: 0, y: 0, z: 0, nx: 0, nz: 1, rotY: 0,
  pijakanDasar: medanMiring, konteks: { rintangan3D: [], abaikan2D: true, abaikanAir: true }
});
if (hMobilLereng.terbentur || hMobilLereng.pitchTarget >= -0.15 || hMobilLereng.rollTarget <= 0.15) {
  throw new Error('keselarasan 4 roda pitch/roll pada lereng bukit tidak aktif: ' + JSON.stringify(hMobilLereng));
}

const tebingCuram = (tx, tz) => (tz > 1.5 ? 5.0 : 0);
const hMobilTebing = ctx.KL.gerakMobilDenganKolisi3D({
  x: 0, y: 0, z: 0, nx: 0, nz: 0.6, rotY: 0,
  pijakanDasar: tebingCuram, konteks: { rintangan3D: [], abaikan2D: true, abaikanAir: true }
});
if (!hMobilTebing.terbentur || hMobilTebing.z > 0.05) {
  throw new Error('mobil gagal ditahan sebelum menembus dinding tebing curam');
}

// Uji karakter masuk ke air danau (-240, 190): mengapung & animasi berenang
const perenangUji = ctx.buatKarakter(THREE, { lambai: false });
perenangUji.scale.set(0.72, 0.72, 0.72);
perenangUji.position.set(-240, -1.9, 190);
ctrlMobil.padaKeyDown({ code: 'KeyW', key: 'w' });
let resRenang;
for (let k = 0; k < 12; k++) {
  resRenang = ctrlMobil.perbarui(0.05, perenangUji, {
    sudutKamera: 0, pijakanDasar: M.tinggiTanahNyataPeta, waktu: k * 0.05, rintangan3D: [], rintanganPintu: [], abaikan2D: true
  });
  ctx.animasikan(perenangUji, resRenang.gerak, k * 0.05);
}
ctrlMobil.padaKeyUp({ code: 'KeyW', key: 'w' });
if (!resRenang.diAir || !resRenang.berenang || resRenang.gerak !== 'berenang' || perenangUji.position.y < -2.3 || perenangUji.userData.sendi.pinggul.rotation.x <= 1.0) {
  throw new Error('fisika masuk air & berenang horizontal gagal: ' + JSON.stringify(resRenang) + ' y=' + perenangUji.position.y);
}

// Uji jalan menuruni lereng rumput tidak memicu pose lompat / A-pose
const pejalanLereng = ctx.buatKarakter(THREE, { lambai: false });
pejalanLereng.scale.set(0.72, 0.72, 0.72);
pejalanLereng.position.set(0, 2.0, 0);
const medanTurun = (tx, tz) => 2.0 + tz * 0.25;
ctrlMobil.state.diTanah = true;
ctrlMobil.state.kecepatanY = 0;
ctrlMobil.padaKeyDown({ code: 'KeyW', key: 'w' });
const resLerengKar = ctrlMobil.perbarui(0.05, pejalanLereng, {
  sudutKamera: 0, pijakanDasar: medanTurun, rintangan3D: [], rintanganPintu: [], abaikan2D: true
});
ctrlMobil.padaKeyUp({ code: 'KeyW', key: 'w' });
ctx.animasikan(pejalanLereng, resLerengKar.gerak, 0.25);
if (resLerengKar.gerak !== 'jalan' || !resLerengKar.diTanah || Math.abs(pejalanLereng.userData.sendi.lenganKiri.bahu.rotation.z) > 0.12) {
  throw new Error('jalan di lereng rumput masih memicu pose lompat/A-pose: ' + JSON.stringify(resLerengKar));
}

// Uji jongkok.js & trigger key "J": pose jongkok, berjalan jongkok, serta tinggi kolisi merendah
pejalanLereng.position.set(0, 0, 0);
const ctrlJongkok = ctx.buatControllerKarakter();
ctrlJongkok.padaKeyDown({ code: 'KeyJ', key: 'j', repeat: false });
if (!ctrlJongkok.state.sedangJongkok) throw new Error('trigger J gagal mengaktifkan mode jongkok');
const resJongkokDiam = ctrlJongkok.perbarui(0.05, pejalanLereng, {
  pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true
});
ctx.animasikan(pejalanLereng, resJongkokDiam.gerak, 0.2);
const sndJongkok = pejalanLereng.userData.sendi;
const sudutBetisJongkok = Math.abs(sndJongkok.kakiKiri.paha.rotation.x + sndJongkok.kakiKiri.lutut.rotation.x);
if (resJongkokDiam.gerak !== 'jongkok' || sndJongkok.pinggul.position.y > 0.50 || sndJongkok.kakiKiri.lutut.rotation.x <= 1.8 || sudutBetisJongkok >= 0.35) {
  throw new Error('pose jongkok kurang rendah atau telapak kaki tidak rata menapak: y=' + sndJongkok.pinggul.position.y);
}
ctrlJongkok.padaKeyDown({ code: 'KeyW', key: 'w' });
const resJalanJongkok = ctrlJongkok.perbarui(0.05, pejalanLereng, {
  pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true
});
ctrlJongkok.padaKeyUp({ code: 'KeyW', key: 'w' });
if (!resJalanJongkok.jongkok || resJalanJongkok.gerak !== 'jalan_jongkok') {
  throw new Error('gerak berjalan sambil jongkok gagal: ' + JSON.stringify(resJalanJongkok));
}
const kolisiJongkok = ctx.KL.gerakDenganKolisi3D({
  x: 0, y: 0, z: 0, nx: 0, nz: 0, skala: 1, pijakanDasar: () => 0,
  konteks: { rintangan3D: [], rintanganPintu: [], abaikan2D: true, sendi: pejalanLereng.userData.sendi }
});
if (kolisiJongkok.tinggiKarakter >= 2.25) {
  throw new Error('tinggi kolisi karakter saat jongkok tidak ikut merendah: ' + kolisiJongkok.tinggiKarakter);
}

// Uji tiarap.js & trigger key "T": otomatis keluar dari jongkok, berbaring rata di tanah, merayap, & tinggi kolisi rendah
ctrlJongkok.padaKeyDown({ code: 'KeyT', key: 't', repeat: false });
if (!ctrlJongkok.state.sedangTiarap || ctrlJongkok.state.sedangJongkok) {
  throw new Error('trigger T gagal mengaktifkan tiarap / mematikan jongkok');
}
const resTiarapDiam = ctrlJongkok.perbarui(0.05, pejalanLereng, {
  pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true
});
ctx.animasikan(pejalanLereng, resTiarapDiam.gerak, 0.2);
if (resTiarapDiam.gerak !== 'tiarap' || sndJongkok.pinggul.position.y > 0.30 || sndJongkok.pinggul.rotation.x <= 1.3) {
  throw new Error('pose tiarap tidak berbaring rata di tanah: y=' + sndJongkok.pinggul.position.y);
}
ctrlJongkok.padaKeyDown({ code: 'KeyW', key: 'w' });
const resJalanTiarap = ctrlJongkok.perbarui(0.05, pejalanLereng, {
  pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true
});
ctrlJongkok.padaKeyUp({ code: 'KeyW', key: 'w' });
if (!resJalanTiarap.tiarap || resJalanTiarap.gerak !== 'jalan_tiarap') {
  throw new Error('gerak merayap saat tiarap gagal: ' + JSON.stringify(resJalanTiarap));
}
const kolisiTiarap = ctx.KL.gerakDenganKolisi3D({
  x: 0, y: 0, z: 0, nx: 0, nz: 0, skala: 1, pijakanDasar: () => 0,
  konteks: { rintangan3D: [], rintanganPintu: [], abaikan2D: true, sendi: pejalanLereng.userData.sendi }
});
if (kolisiTiarap.tinggiKarakter >= 1.45) {
  throw new Error('tinggi kolisi karakter saat tiarap tidak merendah: ' + kolisiTiarap.tinggiKarakter);
}
ctrlJongkok.padaKeyDown({ code: 'KeyT', key: 't', repeat: false });
if (ctrlJongkok.state.sedangTiarap) throw new Error('trigger T gagal menonaktifkan mode tiarap');

// Uji mobil masuk ke air danau (-240, 190): mengapung di air & hambatan air
mobilUji.position.set(-240, -1.2, 190);
mobilUji.rotation.set(0, 0, 0);
ctrlMobil.masukMobil(mobilUji, perenangUji, { instan: true });
ctrlMobil.padaKeyDown({ code: 'KeyW', key: 'w' });
let resMobilAir;
for (let k = 0; k < 20; k++) {
  resMobilAir = ctrlMobil.perbaruiMobil(0.05, perenangUji, {
    pijakanDasar: M.tinggiTanahNyataPeta, waktu: k * 0.05, rintangan3D: [], rintanganPintu: [], abaikan2D: true
  });
}
ctrlMobil.padaKeyUp({ code: 'KeyW', key: 'w' });
if (!resMobilAir.diAir || !resMobilAir.mengapung || mobilUji.position.y < -2.2 || resMobilAir.kecepatan >= 18) {
  throw new Error('fisika mengapung & hambatan air pada mobil gagal: ' + JSON.stringify(resMobilAir) + ' y=' + mobilUji.position.y);
}
ctrlMobil.keluarMobil(perenangUji, { pijakanDasar: M.tinggiTanahNyataPeta, instan: true });
if (perenangUji.position.y < -2.3) {
  throw new Error('keluar mobil di atas air harus langsung mengapung di permukaan: y=' + perenangUji.position.y);
}

// Uji tabrakan antar-kendaraan & objek dinamis tanpa stuck (menggeser mobil/motor/pot + kotak kolisi RINTANGAN_3D)
const gTabrakUji = new THREE.Group();
const mobilPenabrak = ctx.buatProperti('mobilParkir', THREE, gTabrakUji, { x: 0, y: 0, z: -6, putarY: 0 });
const mobilTarget = ctx.buatProperti('mobilParkir', THREE, gTabrakUji, { x: 0, y: 0, z: 0, putarY: 0 });
const boxPenabrak = { x: 0, yMin: 0, yMax: 1.54, z: -6, w: 1.96, h: 1.54, d: 4.30, wAsli: 1.96, dAsli: 4.30, rotY: 0, kategori: 'objek', kendaraan: mobilPenabrak };
const boxTarget = { x: 0, yMin: 0, yMax: 1.54, z: 0, w: 1.96, h: 1.54, d: 4.30, wAsli: 1.96, dAsli: 4.30, rotY: 0, kategori: 'objek', kendaraan: mobilTarget };
mobilPenabrak.userData.kolisi = boxPenabrak;
mobilTarget.userData.kolisi = boxTarget;
const rintTabrak = [boxPenabrak, boxTarget];
const ctrlTabrak = ctx.buatControllerKarakter();
const supirTabrak = ctx.buatKarakter(THREE, { lambai: false });
ctrlTabrak.masukMobil(mobilPenabrak, supirTabrak, { instan: true });
ctrlTabrak.padaKeyDown({ code: 'KeyW', key: 'w' });
let resTabrak = null;
for (let s = 0; s < 25; s++) {
  resTabrak = ctrlTabrak.perbaruiMobil(0.05, supirTabrak, { pijakanDasar: () => 0, rintangan3D: rintTabrak, rintanganPintu: [], abaikan2D: true });
  ctx.KL.perbaruiSemuaKendaraanDinamis(0.05, [mobilTarget], { pijakanDasar: () => 0, rintangan3D: rintTabrak, rintanganPintu: [], abaikan2D: true });
}
ctrlTabrak.padaKeyUp({ code: 'KeyW', key: 'w' });
if (mobilTarget.position.z <= 1.2 || boxTarget.z <= 1.2 || mobilPenabrak.position.z <= -3.5) {
  throw new Error('tabrakan antar kendaraan masih stuck / gagal menggeser objek & kotak kolisi: penabrakZ=' + mobilPenabrak.position.z.toFixed(2) + ' targetZ=' + mobilTarget.position.z.toFixed(2) + ' boxZ=' + boxTarget.z.toFixed(2));
}

// Uji motor standing/wheelie terukur saat menekan SPACE turbo & jatuh dari motor (karakter, motor, VFX, ekspresi)
const motorStanding = ctx.buatProperti('motorParkir', THREE, null, { x: 0, y: 0, z: 0, putarY: 0 });
const kmSt = motorStanding.userData.kendaraan;
if (!kmSt.porosWheelie || !kmSt.titikPorosWheelie) throw new Error('porosWheelie motorParkir belum tersedia');
const pengendaraUji = ctx.buatKarakter(THREE, { lambai: false });
ctrlTabrak.masukMobil(motorStanding, pengendaraUji, { instan: true });
ctrlTabrak.padaKeyDown({ code: 'KeyW', key: 'w' });
ctrlTabrak.padaKeyDown({ code: 'Space', key: ' ', repeat: false });
let maksWheelie = 0;
let resWheelie = null;
const efekCrashUji = ctx.VFX.buatSistemVFX(THREE, { add(){} });
for (let s = 0; s < 22; s++) {
  resWheelie = ctrlTabrak.perbaruiMobil(0.05, pengendaraUji, { pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true });
  maksWheelie = Math.max(maksWheelie, resWheelie.sudutWheelie || 0);
  efekCrashUji.perbarui(0.05, { kendaraan: motorStanding, kecepatan: resWheelie.kecepatan, gas: resWheelie.gas, rem: resWheelie.rem, turbo: resWheelie.turbo, sudutWheelie: resWheelie.sudutWheelie, pijakanDasar: () => 0 });
}
if (maksWheelie < 0.18 || maksWheelie > 0.52 || kmSt.porosWheelie.rotation.x >= -0.15) {
  throw new Error('mekanisme standing/wheelie terukur motor gagal: sudut=' + maksWheelie);
}
const jejakWheelieDepan = efekCrashUji.poolJejak.filter(j => j.aktif);
if (!jejakWheelieDepan.length) throw new Error('jejak ban belakang saat wheelie gagal muncul');

// Tabrak dinding keras saat melaju turbo -> memicu jatuh dari motor (terpelanting -> meluncur -> terkapar -> bangkit)
const dindingTabrak = [{ x: 0, yMin: 0, yMax: 5, z: motorStanding.position.z + 1.8, w: 8, h: 5, d: 1.2, rotY: 0, kategori: 'bangunan' }];
let hCrash = null;
for (let s = 0; s < 10; s++) {
  hCrash = ctrlTabrak.perbaruiMobil(0.05, pengendaraUji, { pijakanDasar: () => 0, rintangan3D: dindingTabrak, rintanganPintu: [], abaikan2D: true });
  if (hCrash.benturan) efekCrashUji.picuBenturan(hCrash.benturan);
  if (hCrash.baruJatuhMotor || ctrlTabrak.state.jatuhMotor) break;
}
ctrlTabrak.padaKeyUp({ code: 'KeyW', key: 'w' });
ctrlTabrak.padaKeyUp({ code: 'Space', key: ' ' });
if (!ctrlTabrak.state.jatuhMotor || hCrash.ekspresiDisarankan !== 'panik' || !efekCrashUji.poolApiBentur.some(p => p.aktif)) {
  throw new Error('tabrakan motor kecepatan tinggi gagal memicu mekanisme jatuh, ekspresi panik, atau VFX percikan');
}
const faseJatuhTerlihat = new Set([ctrlTabrak.state.jatuhMotor.fase]);
const ekspJatuhTerlihat = new Set([hCrash.ekspresiDisarankan]);
let langkahPemulihan = 0;
while (ctrlTabrak.state.jatuhMotor && langkahPemulihan++ < 140) {
  const hj = ctrlTabrak.perbarui(0.05, pengendaraUji, { pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true });
  if (hj.faseJatuh) faseJatuhTerlihat.add(hj.faseJatuh);
  if (hj.ekspresiDisarankan) ekspJatuhTerlihat.add(hj.ekspresiDisarankan);
  ctx.KL.perbaruiSemuaKendaraanDinamis(0.05, [motorStanding], { pijakanDasar: () => 0, rintangan3D: [], rintanganPintu: [], abaikan2D: true });
  if (hj.benturan) efekCrashUji.picuBenturan(hj.benturan);
}
if (ctrlTabrak.state.jatuhMotor || !faseJatuhTerlihat.has('terpelanting') || !faseJatuhTerlihat.has('meluncur') || !faseJatuhTerlihat.has('bangkit') || !ekspJatuhTerlihat.has('meringis')) {
  throw new Error('siklus fisika/animasi/ekspresi jatuh dari motor tidak lengkap: fase=' + [...faseJatuhTerlihat].join(',') + ' eksp=' + [...ekspJatuhTerlihat].join(','));
}
if (!motorStanding.userData.dinamika || !motorStanding.userData.dinamika.sedangJatuh || Math.abs(kmSt.rollJatuh) < 0.9) {
  throw new Error('motor yang ditinggal terjatuh tidak tumbang miring secara realistis: roll=' + kmSt.rollJatuh);
}
// Naik kembali menegakkan motor yang terjatuh
ctrlTabrak.masukMobil(motorStanding, pengendaraUji, { instan: true });
if (motorStanding.userData.dinamika.sedangJatuh || kmSt.rollJatuh !== 0) {
  throw new Error('menaiki kembali motor terjatuh gagal menegakkan motor');
}

// Uji Barbershop realistis: ruangan luas (88, -35, 18x12), parkir mobil/motor, Tukang Cukur, duduk di kursi cukur, proses mencukur -> botak.js & tumpukan rambut
const ruangBarber = ctx.KR.DAFTAR_RUANGAN.find(r => r.nama === 'Barbershop');
if (!ruangBarber || ruangBarber.w < 16 || ruangBarber.d < 10) {
  throw new Error('ruangan interior Barbershop belum diperluas dan terdaftar: ' + JSON.stringify(ruangBarber));
}
if (!ctx.T.some(tk => tk.nama === 'Tukang Cukur')) {
  throw new Error('karakter Tukang Cukur (tukangcukur.js) belum terdaftar di DAFTAR_TOKOH');
}
if (!html.includes('id="menuGayaRambut"') || !html.includes('id="daftarGayaRambutFloat"') || !html.includes('bankRambut:') || !html.includes('sapuBarbershop:') || !html.includes('barberPole:')) {
  throw new Error('menu floating gaya rambut atau label UI barberPole/bankRambut/sapuBarbershop belum terpasang di index.html');
}
if (!/perbaruiMenuRambutFloat[\s\S]*sedangDudukKursiCukur[\s\S]*pose === 'duduk_cukur'[\s\S]*if \(!sedangDudukKursiCukur\)/.test(html)) {
  throw new Error('menu floating gaya rambut harus hanya muncul saat duduk di kursi cukur');
}
if (!ctx.GR.DAFTAR_GAYA_RAMBUT.botak || !ctx.GR.DAFTAR_GAYA_RAMBUT.semula || ctx.GR.ambilDaftarGayaRambut().length < 2) {
  throw new Error('katalog gaya_rambut (botak & semula) belum lengkap');
}
const stBarber = ctx.BB.DAFTAR_BARBERSHOP[0];
if (!stBarber || !stBarber.tukangCukur || !stBarber.alatTangan || !stBarber.tumpukanRambut || !stBarber.bankRambut || !stBarber.sapuTangan || !stBarber.tiangBarber || stBarber.tiangBarber.length < 2) {
  throw new Error('stasiun Barbershop, Barber Pole, Tukang Cukur, alat cukur tangan, tumpukan rambut, bank rambut, atau sapu tangan belum terdaftar');
}
const pelangganCukur = ctx.buatKarakter(THREE, ctx.T[0]);
pelangganCukur.scale.setScalar(0.72);
if (!pelangganCukur.userData.rambut || !pelangganCukur.userData.rambut.grup.visible || pelangganCukur.userData.rambut.gayaSaatIni === 'botak') {
  throw new Error('rambut awal karakter Pemuda harus tampil sebelum dicukur');
}
pelangganCukur.position.set(stBarber.kursiPos.x + 1.1, 0.1, stBarber.kursiPos.z);
const ctrlBarber = ctx.buatControllerKarakter({
  padaTriggerInteraksi() {
    const dtT = ctrlBarber.state.dudukTempat;
    if (ctrlBarber.state.sedangDuduk && dtT && dtT.pose === 'duduk_cukur') ctx.BB.mulaiCukurRambut(pelangganCukur, { model: 'botak' });
  }
});
ctrlBarber.aturDuduk(true, { karakter: pelangganCukur, instan: true });
if (!ctrlBarber.state.sedangDuduk || !ctrlBarber.state.dudukTempat || ctrlBarber.state.dudukTempat.pose !== 'duduk_cukur' || pelangganCukur.position.y < 0.34) {
  throw new Error('karakter gagal duduk proporsional di atas Kursi Cukur Barbershop');
}
ctx.animasikan(pelangganCukur, 'duduk_cukur', 0.2);
const sendiBarberPelanggan = pelangganCukur.userData.sendi;
if (sendiBarberPelanggan.lenganKanan.bahu.rotation.x < -0.30 || sendiBarberPelanggan.lenganKiri.bahu.rotation.z >= 0) {
  throw new Error('posisi tangan duduk di kursi cukur belum menumpu alami di paha');
}
const bagDudukCukur = ctx.KL.hitungKotakHumanoid(
  pelangganCukur.position.x, pelangganCukur.position.y, pelangganCukur.position.z,
  0.72, pelangganCukur.rotation.y, pelangganCukur.userData.sendi, true
);
const pahaCukurMinY = Math.min(...bagDudukCukur.filter(b => b.nama.startsWith('paha') || b.nama === 'pinggul').map(b => b.yMin));
if (pahaCukurMinY < 0.68) {
  throw new Error('posisi duduk kursi cukur masih menembus jok dudukan: yMin=' + pahaCukurMinY.toFixed(3));
}
ctrlBarber.padaKeyDown({ code: 'KeyE', key: 'e', repeat: false });
if (!ctx.BB.apakahSedangCukur()) throw new Error('trigger E di kursi cukur gagal memulai proses pencukuran');
const efekBarber = ctx.VFX.buatSistemVFX(THREE, { add(){} });
const tcAsli = stBarber.tukangCukur;
const tcUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tukang Cukur'));
stBarber.tukangCukur = tcUji;
const levelBankAwal = stBarber.bankRambut.userData.bankRambut.getLevel();
let adaVfxRambut = false;
let lenganCukurGerak = false;
const bahuAwalCukur = tcUji.userData.sendi.lenganKanan.bahu.rotation.x;
for (let s = 0; s < 55; s++) {
  const hb = ctx.BB.perbaruiBarbershop(0.1, { waktu: s * 0.1 });
  if (hb.potongRambut) efekBarber.perbarui(0.1, { potongRambut: hb.potongRambut });
  if (efekBarber.poolRambut.some(r => r.aktif)) adaVfxRambut = true;
  if (Math.abs(tcUji.userData.sendi.lenganKanan.bahu.rotation.x - bahuAwalCukur) > 0.4) lenganCukurGerak = true;
  if (hb.baruSelesai) break;
}
if (ctx.BB.apakahSedangCukur() || pelangganCukur.userData.rambut.gayaSaatIni !== 'botak' || pelangganCukur.userData.rambut.grup.visible || !pelangganCukur.userData.rambut.kilauBotak.visible || !adaVfxRambut || !lenganCukurGerak || !stBarber.tumpukanRambut.visible) {
  throw new Error('mekanisme pencukuran gagal');
}
// Uji fase pembersihan: Tukang Cukur menyapu rambut di lantai & menyetor ke Bank Rambut
let selesaiBersih = false;
for (let b = 0; b < 45; b++) {
  const hb2 = ctx.BB.perbaruiBarbershop(0.1, { waktu: 6 + b * 0.1 });
  if (hb2.baruSelesaiBersih) { selesaiBersih = true; break; }
}
stBarber.tukangCukur = tcAsli;
const levelBankAkhir = stBarber.bankRambut.userData.bankRambut.getLevel();
if (!selesaiBersih || stBarber.sedangMembersihkan || stBarber.tumpukanRambut.visible || stBarber.totalSetoranBank < 1 || levelBankAkhir <= levelBankAwal) {
  throw new Error('pembersihan rambut ke Bank Rambut gagal');
}
// Uji gaya rambut Kembalikan ke Semula (semula.js)
ctx.GR.terapkanGayaRambut(pelangganCukur, 'semula');
if (pelangganCukur.userData.rambut.gayaSaatIni !== pelangganCukur.userData.rambut.gayaAwal || !pelangganCukur.userData.rambut.grup.visible || pelangganCukur.userData.rambut.kilauBotak.visible) {
  throw new Error('gaya rambut semula gagal memulihkan rambut asli');
}
// Uji duduk & kolisi keluar di Kursi Cukur dan Kursi Tunggu Barbershop
ctrlBarber.aturDuduk(false, { karakter: pelangganCukur, instan: true });
if (pelangganCukur.position.x < 84 - 5.6 || Math.abs(pelangganCukur.position.y - 0.1) > 0.05) {
  throw new Error('posisi keluar kursi cukur gagal berada di jalur aman bebas kolisi');
}
pelangganCukur.position.set(84 + 6.4, 0.1, -35 - 0.8);
ctrlBarber.aturDuduk(true, { karakter: pelangganCukur, instan: true });
if (!ctrlBarber.state.sedangDuduk || ctrlBarber.state.dudukTempat.pose !== 'duduk_tunggu' || pelangganCukur.position.y < 0.30) {
  throw new Error('karakter gagal duduk proporsional di Kursi Tunggu Barbershop');
}
ctrlBarber.aturDuduk(false, { karakter: pelangganCukur, instan: true });
if (pelangganCukur.position.x > 84 + 6.6 || Math.abs(pelangganCukur.position.y - 0.1) > 0.05) {
  throw new Error('posisi keluar kursi tunggu gagal berada di jalur aman bebas kolisi');
}

// Uji Key Binding Menu, Mobil Ambulan, Tim Medis (3 orang), Supir Ambulan, & Kombo X (Pukul -> Tendang -> Injak -> Memar -> Pingsan -> Tewas -> Evakuasi RS -> Pulih)
if (!html.includes('id="tombolKeyBinding"') || !html.includes('id="menuKeyBinding"') || !html.includes('mobilAmbulan:') || !html.includes('tanduMedis:') || !html.includes('blankar:') || !html.includes('ranjangPasien:') || !html.includes('mejaResepsionis:') || !html.includes('kursiStandby:')) {
  throw new Error('tombol/menu Key Binding atau label UI Rumah Sakit/ambulan/tanduMedis/blankar belum terpasang di index.html');
}
for (const namaPeran of ['Tim Medis', 'Supir Ambulan', 'Perawat', 'Dokter', 'Resepsionis']) {
  if (!ctx.T.some(tk => tk.nama === namaPeran)) throw new Error('karakter peran medis RS belum terdaftar: ' + namaPeran);
}
const unitMedisUji = ctx.MD.DAFTAR_UNIT_MEDIS[0];
if (!unitMedisUji || !unitMedisUji.ambulan || !unitMedisUji.supir || !unitMedisUji.dokter || !unitMedisUji.perawat || !unitMedisUji.resepsionis || !unitMedisUji.tandu || !unitMedisUji.blankar || !unitMedisUji.timMedis || unitMedisUji.timMedis.length !== 3) {
  throw new Error('unit evakuasi medis RS (ambulan, supir, dokter, perawat, resepsionis, tandu, blankar, 3 tim medis) belum lengkap');
}
const ruangRSUji = ctx.KR.DAFTAR_RUANGAN.find(r => r.nama === 'Rumah sakit');
if (!ruangRSUji || ruangRSUji.w < 28 || ruangRSUji.d < 14) {
  throw new Error('ruangan interior Rumah sakit belum diperluas dan terdaftar');
}
const korbanUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pedagang'));
korbanUji.scale.setScalar(0.72);
korbanUji.position.set(128, 0.1, -13);
const penyerangUji = ctx.buatKarakter(THREE, ctx.T[0]);
penyerangUji.scale.setScalar(0.72);
penyerangUji.position.set(128, 0.1, -11.6);
let waktuUjiSerang = 1;
const urutanAksiUji = [];
const ctrlSerangUji = ctx.buatControllerKarakter({
  ambilKarakter: () => penyerangUji,
  padaTriggerSerang() {
    const hs = ctx.PTG.picuSeranganX(penyerangUji, { aktor: [korbanUji], waktu: waktuUjiSerang });
    if (hs) urutanAksiUji.push(hs.aksi);
  }
});
// 3 pukulan/tendangan berdiri (kombo: pukul_kanan -> pukul_kiri -> tendang) -> memar + jatuh
for (let hit = 0; hit < 3; hit++) {
  ctrlSerangUji.padaKeyDown({ code: 'KeyX', key: 'x', repeat: false });
  for (let s = 0; s < 10; s++) {
    waktuUjiSerang += 0.08;
    ctx.PTG.perbaruiPertarungan(0.08, { pemain: penyerangUji, aktor: [korbanUji], pijakanDasar: () => 0.1, kolisi3D: false, waktu: waktuUjiSerang });
  }
}
const stTargetUji = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === korbanUji);
if (urutanAksiUji.slice(0, 3).join(',') !== 'pukul_kanan,pukul_kiri,tendang') {
  throw new Error('kombo serangan berdiri X tidak sesuai: ' + urutanAksiUji.join(','));
}
if (!stTargetUji || !stTargetUji.memar || stTargetUji.status !== 'terjatuh' || ctx.PTG.ambilEkspresiTarget(stTargetUji) !== 'wajah_memar') {
  throw new Error('korban setelah kombo pukul & tendang harus memar (wajah_memar) dan terjatuh');
}
// Uji 1: Target yang hanya terjatuh (belum pingsan/tewas) wajib bangkit kembali berdiri sendiri TANPA memanggil tim medis!
let pernahBangkitSendiri = false;
for (let b = 0; b < 45; b++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { pemain: penyerangUji, aktor: [korbanUji], pijakanDasar: () => 0.1, kolisi3D: false, waktu: waktuUjiSerang });
  ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, waktu: waktuUjiSerang });
  if (stTargetUji.status === 'bangkit_berdiri') pernahBangkitSendiri = true;
}
if (!pernahBangkitSendiri || stTargetUji.status !== 'sehat' || unitMedisUji.misi !== null) {
  throw new Error('korban yang terjatuh belum pingsan seharusnya bangkit berdiri normal tanpa memanggil ambulan: ' + JSON.stringify({ pernahBangkitSendiri, status: stTargetUji.status, misi: !!unitMedisUji.misi }));
}
// Serang ulang hingga terjatuh lalu injak/tendang bawah -> pingsan -> tewas (tim medis baru datang!)
penyerangUji.position.set(korbanUji.position.x, 0.1, korbanUji.position.z + 1.4);
for (let hit2 = 0; hit2 < 3; hit2++) {
  ctrlSerangUji.padaKeyDown({ code: 'KeyX', key: 'x', repeat: false });
  for (let s = 0; s < 10; s++) {
    waktuUjiSerang += 0.08;
    ctx.PTG.perbaruiPertarungan(0.08, { pemain: penyerangUji, aktor: [korbanUji], pijakanDasar: () => 0.1, kolisi3D: false, waktu: waktuUjiSerang });
  }
}
ctrlSerangUji.padaKeyDown({ code: 'KeyX', key: 'x', repeat: false });
for (let s = 0; s < 10; s++) {
  waktuUjiSerang += 0.08;
  ctx.PTG.perbaruiPertarungan(0.08, { pemain: penyerangUji, aktor: [korbanUji], pijakanDasar: () => 0.1, kolisi3D: false, waktu: waktuUjiSerang });
}
if (stTargetUji.status !== 'pingsan' || ctx.PTG.ambilEkspresiTarget(stTargetUji) !== 'pingsan') {
  throw new Error('injak pertama saat korban jatuh harus memicu pingsan: ' + stTargetUji.status);
}
for (let h2 = 0; h2 < 2; h2++) {
  ctrlSerangUji.padaKeyDown({ code: 'KeyX', key: 'x', repeat: false });
  for (let s = 0; s < 10; s++) {
    waktuUjiSerang += 0.08;
    ctx.PTG.perbaruiPertarungan(0.08, { pemain: penyerangUji, aktor: [korbanUji], pijakanDasar: () => 0.1, kolisi3D: false, waktu: waktuUjiSerang });
  }
}
if (stTargetUji.status !== 'tewas' || ctx.PTG.ambilEkspresiTarget(stTargetUji) !== 'tewas') {
  throw new Error('injak/tendang berulang tidak membuat korban tewas: ' + JSON.stringify({ aksi: urutanAksiUji, status: stTargetUji.status }));
}
// Jalankan siklus lengkap tim medis: angkat korban ke tandu -> gotong -> muat ambulan (1 masuk duluan, 2 luar, 2 naik) -> turun ambulan -> Resepsionis blankar -> pindah ke blankar -> kamar dokter -> pindah ke ranjang -> obati -> pasien bangun realistis & keluar pintu depan RS!
const cadMedis = {
  ambulan: unitMedisUji.ambulan, supir: unitMedisUji.supir, dokter: unitMedisUji.dokter,
  perawat: unitMedisUji.perawat, resepsionis: unitMedisUji.resepsionis, tandu: unitMedisUji.tandu, blankar: unitMedisUji.blankar, timMedis: unitMedisUji.timMedis
};
unitMedisUji.ambulan = ctx.buatProperti('mobilAmbulan', THREE, null, { x: 139, y: 0.1, z: -82, putarY: Math.PI / 2 });
unitMedisUji.tandu = ctx.buatProperti('tanduMedis', THREE, null, { x: 154.2, y: 0.1, z: -103.6 });
unitMedisUji.blankar = ctx.buatProperti('blankar', THREE, null, { x: 146.8, y: 0.1, z: -105.2 });
unitMedisUji.supir = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Supir Ambulan'));
unitMedisUji.supir.scale.setScalar(0.72);
ctx.DK.aturPenghuniTempatDuduk('rs_kursi_standby', unitMedisUji.supir, 0);
unitMedisUji.dokter = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Dokter'));
unitMedisUji.dokter.scale.setScalar(0.72);
unitMedisUji.perawat = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Perawat'));
unitMedisUji.perawat.scale.setScalar(0.72);
unitMedisUji.resepsionis = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Resepsionis'));
unitMedisUji.resepsionis.scale.setScalar(0.72);
unitMedisUji.timMedis = [0, 1, 2].map(() => {
  const tm = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tim Medis'));
  tm.scale.setScalar(0.72);
  return tm;
});

ctx.animasikan(unitMedisUji.supir, 'duduk', 0.5, 1);
const bagSupirUji = ctx.KL.hitungKotakHumanoid(0, unitMedisUji.ambulan.userData.kendaraan.kursiSupir.y, 0, 0.72, 0, unitMedisUji.supir.userData.sendi, false);
const puncakKepalaSupir = Math.max(...bagSupirUji.map(b => b.yMax));
if (puncakKepalaSupir >= 2.25) {
  throw new Error('kepala supir ambulan masih terlalu tinggi / tembus atap kabin: ' + puncakKepalaSupir.toFixed(2));
}

let pernahAngkatKeTandu = false;
let pernahMengotong = false;
let pernahMuatAmbulan = false;
let pernahTurunAmbulan = false;
let pernahPindahBlankar = false;
let pernahDorongBlankarRS = false;
let pernahPindahRanjang = false;
let pernahPerawatanDokterSuster = false;
let pernahPasienBangun = false;
let pernahKeluarPintuRS = false;
let posisiTanduAman = true;
let dokterStetoskopGerak = false;
let susterInfusGerak = false;
let selesaiPulih = false;
for (let sim = 0; sim < 1600; sim++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { pemain: penyerangUji, aktor: [korbanUji], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
  ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (unitMedisUji.misi) {
    const fm = unitMedisUji.misi.fase;
    if (fm === 'angkat_ke_tandu') pernahAngkatKeTandu = true;
    if (fm === 'mengotong') {
      pernahMengotong = true;
      const bagKorbanTandu = ctx.KL.hitungKotakHumanoid(korbanUji.position.x, korbanUji.position.y, korbanUji.position.z, 0.72, korbanUji.rotation.y, korbanUji.userData.sendi, false);
      const minYK = Math.min(...bagKorbanTandu.map(b => b.yMin));
      if (minYK < unitMedisUji.tandu.position.y + 0.56) posisiTanduAman = false;
    }
    if (fm === 'muat_ambulan') pernahMuatAmbulan = true;
    if (fm === 'turun_ambulan') pernahTurunAmbulan = true;
    if (fm === 'pindah_ke_blankar') pernahPindahBlankar = true;
    if (fm === 'dorong_blankar_rs') pernahDorongBlankarRS = true;
    if (fm === 'pindah_ke_ranjang') pernahPindahRanjang = true;
    if (fm === 'perawatan_rs') {
      pernahPerawatanDokterSuster = true;
      if (unitMedisUji.dokter.userData.sendi.lenganKanan.bahu.rotation.x < -0.9) dokterStetoskopGerak = true;
      if (unitMedisUji.perawat.userData.sendi.lenganKanan.bahu.rotation.x < -0.5) susterInfusGerak = true;
    }
    if (fm === 'pasien_bangun') pernahPasienBangun = true;
  }
  if (stTargetUji.status === 'sembuh_pulang' && korbanUji.position.z >= -95.0 && korbanUji.position.z <= -91.0 && Math.abs(korbanUji.position.x - 150.0) < 2.2) {
    pernahKeluarPintuRS = true;
  }
  if (!unitMedisUji.misi && unitMedisUji.totalEvakuasi >= 1 && stTargetUji.status === 'sehat' && !stTargetUji.memar && !stTargetUji.terluka && stTargetUji.hp === 100) {
    selesaiPulih = true;
    break;
  }
}
const supirDiKursiLuar = Math.hypot(unitMedisUji.supir.position.x - unitMedisUji.posKursiStandbySupir.x, unitMedisUji.supir.position.z - unitMedisUji.posKursiStandbySupir.z) < 0.25;
const timDiDalamRuangRS = unitMedisUji.timMedis.every(tm => tm.position.x >= 155.4 && tm.position.x <= 165.0);
Object.assign(unitMedisUji, cadMedis);
if (!pernahAngkatKeTandu || !pernahMengotong || !posisiTanduAman || !pernahMuatAmbulan || !pernahTurunAmbulan || !pernahPindahBlankar || !pernahDorongBlankarRS || !pernahPindahRanjang || !pernahPerawatanDokterSuster || !dokterStetoskopGerak || !susterInfusGerak || !pernahPasienBangun || !pernahKeluarPintuRS || !supirDiKursiLuar || !timDiDalamRuangRS || !selesaiPulih) {
  throw new Error('siklus evakuasi realistis medis & blankar gagal: ' + JSON.stringify({ pernahAngkatKeTandu, pernahMengotong, posisiTanduAman, pernahMuatAmbulan, pernahTurunAmbulan, pernahPindahBlankar, pernahDorongBlankarRS, pernahPindahRanjang, pernahPerawatanDokterSuster, dokterStetoskopGerak, susterInfusGerak, pernahPasienBangun, pernahKeluarPintuRS, supirDiKursiLuar, timDiDalamRuangRS, selesaiPulih, status: stTargetUji.status, evak: unitMedisUji.totalEvakuasi }));
}

// Uji perlakuan khusus Kursi Standby Supir Ambulan anti tumpang tindih dengan objek THREE penuh
const supirStandbyUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Supir Ambulan'));
supirStandbyUji.scale.setScalar(0.72);
unitMedisUji.supir = supirStandbyUji;
const pemainStandbyUji = ctx.buatKarakter(THREE, ctx.T[0]);
pemainStandbyUji.scale.setScalar(0.72);
const ksPosUji = unitMedisUji.posKursiStandbySupir;
supirStandbyUji.position.set(ksPosUji.x, ksPosUji.y, ksPosUji.z);
pemainStandbyUji.position.set(ksPosUji.x, 0.1, ksPosUji.z + 1.1);
const ctrlKursiStandby = ctx.buatControllerKarakter({ ambilKarakter: () => pemainStandbyUji });
ctx.DK.aturPenghuniTempatDuduk('rs_kursi_standby', supirStandbyUji, 0);
if (ctx.DK.cariTempatDudukTerdekat(pemainStandbyUji.position, { karakter: pemainStandbyUji }) !== null) {
  throw new Error('prompt duduk Z seharusnya tidak muncul saat kursi standby diduduki supir');
}
ctrlKursiStandby.padaKeyDown({ code: 'KeyZ', key: 'z', repeat: false });
if (ctrlKursiStandby.state.sedangDuduk) {
  throw new Error('tombol Z tidak boleh mendudukkan pemain saat kursi standby sedang diduduki supir');
}
// Kosongkan kursi saat supir pergi -> pemain duduk -> supir kembali menunggu berdiri di sebelah kursi sampai kosong!
ctx.DK.aturPenghuniTempatDuduk('rs_kursi_standby', null, 0);
supirStandbyUji.position.set(139, 0.36, -82);
if (!ctx.DK.cariTempatDudukTerdekat(pemainStandbyUji.position, { karakter: pemainStandbyUji })) {
  throw new Error('kursi standby kosong harus bisa dideteksi untuk duduk');
}
ctrlKursiStandby.padaKeyDown({ code: 'KeyZ', key: 'z', repeat: false });
if (!ctrlKursiStandby.state.sedangDuduk) {
  throw new Error('pemain harus bisa duduk saat kursi standby kosong');
}
ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, pemain: pemainStandbyUji, waktu: waktuUjiSerang + 1 });
const jarakSupirKeKursiSaatTerisi = Math.hypot(supirStandbyUji.position.x - ksPosUji.x, supirStandbyUji.position.z - ksPosUji.z);
if (jarakSupirKeKursiSaatTerisi < 0.8) {
  throw new Error('supir ambulan menembus pemain yang sedang duduk di kursi standby: d=' + jarakSupirKeKursiSaatTerisi.toFixed(2));
}
ctrlKursiStandby.aturDuduk(false, { karakter: pemainStandbyUji, instan: true });
ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, pemain: pemainStandbyUji, waktu: waktuUjiSerang + 2 });
const jarakSupirSetelahKosong = Math.hypot(supirStandbyUji.position.x - ksPosUji.x, supirStandbyUji.position.z - ksPosUji.z);
if (jarakSupirSetelahKosong >= 0.2) {
  throw new Error('supir ambulan gagal duduk kembali setelah kursi standby dikosongkan: d=' + jarakSupirSetelahKosong.toFixed(2));
}
unitMedisUji.supir = cadMedis.supir;
ctx.DK.aturPenghuniTempatDuduk('rs_kursi_standby', cadMedis.supir, 0);

// Uji sistem/ai.js: routing pintu depan bangunan, hindar rintangan A*, keseharian Supermarket/Perumahan/Pasar, & bisa diserang saat berjalan
if (!skripHtml.includes('sistem/ai.js') || skripHtml.indexOf('sistem/ai.js') > skripHtml.indexOf('bangunan/bangunan.js')) {
  throw new Error('sistem/ai.js belum dimuat dengan urutan benar di index.html');
}
if (ctx.AI.DAFTAR_NPC_AI.length < 5) {
  throw new Error('warga NPC AI kota belum cukup (harus aktif & beragam jadwal): ' + ctx.AI.DAFTAR_NPC_AI.length);
}
const cekJadwalSemua = ctx.AI.DAFTAR_NPC_AI.every(n => n.jadwal.includes('supermarket') && n.jadwal.includes('perumahan') && n.jadwal.includes('pasar'));
if (!cekJadwalSemua) {
  throw new Error('jadwal keseharian NPC AI harus mencakup Supermarket, Perumahan, dan Pasar');
}
const ruteBarberKeSupermarket = ctx.AI.buatRuteAI({ x: 84, z: -34 }, 'supermarket', 0);
const lewatPintuBarber = ruteBarberKeSupermarket.some(w => Math.hypot(w.x - 84, w.z - (-29.0)) < 1.0);
const lewatJalanRaya = ruteBarberKeSupermarket.some(w => w.x >= 84 && w.x <= 130 && Math.abs(w.z - (-14.1)) < 1.2);
const lewatPintuSuper = ruteBarberKeSupermarket.some(w => Math.hypot(w.x - 130, w.z - (-26.0)) < 1.0);
if (!lewatPintuBarber || !lewatJalanRaya || !lewatPintuSuper) {
  throw new Error('rute AI keluar Barbershop -> Supermarket tidak melewati pintu depan & jalan: ' + JSON.stringify({ lewatPintuBarber, lewatJalanRaya, lewatPintuSuper }));
}

// Uji navigasi anti-stuck melewati rintangan kotak di jalur langsung
const rintanganUjiAI = ctx.KL.tambahKolisi3D(130, 0.1, -15, 3.6, 1.8, 1.4, { kategori: 'objek' });
const npcDetourUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Ibu'));
npcDetourUji.scale.setScalar(0.72);
npcDetourUji.position.set(130, 0.1, -18.5);
for (let sAi = 0; sAi < 120; sAi++) {
  const hDet = ctx.AI.navigasiLangkahAI(npcDetourUji, { x: 130, z: -11.5 }, 0.1, {
    kecepatan: 3.8, pijakanDasar: () => 0.1, kolisi3D: true
  });
  if (hDet.sampai) break;
}
if (rintanganUjiAI) rintanganUjiAI.aktif = false;
if (npcDetourUji.position.z < -13.0) {
  throw new Error('AI gagal menghindar/melewati rintangan di jalurnya: z=' + npcDetourUji.position.z.toFixed(2));
}

// Uji NPC AI berjalan masuk pintu otomatis Supermarket lalu diserang saat berjalan, bangkit/memar, & melanjutkan AI!
const npcJalanSerang = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pemudi'));
npcJalanSerang.scale.setScalar(0.72);
npcJalanSerang.position.set(130, 0.1, -22.0);
const aiEntriUji = ctx.AI.daftarkanNPCAI(npcJalanSerang, {
  id: 'uji_ai_supermarket',
  nama: 'Pemudi',
  jadwal: ['supermarket', 'perumahan', 'pasar'],
  timerAwal: 0
});
let pernahJalanMasukSuper = false;
let pernahMenujuDalamSuper = false;
for (let k = 0; k < 55; k++) {
  waktuUjiSerang += 0.1;
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], kolisi3D: true, waktu: waktuUjiSerang });
  if (aiEntriUji.sedangBerjalan) pernahJalanMasukSuper = true;
  if (npcJalanSerang.position.z <= -28.0) { pernahMenujuDalamSuper = true; break; }
}
if (!pernahJalanMasukSuper || !pernahMenujuDalamSuper) {
  throw new Error('NPC AI gagal berjalan melewati pintu otomatis masuk Supermarket: ' + JSON.stringify({ pernahJalanMasukSuper, pernahMenujuDalamSuper, z: npcJalanSerang.position.z }));
}
// Serang NPC AI yang sedang berjalan!
const penyerangAI = ctx.buatKarakter(THREE, ctx.T[0]);
penyerangAI.scale.setScalar(0.72);
penyerangAI.position.set(npcJalanSerang.position.x, 0.1, npcJalanSerang.position.z + 1.2);
const hPukulAI = ctx.PTG.picuSeranganX(penyerangAI, { aktor: [npcJalanSerang], waktu: waktuUjiSerang });
if (!hPukulAI || !hPukulAI.target || hPukulAI.target.karakter !== npcJalanSerang) {
  throw new Error('NPC AI yang sedang berjalan gagal menjadi target serangan X');
}
for (let kp = 0; kp < 12; kp++) {
  waktuUjiSerang += 0.08;
  ctx.PTG.perbaruiPertarungan(0.08, { pemain: penyerangAI, aktor: [npcJalanSerang], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.08, { pijakanDasar: () => 0.1, aktor: [], kolisi3D: true, waktu: waktuUjiSerang });
}
if (!hPukulAI.target.memar || hPukulAI.target.hp >= 100) {
  throw new Error('NPC AI tidak bereaksi memar/terpukul saat diserang di tengah jalan');
}
const idxBuangAI = ctx.AI.DAFTAR_NPC_AI.indexOf(aiEntriUji);
if (idxBuangAI >= 0) ctx.AI.DAFTAR_NPC_AI.splice(idxBuangAI, 1);

// Uji Penjahat gendut (gangguan NPC -> pingsan 30s / tewas 60s), kejar Polisi + Mobil Polisi ke Hutan, borgol, & Penjara!
const dtPenjahatUji = ctx.T.find(tk => tk.nama === 'Penjahat');
if (!dtPenjahatUji || dtPenjahatUji.gayaBadan !== 'gendut') {
  throw new Error('karakter Penjahat berbadan gendut belum terdaftar lengkap di tokoh.js');
}
if (!html.includes('mobilPolisi:') || !html.includes('borgol:') || !html.includes('selPenjara:')) {
  throw new Error('properti mobilPolisi, borgol, atau selPenjara belum terdaftar di UI index.html');
}
const unitPolUji = ctx.AI.DAFTAR_UNIT_POLISI_AI[0];
if (!unitPolUji || !unitPolUji.polisi || !unitPolUji.penjahat || !unitPolUji.mobilPolisi || !unitPolUji.selPenjara) {
  throw new Error('unit polisi AI (polisi, penjahat, mobilPolisi, selPenjara) belum terdaftar dari Kantor polisi');
}
// Verifikasi spawn awal Penjahat berada di dalam Sel Tahanan Kantor Polisi ('bebas_keluar', lokal x: 6.6, z: -2.0)
if (unitPolUji.faseJah !== 'bebas_keluar' || !unitPolUji.ruteJah.length || Math.hypot(unitPolUji.ruteJah[0].x - 153.8, unitPolUji.ruteJah[0].z - (-185.0)) > 0.2 || !fs.readFileSync('bangunan/kantor_polisi.js', 'utf8').includes('penjahat.position.set(6.6, 0.18, -2.0)')) {
  throw new Error('spawn awal Penjahat seharusnya di dalam Sel Penjara Kantor Polisi: ' + JSON.stringify({ faseJah: unitPolUji.faseJah, ruteJahAwal: unitPolUji.ruteJah[0] }));
}
const cadPolUji = {
  polisi: unitPolUji.polisi, penjahat: unitPolUji.penjahat, mobilPolisi: unitPolUji.mobilPolisi, selPenjara: unitPolUji.selPenjara
};
unitPolUji.mobilPolisi = ctx.buatProperti('mobilPolisi', THREE, null, { x: 151.5, y: 0.1, z: -166.5, putarY: 0 });
unitPolUji.selPenjara = ctx.buatProperti('selPenjara', THREE, null, { x: 151.8, y: 0.1, z: -185.0 });
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.polisi.scale.setScalar(0.72);
unitPolUji.polisi.position.set(139.2, 0.1, -183.4);
unitPolUji.penjahat = ctx.buatKarakter(THREE, dtPenjahatUji);
unitPolUji.penjahat.scale.setScalar(0.72);
unitPolUji.penjahat.position.set(130.0, 0.1, -24.0);
const borgolUji = ctx.buatProperti('borgol', THREE, unitPolUji.penjahat.userData.sendi.lenganKanan.siku, { x: 0.14, y: -0.34, z: 0.05 });
borgolUji.visible = false;
unitPolUji.penjahat.userData.alatBorgol = borgolUji;

const korbanJahUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Ibu'));
korbanJahUji.scale.setScalar(0.72);
korbanJahUji.position.set(130.0, 0.1, -22.5);
const npcKorbanAI = ctx.AI.daftarkanNPCAI(korbanJahUji, { id: 'korban_penjahat_uji', nama: 'Ibu', jadwal: ['supermarket', 'perumahan', 'pasar'], timerAwal: 99 });
unitPolUji.targetKorban = korbanJahUji;
unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.jedaPatroliJah = 0;
unitPolUji.jumlahKejahatan = 0; // Kejahatan pertama -> pingsan (hukuman 30 detik)

let jahKaburHutan = false, polLariMobil = false, polNaikMobilTKP = false, polKejarHutan = false;
let jahTertangkapBorgol = false, jahJalanDepanPolisiBelakang = false, polMasukkanMobilRealistis = false, polAntarSel = false, jahDipenjara30 = false, jahBebasKeluar = false;
let parkirPinggirJalanOK = false, jarakAmbulanPolisiOK = false;
for (let simP = 0; simP < 2400; simP++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { pemain: penyerangUji, aktor: [korbanJahUji], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], kolisi3D: true, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (unitPolUji.faseJah === 'kabur_hutan' || unitPolUji.faseJah === 'sembunyi_hutan') jahKaburHutan = true;
  if (unitPolUji.fasePol === 'lari_ke_mobil') polLariMobil = true;
  if (unitPolUji.fasePol === 'naik_ke_tkp') {
    polNaikMobilTKP = true;
    if (unitPolUji.titikParkirTKP && typeof ctx.JL.titikTerdekatDiJalan === 'function') {
      const tjPark = ctx.JL.titikTerdekatDiJalan(unitPolUji.titikParkirTKP.x, unitPolUji.titikParkirTKP.z);
      if (tjPark && tjPark.jarak >= 2.0) parkirPinggirJalanOK = true;
      if (typeof ctx.MD._titikParkirAmbulan === 'function') {
        const ptAmb = ctx.MD._titikParkirAmbulan({ x: 130.0, z: -22.5 });
        if (ptAmb && Math.hypot(unitPolUji.titikParkirTKP.x - ptAmb.x, unitPolUji.titikParkirTKP.z - ptAmb.z) >= 8.0) {
          jarakAmbulanPolisiOK = true;
        }
      }
    }
  }
  if (unitPolUji.fasePol === 'kejar_hutan') polKejarHutan = true;
  if (unitPolUji.fasePol === 'tangkap_borgol' && unitPolUji.penjahat.userData.alatBorgol.visible) jahTertangkapBorgol = true;
  if (unitPolUji.fasePol === 'giring_ke_mobil' && unitPolUji.mobilPolisi) {
    const jJahMob = Math.hypot(unitPolUji.penjahat.position.x - unitPolUji.mobilPolisi.position.x, unitPolUji.penjahat.position.z - unitPolUji.mobilPolisi.position.z);
    const jPolMob = Math.hypot(unitPolUji.polisi.position.x - unitPolUji.mobilPolisi.position.x, unitPolUji.polisi.position.z - unitPolUji.mobilPolisi.position.z);
    const jPolJah = Math.hypot(unitPolUji.polisi.position.x - unitPolUji.penjahat.position.x, unitPolUji.polisi.position.z - unitPolUji.penjahat.position.z);
    if (jJahMob <= jPolMob + 0.1 && jPolJah <= 1.35) jahJalanDepanPolisiBelakang = true;
  }
  if (unitPolUji.fasePol === 'masukkan_ke_mobil' && unitPolUji.mobilPolisi && unitPolUji.mobilPolisi.userData && unitPolUji.mobilPolisi.userData.mobilPolisi.pintuBelakangKiri.engsel.rotation.y > 0.25) {
    polMasukkanMobilRealistis = true;
  }
  if (unitPolUji.fasePol === 'antar_ke_sel') {
    polAntarSel = true;
    if (unitPolUji.penjahat.position.z > -164) {
      throw new Error('Penjahat dibawa menjauh dari Kantor Polisi saat antar_ke_sel: z=' + unitPolUji.penjahat.position.z);
    }
  }
  if (unitPolUji.faseJah === 'penjara' && unitPolUji.hukumanDetik === 30) jahDipenjara30 = true;
  if (jahDipenjara30 && unitPolUji.faseJah === 'bebas_keluar') { jahBebasKeluar = true; break; }
}
if (!jahKaburHutan || !polLariMobil || !polNaikMobilTKP || !parkirPinggirJalanOK || !jarakAmbulanPolisiOK || !polKejarHutan || !jahTertangkapBorgol || !jahJalanDepanPolisiBelakang || !polMasukkanMobilRealistis || !polAntarSel || !jahDipenjara30 || !jahBebasKeluar) {
  throw new Error('siklus AI Penjahat/Polisi kasus Pingsan (30s) gagal: ' + JSON.stringify({ jahKaburHutan, polLariMobil, polNaikMobilTKP, parkirPinggirJalanOK, jarakAmbulanPolisiOK, polKejarHutan, jahTertangkapBorgol, jahJalanDepanPolisiBelakang, polMasukkanMobilRealistis, polAntarSel, jahDipenjara30, jahBebasKeluar, fasePol: unitPolUji.fasePol, faseJah: unitPolUji.faseJah, posJah: unitPolUji.penjahat.position, titikParkirTKP: unitPolUji.titikParkirTKP }));
}
// Verifikasi kasus korban Tewas -> hukuman penjara 60 detik
unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.jedaPatroliJah = 0;
unitPolUji.jumlahKejahatan = 1; // Ganjil -> target tewas -> hukuman 60 detik
const stKorbanJah = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === korbanJahUji);
if (stKorbanJah) { stKorbanJah.status = 'sehat'; stKorbanJah.hp = 100; }
korbanJahUji.position.set(120.0, 0.1, 140.0);
unitPolUji.penjahat.position.set(120.0, 0.1, 138.8);
unitPolUji.targetKorban = korbanJahUji;
let jahTewas60 = false;
for (let simT = 0; simT < 1800; simT++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { pemain: penyerangUji, aktor: [korbanJahUji], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], kolisi3D: true, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (unitPolUji.tingkatKejahatan === 'tewas' && unitPolUji.hukumanDetik === 60 && unitPolUji.faseJah === 'penjara' && unitPolUji.sisaPenjara > 50) {
    jahTewas60 = true;
    break;
  }
}
if (!jahTewas60) {
  throw new Error('kasus korban Tewas gagal menjatuhkan hukuman penjara 60 detik: ' + JSON.stringify({ tingkat: unitPolUji.tingkatKejahatan, hukuman: unitPolUji.hukumanDetik, faseJah: unitPolUji.faseJah, fasePol: unitPolUji.fasePol, posPol: unitPolUji.polisi.position, posJah: unitPolUji.penjahat.position }));
}

// Verifikasi ukuran kabin tinggi Mobil Polisi agar kepala tidak tembus atap
const kdMobPol = unitPolUji.mobilPolisi.userData && unitPolUji.mobilPolisi.userData.kendaraan;
if (!kdMobPol || kdMobPol.tinggi < 2.45 || kdMobPol.kursiSupir.y > 0.16 || kdMobPol.kursiTahanan.y > 0.16) {
  throw new Error('Mobil Polisi kurang tinggi/lega sehingga kepala berisiko menembus atap: ' + JSON.stringify(kdMobPol));
}

// Verifikasi aksi Penjahat setelah bebas penjara: mencuri motor lalu mencuri mobil & dikejar polisi secara collision-aware
const motorCurianUji = ctx.buatProperti('motorParkir', THREE, null, { x: 105.0, y: 0.1, z: -20.0 });
const mobilCurianUji = ctx.buatProperti('mobilParkir', THREE, null, { x: 105.0, y: 0.1, z: -24.0 });
unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.jedaPatroliJah = 0;
unitPolUji.targetKorban = null;
unitPolUji.totalPenangkapan = 2;
unitPolUji.jumlahKejahatan = 1; // siklus % 3 === 1 -> curi_motor
unitPolUji.penjahat.position.set(108.0, 0.1, -20.0);
let pernahBobolMotor = false, pernahKaburMotor = false, poseMotorTegak = false, polKejarCuranmor = false, jahDipenjaraMotor = false;
for (let simM = 0; simM < 1800; simM++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], daftarKendaraan: [motorCurianUji, mobilCurianUji, unitPolUji.mobilPolisi], kolisi3D: true, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (unitPolUji.faseJah === 'membobol_kendaraan' && unitPolUji.jenisCurian === 'curi_motor') pernahBobolMotor = true;
  if (unitPolUji.faseJah === 'kabur_curian' && unitPolUji.tingkatKejahatan === 'curi_motor') {
    pernahKaburMotor = true;
    if (Math.abs(unitPolUji.penjahat.userData.sendi.badan.rotation.z) < 0.02) poseMotorTegak = true;
  }
  if (pernahKaburMotor && unitPolUji.fasePol !== 'siaga') polKejarCuranmor = true;
  if (unitPolUji.faseJah === 'penjara' && unitPolUji.tingkatKejahatan === 'curi_motor') {
    jahDipenjaraMotor = true;
    break;
  }
}
if (!pernahBobolMotor || !pernahKaburMotor || !poseMotorTegak || !polKejarCuranmor || !jahDipenjaraMotor) {
  throw new Error('aksi Penjahat mencuri motor & penangkapan Polisi gagal: ' + JSON.stringify({ pernahBobolMotor, pernahKaburMotor, poseMotorTegak, polKejarCuranmor, jahDipenjaraMotor, faseJah: unitPolUji.faseJah, fasePol: unitPolUji.fasePol }));
}

// Verifikasi Hansip Pos Ronda mengembalikan motor curian dari hutan ke tempat parkir semula saat penjahat dipenjara!
const unitHansipUji = ctx.AI.DAFTAR_HANSIP_AI[0];
if (!unitHansipUji || !unitHansipUji.hansip) {
  throw new Error('unit Hansip Pos Ronda belum terdaftar di AI');
}
const cadHansipObj = unitHansipUji.hansip;
unitHansipUji.hansip = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
unitHansipUji.hansip.scale.setScalar(0.72);
unitHansipUji.hansip.position.set(unitHansipUji.posStandby.x, 0.1, unitHansipUji.posStandby.z);
unitHansipUji.fase = 'siaga';
unitHansipUji.totalDikembalikan = 0;

let hansipJemputMotor = false, hansipKendaraiPulang = false, motorKembaliAsal = false;
for (let simH = 0; simH < 1800; simH++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], daftarKendaraan: [motorCurianUji, mobilCurianUji, unitPolUji.mobilPolisi], kolisi3D: true, waktu: waktuUjiSerang });
  if (unitHansipUji.fase === 'menuju_kendaraan') hansipJemputMotor = true;
  if (unitHansipUji.fase === 'kembali_parkir') hansipKendaraiPulang = true;
  if (!motorCurianUji.userData.sedangHilangCurian && unitHansipUji.totalDikembalikan >= 1 && Math.hypot(motorCurianUji.position.x - 105.0, motorCurianUji.position.z - (-20.0)) < 0.25) {
    motorKembaliAsal = true;
    break;
  }
}
unitHansipUji.hansip = cadHansipObj;
unitHansipUji.fase = 'siaga';
if (!hansipJemputMotor || !hansipKendaraiPulang || !motorKembaliAsal) {
  throw new Error('Hansip gagal mengembalikan motor curian ke tempat semula: ' + JSON.stringify({ hansipJemputMotor, hansipKendaraiPulang, motorKembaliAsal, faseH: unitHansipUji.fase, posMotor: motorCurianUji.position, hilang: motorCurianUji.userData.sedangHilangCurian }));
}

unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.jedaPatroliJah = 0;
unitPolUji.targetKorban = null;
unitPolUji.totalPenangkapan = 3;
unitPolUji.jumlahKejahatan = 2; // siklus % 3 === 2 -> curi_mobil
unitPolUji.penjahat.position.set(108.0, 0.1, -24.0);
let pernahCuranMobil = false, skalaSedanRapi = false;
for (let simC = 0; simC < 600; simC++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], daftarKendaraan: [motorCurianUji, mobilCurianUji, unitPolUji.mobilPolisi], kolisi3D: true, waktu: waktuUjiSerang });
  if (unitPolUji.faseJah === 'kabur_curian' && unitPolUji.tingkatKejahatan === 'curi_mobil') {
    pernahCuranMobil = true;
    if (unitPolUji.penjahat.scale.y <= 0.50) skalaSedanRapi = true;
    break;
  }
}
if (!pernahCuranMobil || !skalaSedanRapi) {
  throw new Error('aksi Penjahat mencuri mobil / penyesuaian skala dalam kabin gagal: ' + JSON.stringify({ pernahCuranMobil, skalaSedanRapi, sk: unitPolUji.penjahat.scale.y }));
}
if (mobilCurianUji.userData) mobilCurianUji.userData.sedangHilangCurian = false;

// Verifikasi Penjahat yang dipukul hingga pingsan diam terkapar, masuk prosedur Rumah Sakit (medis.js), lalu lanjut beraksi lagi setelah sembuh
if (stKorbanJah) { stKorbanJah.status = 'sehat'; stKorbanJah.hp = 100; }
unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.jedaPatroliJah = 0;
unitPolUji.targetKorban = null;
unitPolUji.kendaraanCurian = null;
unitPolUji.pernahMasukRS = false;
unitPolUji.penjahat.scale.setScalar(0.72);
unitPolUji.penjahat.position.set(130.0, 0.1, -22.5);
const stJahUjiRS = ctx.PTG.daftarkanTargetPertarungan(unitPolUji.penjahat, { id: 'uji_jah_rs', nama: 'Penjahat' });
stJahUjiRS.asalDunia = { x: 130.0, y: 0.1, z: -22.5, rotY: 0 };
stJahUjiRS.asalLokal = { x: 130.0, y: 0.1, z: -22.5, rotY: 0 };
stJahUjiRS.status = 'pingsan';
stJahUjiRS.hp = 15;
stJahUjiRS.memar = true;
stJahUjiRS.sudahPanggilMedis = false;
stJahUjiRS.timerMedisTunggu = 2.0;

// Pastikan saat status 'pingsan' dan sebelum diangkut medis, AI penjahat tidak menggerakkan penjahat sama sekali
const posJahPingsanAwal = { x: unitPolUji.penjahat.position.x, z: unitPolUji.penjahat.position.z };
for (let sDiam = 0; sDiam < 5; sDiam++) {
  waktuUjiSerang += 0.05;
  ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.1, aktor: [], daftarKendaraan: [motorCurianUji, mobilCurianUji, unitPolUji.mobilPolisi], kolisi3D: true, waktu: waktuUjiSerang });
}
if (Math.hypot(unitPolUji.penjahat.position.x - posJahPingsanAwal.x, unitPolUji.penjahat.position.z - posJahPingsanAwal.z) > 0.01) {
  throw new Error('AI penjahat masih memaksa penjahat berjalan saat status pingsan');
}

const unitMedisJah = ctx.MD.DAFTAR_UNIT_MEDIS[0];
let jahMasukMedisRS = false, jahSembuhPulang = false, jahLanjutAksiSetelahRS = false;
if (unitMedisJah) {
  unitMedisJah.ambulan = ctx.buatProperti('mobilAmbulan', THREE, null, { x: 139, y: 0.1, z: -82, putarY: Math.PI / 2 });
  unitMedisJah.tandu = ctx.buatProperti('tanduMedis', THREE, null, { x: 154.2, y: 0.1, z: -103.6 });
  unitMedisJah.blankar = ctx.buatProperti('blankar', THREE, null, { x: 146.8, y: 0.1, z: -105.2 });
  unitMedisJah.supir = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Supir Ambulan'));
  unitMedisJah.supir.scale.setScalar(0.72);
  ctx.DK.aturPenghuniTempatDuduk('rs_kursi_standby', unitMedisJah.supir, 0);
  unitMedisJah.dokter = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Dokter'));
  unitMedisJah.dokter.scale.setScalar(0.72);
  unitMedisJah.perawat = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Perawat'));
  unitMedisJah.perawat.scale.setScalar(0.72);
  unitMedisJah.resepsionis = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Resepsionis'));
  unitMedisJah.resepsionis.scale.setScalar(0.72);
  unitMedisJah.timMedis = [0, 1, 2].map(() => {
    const tm = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tim Medis'));
    tm.scale.setScalar(0.72);
    return tm;
  });
  unitMedisJah.misi = null;
  unitMedisJah.antrean.length = 0;
  for (let simRS = 0; simRS < 2000; simRS++) {
    waktuUjiSerang += 0.1;
    ctx.PTG.perbaruiPertarungan(0.1, { pemain: penyerangUji, aktor: [unitPolUji.penjahat], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
    ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, aktor: [], waktu: waktuUjiSerang });
    ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], daftarKendaraan: [motorCurianUji, mobilCurianUji, unitPolUji.mobilPolisi], kolisi3D: true, waktu: waktuUjiSerang });
    ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
    if (stJahUjiRS.status === 'ditangani_medis') jahMasukMedisRS = true;
    if (stJahUjiRS.status === 'sembuh_pulang') jahSembuhPulang = true;
    if (jahMasukMedisRS && jahSembuhPulang && stJahUjiRS.status === 'sehat' && (unitPolUji.faseJah === 'menuju_curian' || unitPolUji.faseJah === 'membobol_kendaraan' || unitPolUji.faseJah === 'kabur_curian' || unitPolUji.faseJah === 'serang')) {
      jahLanjutAksiSetelahRS = true;
      break;
    }
  }
  Object.assign(unitMedisJah, cadMedis);
  if (!jahMasukMedisRS || !jahSembuhPulang || !jahLanjutAksiSetelahRS) {
    throw new Error('siklus Penjahat pingsan -> Rumah Sakit -> sembuh -> lanjut aksi gagal: ' + JSON.stringify({ jahMasukMedisRS, jahSembuhPulang, jahLanjutAksiSetelahRS, statusRS: stJahUjiRS.status, faseJah: unitPolUji.faseJah, posJah: unitPolUji.penjahat.position }));
  }
}
const idxJahRS = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stJahUjiRS);
if (idxJahRS >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxJahRS, 1);

// Verifikasi NPC anti-stuck saat papasan di pintu/jalan, tetap bisa dipukul saat sembuh_pulang, aktif siang hari & istirahat di malam hari
const npcUjiA = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pemudi'));
npcUjiA.scale.setScalar(0.72);
npcUjiA.position.set(84.0, 0.1, -28.0);
const npcUjiB = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Mahasiswi'));
npcUjiB.scale.setScalar(0.72);
npcUjiB.position.set(84.0, 0.1, -30.5);
const stSembuhPukul = ctx.PTG.daftarkanTargetPertarungan(npcUjiB, { id: 'uji_sembuh_pukul', nama: 'Mahasiswi' });
stSembuhPukul.status = 'sembuh_pulang';
const penyerangUjiSembuh = ctx.buatKarakter(THREE, ctx.T[0]);
penyerangUjiSembuh.scale.setScalar(0.72);
penyerangUjiSembuh.position.set(84.0, 0.1, -29.2);
const hslPukulSembuh = ctx.PTG.picuSeranganX(penyerangUjiSembuh, { aktor: [npcUjiB], waktu: waktuUjiSerang + 1 });
if (!hslPukulSembuh || !hslPukulSembuh.target || hslPukulSembuh.target.karakter !== npcUjiB) {
  throw new Error('NPC yang baru sembuh (sembuh_pulang) gagal dipukul/ditarget serangan X');
}
for (let sp = 0; sp < 8; sp++) {
  waktuUjiSerang += 0.08;
  ctx.PTG.perbaruiPertarungan(0.08, { pemain: penyerangUjiSembuh, aktor: [npcUjiB], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
}
if (!hslPukulSembuh.target.memar) {
  throw new Error('NPC yang baru sembuh (sembuh_pulang) tidak merespons pukulan X');
}
const idxSembuhPukul = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stSembuhPukul);
if (idxSembuhPukul >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxSembuhPukul, 1);

// Uji papasan antre (tidak stuck selamanya) & rutin Siang Aktif vs Malam Istirahat di Perumahan
npcUjiB.position.set(84.0, 0.1, -29.8);
const navUjiA = { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0, waktuStuckTotal: 0, lewatiAktorTimer: 0 };
for (let sn = 0; sn < 45; sn++) {
  waktuUjiSerang += 0.1;
  ctx.PT.perbaruiBangunan(0.1, npcUjiA.position, waktuUjiSerang);
  ctx.AI.navigasiLangkahAI(npcUjiA, { x: 84.0, z: -34.0 }, 0.1, {
    kecepatan: 3.6, pijakanDasar: () => 0.1, aktor: [npcUjiB], kolisi3D: true, stateNav: navUjiA
  });
}
if (npcUjiA.position.z > -31.5) {
  throw new Error('NPC masih stuck tertahan NPC lain di pintu Barbershop: z=' + npcUjiA.position.z.toFixed(2));
}

const entriSiangMalam = ctx.AI.daftarkanNPCAI(npcUjiA, {
  id: 'uji_siang_malam', nama: 'Pemudi', jadwal: ['supermarket', 'pasar'], timerAwal: 0
});
npcUjiA.position.set(-40.0, 0.1, -74.5);
ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 2 });
ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 2.1 });
if (!entriSiangMalam.sedangBerjalan || entriSiangMalam.sedangIstirahatMalam) {
  throw new Error('NPC seharusnya aktif bergerak pada waktu siang hari');
}
let sampaiIstirahatMalam = false;
for (let sm = 0; sm < 300; sm++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'malam', waktu: waktuUjiSerang });
  if (entriSiangMalam.sedangIstirahatMalam) {
    sampaiIstirahatMalam = true;
    break;
  }
}
if (!sampaiIstirahatMalam) {
  throw new Error('NPC gagal pulang ke Perumahan dan beristirahat pada waktu malam hari');
}
ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 0.1 });
ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 0.2 });
if (entriSiangMalam.sedangIstirahatMalam) {
  throw new Error('NPC gagal bangun dan aktif kembali saat waktu kembali ke siang hari');
}
const idxSiangMalam = ctx.AI.DAFTAR_NPC_AI.indexOf(entriSiangMalam);
if (idxSiangMalam >= 0) ctx.AI.DAFTAR_NPC_AI.splice(idxSiangMalam, 1);

// Verifikasi tidak ada kendaraan parkir peta awal yang berada di tengah badan jalan (< 2.2m dari sumbu jalan)
for (const kAwal of (ctx.B.DAFTAR_KENDARAAN || [])) {
  if (!kAwal || !kAwal.position) continue;
  const tjK = ctx.JL.titikTerdekatDiJalan(kAwal.position.x, kAwal.position.z);
  if (tjK && tjK.jarak < 2.2) {
    throw new Error('ditemukan kendaraan terparkir di tengah badan jalan: ' + JSON.stringify({ pos: kAwal.position, jarakJalan: tjK.jarak }));
  }
}

const idxKorbanJah = ctx.AI.DAFTAR_NPC_AI.indexOf(npcKorbanAI);
if (idxKorbanJah >= 0) ctx.AI.DAFTAR_NPC_AI.splice(idxKorbanJah, 1);
Object.assign(unitPolUji, cadPolUji);
unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.sisaPenjara = 0;
unitPolUji.targetKorban = null;
// Pulihkan target Tukang Parkir yang sempat pingsan/tewas saat uji AI malam (tanpa perbaruiMedis) agar uji berikutnya bersih
for (const tpR of (ctx.SIM.DAFTAR_TUKANG_PARKIR || [])) {
  const stR = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === tpR.aktor);
  if (stR && stR.status !== 'sehat') {
    stR.status = 'sehat'; stR.hp = stR.hpMaks; stR.memar = false; stR.terluka = false; stR.timerFlinch = 0; stR.sudahPanggilMedis = false;
  }
}

// Verifikasi role.js, skenario.js, animasi/ngopi.js (meniup & minum kopi), dan skenario Hansip Pos Ronda
for (const tkUji of ctx.T) {
  const rk = ctx.RL.ambilRoleKarakter(tkUji.nama);
  if (!rk || !Array.isArray(rk.tugasUtama) || rk.tugasUtama.length < 1) {
    throw new Error('role.js belum mendefinisikan tugas untuk karakter: ' + tkUji.nama);
  }
}
if (ctx.SK.tentukanTindakanHansip({ unitPolisi: { fasePol: 'lari_ke_mobil', faseJah: 'kabur_hutan' }, adaKendaraanCurian: false }) !== 'bantu_kejar_penjahat') {
  throw new Error('skenario.js gagal memilih bantu_kejar_penjahat saat Polisi bersiap mengejar');
}
if (ctx.SK.tentukanTindakanHansip({ unitPolisi: { fasePol: 'kejar_hutan', faseJah: 'kabur_hutan', mobilSudahDibawaHansip: false }, adaKendaraanCurian: false }) !== 'antar_mobil_polisi_hutan') {
  throw new Error('skenario.js gagal memilih antar_mobil_polisi_hutan saat Polisi mengejar masuk Hutan');
}
if (ctx.SK.tentukanTindakanHansip({ unitPolisi: { fasePol: 'kejar_hutan', faseJah: 'kabur_hutan', mobilSudahDibawaHansip: true }, adaKendaraanCurian: false }) !== 'bantu_kejar_penjahat') {
  throw new Error('skenario.js gagal memilih bantu_kejar_penjahat setelah mobil polisi sudah diantarkan ke Hutan');
}
if (ctx.SK.tentukanTindakanHansip({ unitPolisi: { fasePol: 'tangkap_borgol', faseJah: 'tertangkap' }, adaKendaraanCurian: true }) !== 'kembalikan_curian') {
  throw new Error('skenario.js gagal memilih kembalikan_curian saat Penjahat diborgol & ada kendaraan curian');
}
if (ctx.SK.tentukanTindakanHansip({ unitPolisi: { fasePol: 'tangkap_borgol', faseJah: 'tertangkap' }, adaKendaraanCurian: false }) !== 'kembali_pos_ronda') {
  throw new Error('skenario.js gagal memilih kembali_pos_ronda saat Penjahat diborgol tanpa kendaraan curian');
}
const cangkirUji = ctx.buatProperti('cangkirKopi', THREE);
if (!cangkirUji || !cangkirUji.userData || !cangkirUji.userData.cangkirKopi || typeof cangkirUji.userData.cangkirKopi.aturUap !== 'function') {
  throw new Error('properti cangkirKopi tidak lengkap');
}
ctx.animasikan({ userData: { sendi: sd } }, 'meniup_kopi', 0.25);
if (sd.pinggul.position.y < 0.55 || sd.lenganKanan.bahu.rotation.x > -1.1 || sd.lenganKanan.bahu.rotation.z < 0.35) {
  throw new Error('animasi meniup_kopi tidak mengarah ke depan mulut');
}
ctx.animasikan({ userData: { sendi: sd } }, 'minum_kopi', 0.25);
if (sd.lenganKanan.bahu.rotation.x > -1.55 || sd.lenganKanan.bahu.rotation.z < 0.45) {
  throw new Error('animasi minum_kopi tidak mengangkat & mengarahkan cangkir ke mulut');
}

const unitHansipSkenario = ctx.AI.DAFTAR_HANSIP_AI[0];
if (!unitHansipSkenario || !unitHansipSkenario.hansip) {
  throw new Error('Hansip Pos Ronda belum terdaftar di AI');
}
const cadHansipSkenarioObj = unitHansipSkenario.hansip;
const hansipNyataUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hansipNyataUji.scale.setScalar(0.72);
hansipNyataUji.position.set(unitHansipSkenario.posStandby.x, unitHansipSkenario.posStandby.y, unitHansipSkenario.posStandby.z);
const cangkirHspUji = ctx.buatProperti('cangkirKopi', THREE);
cangkirHspUji.visible = true;
hansipNyataUji.userData.sendi.lenganKanan.siku.add(cangkirHspUji);
hansipNyataUji.userData.cangkirKopi = cangkirHspUji;
unitHansipSkenario.hansip = hansipNyataUji;
unitHansipSkenario.fase = 'siaga';
ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 1 });
const infoHspAwal = ctx.AI.ambilInfoHansipAktif();
if (!infoHspAwal || infoHspAwal.fase !== 'siaga' || !infoHspAwal.sedangNgopi || hansipNyataUji.position.y < 0.5) {
  unitHansipSkenario.hansip = cadHansipSkenarioObj;
  throw new Error('Hansip seharusnya duduk santai di dalam Pos Ronda sambil ngopi saat siaga: ' + JSON.stringify({ infoHspAwal, pos: hansipNyataUji.position }));
}

// Simulasi Polisi naik mobil ke TKP -> Hansip berhenti ngopi dan ikut membantu kejar
unitPolUji.fasePol = 'naik_ke_tkp';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.mobilSudahDibawaHansip = false;
unitPolUji.penjahat.position.set(120, 0.1, 185);
unitPolUji.polisi.position.set(45, 0.1, -20);
unitPolUji.mobilPolisi.position.set(45, 0.1, -18);
ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 2 });
if (unitHansipSkenario.fase !== 'bantu_kejar' || hansipNyataUji.userData.cangkirKopi.visible) {
  unitHansipSkenario.hansip = cadHansipSkenarioObj;
  throw new Error('Hansip gagal membantu Polisi saat pengejaran dimulai: fase=' + unitHansipSkenario.fase);
}

// Simulasi Polisi turun dari mobil mengejar masuk Hutan ('kejar_hutan') -> Hansip menjemput & membawakan Mobil Polisi ke Hutan!
const cadMobPolSkenario = unitPolUji.mobilPolisi;
const cadPolSkenario = unitPolUji.polisi;
const cadJahSkenario = unitPolUji.penjahat;
const mobPolNyataUji = ctx.buatProperti('mobilPolisi', THREE, null, { x: 45, y: 0.1, z: -18 });
unitPolUji.mobilPolisi = mobPolNyataUji;
mobPolNyataUji.position.set(45, 0.1, 135);
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.penjahat = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Penjahat'));
unitPolUji.polisi.scale.setScalar(0.72);
unitPolUji.penjahat.scale.setScalar(0.72);
unitPolUji.fasePol = 'kejar_hutan';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.mobilSudahDibawaHansip = false;
unitPolUji.polisi.position.set(60, 0.1, 135);
unitPolUji.penjahat.position.set(120, 0.1, 210);
hansipNyataUji.position.set(42, 0.1, 135);
let pernahJemputMob = false, pernahAntarMobHutan = false, mobilSampaiHutan = false;
for (let am = 0; am < 360; am++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang });
  if (unitHansipSkenario.fase === 'jemput_mobil_polisi') pernahJemputMob = true;
  if (unitHansipSkenario.fase === 'antar_mobil_hutan') pernahAntarMobHutan = true;
  if (unitPolUji.mobilSudahDibawaHansip && mobPolNyataUji.position.z >= 165 && unitHansipSkenario.fase === 'bantu_kejar') {
    mobilSampaiHutan = true;
    break;
  }
}
unitPolUji.mobilPolisi = cadMobPolSkenario;
unitPolUji.polisi = cadPolSkenario;
unitPolUji.penjahat = cadJahSkenario;
unitPolUji.mobilSudahDibawaHansip = false;
if (!pernahJemputMob || !pernahAntarMobHutan || !mobilSampaiHutan) {
  unitHansipSkenario.hansip = cadHansipSkenarioObj;
  throw new Error('Hansip gagal membawakan Mobil Polisi ke Hutan saat Polisi mengejar Penjahat: ' + JSON.stringify({
    pernahJemputMob, pernahAntarMobHutan, mobilSampaiHutan, faseH: unitHansipSkenario.fase, posMob: mobPolNyataUji.position
  }));
}

// Simulasi Penjahat berhasil diborgol -> dengan kendaraan curian Hansip menjemput curian dulu; tanpa curian Hansip pulang ke Pos Ronda & ngopi lagi
const vehCurianUji = (ctx.B.DAFTAR_KENDARAAN || []).find(v => v && v.userData && v.userData.kendaraan && v.userData.kendaraan.jenis === 'motor') || (ctx.B.DAFTAR_KENDARAAN || [])[0];
if (vehCurianUji) {
  vehCurianUji.userData.sedangHilangCurian = true;
  vehCurianUji.userData.posisiAsalCurian = vehCurianUji.userData.posisiAsalCurian || { x: vehCurianUji.position.x, y: vehCurianUji.position.y, z: vehCurianUji.position.z, rotY: 0 };
  unitPolUji.fasePol = 'tangkap_borgol';
  unitPolUji.faseJah = 'tertangkap';
  ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 3 });
  if (unitHansipSkenario.fase !== 'menuju_kendaraan') {
    unitHansipSkenario.hansip = cadHansipSkenarioObj;
    throw new Error('Hansip harus mengembalikan kendaraan curian terlebih dahulu saat Penjahat diborgol: fase=' + unitHansipSkenario.fase);
  }
  vehCurianUji.userData.sedangHilangCurian = false;
  vehCurianUji.userData.hansipMengembalikan = false;
}
unitPolUji.fasePol = 'siaga';
unitPolUji.faseJah = 'patroli';
unitHansipSkenario.fase = 'pulang_pos';
unitHansipSkenario.ruteJalan = [{ x: 54.0, z: 113.8 }];
unitHansipSkenario.idxRute = 0;
hansipNyataUji.position.set(54.0, 0.1, 116.0);
for (let kh = 0; kh < 90; kh++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang });
  if (unitHansipSkenario.fase === 'siaga') break;
}
if (unitHansipSkenario.fase !== 'siaga' || !hansipNyataUji.userData.cangkirKopi.visible || hansipNyataUji.position.y < 0.5) {
  unitHansipSkenario.hansip = cadHansipSkenarioObj;
  throw new Error('Hansip gagal kembali duduk ngopi di dalam Pos Ronda: ' + JSON.stringify({ fase: unitHansipSkenario.fase, pos: hansipNyataUji.position }));
}
unitHansipSkenario.hansip = cadHansipSkenarioObj;
unitHansipSkenario.fase = 'siaga';

if (!html.includes('propObj.userData.kendaraan.pintu && propObj.userData.kendaraan.pintu.kanan')) {
  throw new Error('guard preview pintu kendaraan di index.html belum aman untuk motor/skuter');
}
ctx.animasikan({ userData: { sendi: sd } }, 'duduk_motor', { miring: 0, wheelie: 0 });
if (sd.pinggul.position.y > 0.42 || sd.badan.rotation.x < 0.34 || sd.lenganKanan.bahu.rotation.x > -1.35 || sd.kakiKanan.lutut.rotation.x < 1.40) {
  throw new Error('pose duduk_motor belum menunduk & memeluk stang/pijakan dengan proporsional');
}

// Simulasi adversial antar_ke_sel Kantor Polisi: pemain & aktor menghalangi pintu luar -> penjahat & polisi tidak boleh terdorong keluar dinding timur
const pemainPenghalangPol = ctx.buatKarakter(THREE, ctx.T[0]);
pemainPenghalangPol.scale.setScalar(0.72);
pemainPenghalangPol.position.set(145.2, 0.1, -173.0);
const mobAdvers = ctx.buatProperti('mobilPolisi', THREE, null, { x: 151.5, y: 0.1, z: -166.5 });
const polAdvers = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
const jahAdvers = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Penjahat'));
polAdvers.scale.setScalar(0.72);
jahAdvers.scale.setScalar(0.72);
const cadAdversPol = {
  polisi: unitPolUji.polisi, penjahat: unitPolUji.penjahat, mobilPolisi: unitPolUji.mobilPolisi,
  fasePol: unitPolUji.fasePol, faseJah: unitPolUji.faseJah
};
unitPolUji.mobilPolisi = mobAdvers;
unitPolUji.polisi = polAdvers;
unitPolUji.penjahat = jahAdvers;
unitPolUji.fasePol = 'keluar_mobil_kantor';
unitPolUji.faseJah = 'antar_sel';
unitPolUji.waktuFasePol = 0;
let jahTerdorongLuarTimur = false, jahMasukSelAdvers = false;
for (let ks = 0; ks < 220; ks++) {
  waktuUjiSerang += 0.1;
  ctx.PT.perbaruiBangunan(0.1, { x: 145.0, z: -175.5 }, waktuUjiSerang);
  ctx.AI.perbaruiSemuaAI(0.1, {
    pijakanDasar: () => 0.1,
    aktor: [polAdvers, jahAdvers, pemainPenghalangPol],
    pemain: pemainPenghalangPol,
    kolisi3D: true,
    waktu: waktuUjiSerang
  });
  if (jahAdvers.position.x > 155.3 || polAdvers.position.x > 155.3) jahTerdorongLuarTimur = true;
  if (unitPolUji.faseJah === 'penjara') {
    jahMasukSelAdvers = true;
    break;
  }
}
Object.assign(unitPolUji, cadAdversPol);
if (jahTerdorongLuarTimur || !jahMasukSelAdvers) {
  throw new Error('Polisi/Penjahat keluar tembok timur atau berputar di Kantor Polisi saat antar_ke_sel: ' + JSON.stringify({
    jahTerdorongLuarTimur, jahMasukSelAdvers, posJah: jahAdvers.position, posPol: polAdvers.position
  }));
}

// Simulasi Ambulan terjebak miring di sungai lalu ada darurat medis -> Supir mencari, respawn di jalan raya tegak, kembali ke RS bawa Tim Medis, lalu berangkat!
const ambSungaiUji = ctx.buatProperti('mobilAmbulan', THREE, null, { x: 22.0, y: -1.4, z: 190.0 });
ambSungaiUji.rotation.x = 0.72;
ambSungaiUji.rotation.z = -0.55;
if (!ctx.SK.apakahKendaraanTidakWajar(ambSungaiUji, { pijakanDasar: () => null })) {
  throw new Error('skenario.js gagal mendeteksi ambulan di sungai/miring sebagai tidak wajar');
}
if (ctx.SK.tentukanTindakanSupirAmbulan({ ambulan: ambSungaiUji, pijakanDasar: () => null, sudahDekatAmbulan: false }) !== 'cari_ambulan_dulu') {
  throw new Error('skenario.js seharusnya memerintahkan Supir mencari ambulan terlebih dahulu');
}
if (ctx.SK.tentukanTindakanSupirAmbulan({ ambulan: ambSungaiUji, pijakanDasar: () => null, sudahDekatAmbulan: true }) !== 'respawn_jalan_dan_bawa_rs') {
  throw new Error('skenario.js seharusnya memilih respawn_jalan_dan_bawa_rs saat Supir menemukan ambulan tidak wajar');
}

const unitMedSungai = ctx.MD.DAFTAR_UNIT_MEDIS[0];
const cadMedSungai = {
  ambulan: unitMedSungai.ambulan,
  supir: unitMedSungai.supir,
  perawat: unitMedSungai.perawat,
  timMedis: unitMedSungai.timMedis.slice(),
  misi: unitMedSungai.misi
};
unitMedSungai.ambulan = ambSungaiUji;
unitMedSungai.supir = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Supir Ambulan'));
unitMedSungai.supir.scale.setScalar(0.72);
unitMedSungai.supir.position.set(144.2, 0.34, -89.95);
unitMedSungai.perawat = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Perawat'));
unitMedSungai.timMedis = [0, 1, 2].map(() => ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tim Medis')));
unitMedSungai.misi = null;
const korbanSungaiUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Ibu'));
korbanSungaiUji.scale.setScalar(0.72);
korbanSungaiUji.position.set(84.0, 0.1, -24.0);
const stKorbanSungai = ctx.PTG.daftarkanTargetPertarungan(korbanSungaiUji, { id: 'uji_amb_sungai', nama: 'Ibu' });
stKorbanSungai.status = 'tewas';
stKorbanSungai.posisiDunia = { x: 84.0, y: 0.1, z: -24.0 };
ctx.MD.panggilTimMedis(stKorbanSungai);
if (!unitMedSungai.misi || unitMedSungai.misi.fase !== 'supir_cari_ambulan') {
  throw new Error('panggilTimMedis seharusnya memulai supir_cari_ambulan saat ambulan berada di sungai/luar RS: ' + JSON.stringify(unitMedSungai.misi && unitMedSungai.misi.fase));
}
let faseCariAmb = true, timMedisTetapDiRS = true, pernahRespawnTegak = false, pernahSupirBawaRS = false, pernahMuatKru = false, pernahBerangkatUlang = false;
const pijakanSungaiSim = (px, pz) => (Math.hypot(px - 22.0, pz - 190.0) < 16.0 ? null : 0.1);
for (let sm = 0; sm < 720; sm++) {
  waktuUjiSerang += 0.1;
  const hM = ctx.MD.perbaruiMedis(0.1, { pijakanDasar: pijakanSungaiSim, aktor: [], waktu: waktuUjiSerang });
  const fs = hM && hM.fase;
  if (fs === 'supir_cari_ambulan' || fs === 'supir_naik_ambulan' || fs === 'supir_kembali_rs') {
    const posTM0 = unitMedSungai.timMedis[0].position;
    if (Math.hypot(posTM0.x - unitMedSungai.posRuangTimMedis[0].x, posTM0.z - unitMedSungai.posRuangTimMedis[0].z) > 0.5) {
      timMedisTetapDiRS = false;
    }
  }
  if (unitMedSungai.misi && unitMedSungai.misi.pernahRespawnJalan && Math.abs(ambSungaiUji.rotation.x) < 0.01 && Math.abs(ambSungaiUji.rotation.z) < 0.01 && ambSungaiUji.position.y >= 0) {
    pernahRespawnTegak = true;
  }
  if (fs === 'supir_kembali_rs') pernahSupirBawaRS = true;
  if (fs === 'muat_kru_rs') pernahMuatKru = true;
  if (fs === 'berangkat') {
    pernahBerangkatUlang = true;
    break;
  }
}
const idxKSungai = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stKorbanSungai);
if (idxKSungai >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxKSungai, 1);
Object.assign(unitMedSungai, cadMedSungai);
if (!faseCariAmb || !timMedisTetapDiRS || !pernahRespawnTegak || !pernahSupirBawaRS || !pernahMuatKru || !pernahBerangkatUlang) {
  throw new Error('pemulihan Ambulan dari sungai oleh Supir gagal: ' + JSON.stringify({
    faseCariAmb, timMedisTetapDiRS, pernahRespawnTegak, pernahSupirBawaRS, pernahMuatKru, pernahBerangkatUlang,
    posAmb: ambSungaiUji.position, rotAmb: ambSungaiUji.rotation
  }));
}

// Verifikasi upgrade pengejaran lintas medan + berenang menyeberangi sungai + penangkapan langsung Hansip & Polisi + perlawanan NPC
if (!ctx.SK.ATURAN_SKENARIO.keamanan.jalurPintasanTerdekat || !ctx.SK.ATURAN_SKENARIO.keamanan.bisaBerenangSungai || !ctx.SK.ATURAN_SKENARIO.keamanan.spawnAwalPenjahatDiPenjara || !ctx.SK.ATURAN_SKENARIO.keamanan.npcBisaMelawanPenjahat) {
  throw new Error('flag aturan keamanan baru belum lengkap di skenario.js');
}
// 1) Uji bebas_keluar awal Penjahat berjalan keluar sel & Kantor Polisi menjadi patroli
const jahSpawnTes = ctx.buatKarakter(THREE, dtPenjahatUji);
jahSpawnTes.scale.setScalar(0.72);
jahSpawnTes.position.set(151.6, 0.18, -185.0);
const polSpawnTes = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
polSpawnTes.scale.setScalar(0.72);
polSpawnTes.position.set(139.2, 0.1, -183.4);
const cadUnitTes = {
  polisi: unitPolUji.polisi, penjahat: unitPolUji.penjahat, mobilPolisi: unitPolUji.mobilPolisi,
  fasePol: unitPolUji.fasePol, faseJah: unitPolUji.faseJah, ruteJah: unitPolUji.ruteJah, idxRuteJah: unitPolUji.idxRuteJah
};
unitPolUji.polisi = polSpawnTes;
unitPolUji.penjahat = jahSpawnTes;
unitPolUji.fasePol = 'siaga';
unitPolUji.faseJah = 'bebas_keluar';
unitPolUji.ruteJah = [{ x: 153.8, z: -185.0 }, { x: 153.8, z: -180.8 }, { x: 145.0, z: -179.8 }, { x: 145.0, z: -176.2 }, { x: 145.0, z: -171.2 }];
unitPolUji.idxRuteJah = 0;
for (let bk = 0; bk < 120; bk++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang });
  if (unitPolUji.faseJah === 'patroli') break;
}
if (unitPolUji.faseJah !== 'patroli' || jahSpawnTes.position.z < -173) {
  throw new Error('Penjahat gagal keluar dari penjara awal menuju patroli kota: ' + JSON.stringify({ faseJah: unitPolUji.faseJah, pos: jahSpawnTes.position }));
}

// 2) Uji Polisi memotong jalur langsung + berenang menyeberangi sungai + langsung menangkap di luar Hutan
const pijakanDenganSungaiUji = (px, pz) => (pz >= 10 && pz <= 24 ? null : 0.1);
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.polisi.scale.setScalar(0.72);
unitPolUji.polisi.position.set(20, 0.1, 2);
unitPolUji.penjahat = ctx.buatKarakter(THREE, dtPenjahatUji);
unitPolUji.penjahat.scale.setScalar(0.72);
unitPolUji.penjahat.position.set(20, 0.1, 30);
unitPolUji.penjahat.userData.alatBorgol = ctx.buatProperti('borgol', THREE, unitPolUji.penjahat.userData.sendi.lenganKanan.siku, { x: 0.14, y: -0.34, z: 0.05 });
unitPolUji.mobilPolisi = ctx.buatProperti('mobilPolisi', THREE, null, { x: 55, y: 0.1, z: 32, putarY: 0 });
unitPolUji.fasePol = 'kejar_hutan';
unitPolUji.faseJah = 'sembunyi_hutan';
unitPolUji.ditangkapOleh = null;
unitPolUji.timerHitungUlang = 0;
const prevHanUnit = unitHansipSkenario.hansip;
unitHansipSkenario.hansip = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
unitHansipSkenario.hansip.position.set(-200, 0.1, -200);
let polPernahBerenang = false, polTangkapLangsung = false;
for (let sp = 0; sp < 120; sp++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: pijakanDenganSungaiUji, aktor: [unitPolUji.penjahat, unitPolUji.polisi], kolisi3D: true, waktu: waktuUjiSerang });
  if (unitPolUji.polisi.position.y < -0.5) polPernahBerenang = true;
  if (unitPolUji.fasePol === 'tangkap_borgol' && unitPolUji.ditangkapOleh === 'polisi') {
    polTangkapLangsung = true;
    break;
  }
}
if (!polPernahBerenang || !polTangkapLangsung) {
  throw new Error('Polisi gagal berenang menyeberangi sungai / menangkap langsung via jalur pintasan: ' + JSON.stringify({
    polPernahBerenang, polTangkapLangsung, posPol: unitPolUji.polisi.position, fasePol: unitPolUji.fasePol
  }));
}

// 3) Uji Hansip memotong jalur + berenang menyeberangi sungai + menangkap langsung -> serahkan ke Polisi -> masukkan ke Mobil Polisi & Sel
unitPolUji.polisi.position.set(110, 0.1, 36);
unitPolUji.mobilPolisi.position.set(45, 0.1, 36);
unitPolUji.mobilPolisi.rotation.y = 0;
unitPolUji.penjahat.position.set(22, 0.1, 30);
unitPolUji.penjahat.userData.alatBorgol.visible = false;
unitPolUji.fasePol = 'kejar_hutan';
unitPolUji.faseJah = 'sembunyi_hutan';
unitPolUji.rutePol = [];
unitPolUji.idxRutePol = 0;
unitPolUji.timerHitungUlang = 0;
unitPolUji.ditangkapOleh = null;
unitPolUji.mobilSudahDibawaHansip = true;
unitHansipSkenario.hansip.scale.setScalar(0.72);
unitHansipSkenario.hansip.position.set(22, 0.1, 2);
unitHansipSkenario.fase = 'bantu_kejar';
unitHansipSkenario.ruteJalan = [];
unitHansipSkenario.idxRute = 0;
let hanPernahBerenang = false, hanTangkapBorgol = false, hanSerahkanPol = false, polJemputHan = false, polAmbilGiringMob = false, polMasukMobHan = false, jahSelHan = false;
for (let sh = 0; sh < 500; sh++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: pijakanDenganSungaiUji, aktor: [unitPolUji.penjahat, unitPolUji.polisi, unitHansipSkenario.hansip], kolisi3D: true, waktu: waktuUjiSerang });
  if (unitHansipSkenario.hansip.position.y < -0.5) hanPernahBerenang = true;
  if (unitHansipSkenario.fase === 'tangkap_borgol_hansip') hanTangkapBorgol = true;
  if (unitHansipSkenario.fase === 'serahkan_ke_polisi') hanSerahkanPol = true;
  if (unitPolUji.fasePol === 'jemput_tangkapan_hansip') polJemputHan = true;
  if (unitPolUji.fasePol === 'giring_ke_mobil' && unitPolUji.ditangkapOleh === null) polAmbilGiringMob = true;
  if (unitPolUji.fasePol === 'masukkan_ke_mobil') polMasukMobHan = true;
  if (unitPolUji.faseJah === 'penjara') { jahSelHan = true; break; }
}
unitHansipSkenario.hansip = prevHanUnit;
unitHansipSkenario.fase = 'siaga';
if (!hanPernahBerenang || !hanTangkapBorgol || !hanSerahkanPol || !polJemputHan || !polMasukMobHan || !jahSelHan) {
  throw new Error('Alur Hansip berenang + tangkap + serahkan ke Polisi + penjara gagal: ' + JSON.stringify({
    hanPernahBerenang, hanTangkapBorgol, hanSerahkanPol, polJemputHan, polAmbilGiringMob, polMasukMobHan, jahSelHan,
    faseHan: unitHansipSkenario.fase, fasePol: unitPolUji.fasePol, faseJah: unitPolUji.faseJah,
    posH: unitHansipSkenario.hansip.position, posJah: unitPolUji.penjahat.position
  }));
}

// 3b) Uji khusus mengejar dari BELAKANG dengan kolisi aktif (Penjahat berlari menghadap +Z menjauh, Hansip & Polisi di belakangnya -Z): harus langsung tertangkap di titik kolisi terdekat!
unitPolUji.polisi.position.set(10, 0.1, -60);
unitPolUji.mobilPolisi.position.set(18, 0.1, -20);
unitPolUji.penjahat.position.set(10, 0.1, -30);
unitPolUji.penjahat.rotation.y = 0; // menghadap +Z menjauh
unitPolUji.penjahat.userData.alatBorgol.visible = false;
unitPolUji.fasePol = 'kejar_hutan';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.ruteJah = [{ x: 10, z: 30 }];
unitPolUji.idxRuteJah = 0;
unitPolUji.rutePol = [];
unitPolUji.idxRutePol = 0;
unitPolUji.timerHitungUlang = 0;
unitPolUji.ditangkapOleh = null;
unitHansipSkenario.hansip = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
unitHansipSkenario.hansip.scale.setScalar(0.72);
unitHansipSkenario.hansip.position.set(10, 0.1, -35); // mengejar tepat 5m dari belakang Penjahat!
unitHansipSkenario.fase = 'bantu_kejar';
unitHansipSkenario.ruteJalan = [];
unitHansipSkenario.idxRute = 0;
unitHansipSkenario.timerHitungUlang = 0;
let hanTangkapDariBelakang = false, polDekatiSerahDariBelakang = false, polBawaKeMobilDariBelakang = false;
for (let bl = 0; bl < 220; bl++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [unitPolUji.penjahat, unitPolUji.polisi, unitHansipSkenario.hansip], kolisi3D: true, waktu: waktuUjiSerang });
  if (unitHansipSkenario.fase === 'tangkap_borgol_hansip' && unitPolUji.ditangkapOleh === 'hansip') hanTangkapDariBelakang = true;
  if (unitPolUji.fasePol === 'jemput_tangkapan_hansip') polDekatiSerahDariBelakang = true;
  if (unitPolUji.fasePol === 'giring_ke_mobil' || unitPolUji.fasePol === 'masukkan_ke_mobil') {
    polBawaKeMobilDariBelakang = true;
    break;
  }
}
unitHansipSkenario.hansip = prevHanUnit;
unitHansipSkenario.fase = 'siaga';
if (!hanTangkapDariBelakang || !polDekatiSerahDariBelakang || !polBawaKeMobilDariBelakang) {
  throw new Error('Hansip gagal menangkap Penjahat dari belakang kolisi atau Polisi gagal mendekat menerima serahan: ' + JSON.stringify({
    hanTangkapDariBelakang, polDekatiSerahDariBelakang, polBawaKeMobilDariBelakang,
    faseHan: unitHansipSkenario.fase, fasePol: unitPolUji.fasePol, faseJah: unitPolUji.faseJah,
    posH: unitHansipSkenario.hansip.position, posPol: unitPolUji.polisi.position, posJah: unitPolUji.penjahat.position
  }));
}

// 4) Uji NPC membela diri & membantu NPC lain yang diserang -> Penjahat kalah pingsan -> Tim Medis menangani
const jahBelaUji = ctx.buatKarakter(THREE, dtPenjahatUji);
jahBelaUji.scale.setScalar(0.72);
jahBelaUji.position.set(100, 0.1, -30);
const stJahBela = ctx.PTG.daftarkanTargetPertarungan(jahBelaUji, { id: 'uji_jah_kalah_npc', nama: 'Penjahat' });
const korbanBelaUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Ibu'));
korbanBelaUji.scale.setScalar(0.72);
korbanBelaUji.position.set(100, 0.1, -28.8);
const penolongBelaUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pedagang'));
penolongBelaUji.scale.setScalar(0.72);
penolongBelaUji.position.set(104, 0.1, -30);
const npcKorbanBela = ctx.AI.daftarkanNPCAI(korbanBelaUji, { id: 'uji_korban_bela', nama: 'Ibu', timerAwal: 99 });
const npcPenolongBela = ctx.AI.daftarkanNPCAI(penolongBelaUji, { id: 'uji_penolong_bela', nama: 'Pedagang', timerAwal: 99 });
unitPolUji.penjahat = jahBelaUji;
unitPolUji.faseJah = 'serang';
unitPolUji.fasePol = 'siaga';
unitPolUji.targetKorban = korbanBelaUji;
unitPolUji.indeksSerangJah = 0;
unitPolUji.jumlahBentrok = 3;
unitPolUji.jumlahHitWarga = 0;
unitPolUji.penjahatAkanKalahKaliIni = true;
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;
for (const oldT of ctx.PTG.DAFTAR_TARGET_PERTARUNGAN) {
  if (oldT !== stJahBela && (oldT.status === 'pingsan' || oldT.status === 'tewas')) oldT.sudahPanggilMedis = true;
}
let penolongIkutBantu = false, jahKalahNPC = false, medisDipanggilUntukJah = false;
for (let nb = 0; nb < 120; nb++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang });
  ctx.PTG.perbaruiPertarungan(0.1, { aktor: [], pijakanDasar: () => 0.1, waktu: waktuUjiSerang });
  if (npcPenolongBela.membantuLawanPenjahat) penolongIkutBantu = true;
  if (stJahBela.status === 'pingsan' || stJahBela.status === 'tewas') jahKalahNPC = true;
  if (unitMedSungai.misi && unitMedSungai.misi.target === stJahBela) {
    medisDipanggilUntukJah = true;
    break;
  }
}
const idxJB = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stJahBela);
if (idxJB >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxJB, 1);
unitMedSungai.misi = null;
Object.assign(unitPolUji, cadUnitTes);
unitPolUji.ditangkapOleh = null;
if (!penolongIkutBantu || !jahKalahNPC || !medisDipanggilUntukJah) {
  throw new Error('NPC gagal membantu melawan Penjahat & memanggil Medis: ' + JSON.stringify({
    penolongIkutBantu, jahKalahNPC, medisDipanggilUntukJah, statusJah: stJahBela.status, hpJah: stJahBela.hp
  }));
}

// 5) Uji constraints.js (batasan kewenangan) & Hansip dilarang mengejar Penjahat yang pingsan/tewas (kewenangan Tim Medis)
if (!ctx.CT.BATASAN_KEWENANGAN.hansip || !ctx.CT.BATASAN_KEWENANGAN.polisi || !ctx.CT.BATASAN_KEWENANGAN.medis) {
  throw new Error('BATASAN_KEWENANGAN di constraints.js tidak lengkap');
}
for (const stCek of ['pingsan', 'tewas', 'ditangani_medis', 'sembuh_pulang']) {
  const kwH = ctx.CT.cekKewenanganKejarPenjahat('hansip', { penjahatStatus: stCek });
  if (kwH.bolehKejar || kwH.dialihkanKe !== 'tim_medis') {
    throw new Error('constraints.js gagal melarang Hansip mengejar saat Penjahat berstatus: ' + stCek);
  }
  const akH = ctx.SK.tentukanTindakanHansip({
    unitPolisi: { fasePol: 'kejar_hutan', faseJah: 'kabur_hutan', statusPertarunganJah: stCek },
    penjahatStatus: stCek,
    adaKendaraanCurian: false
  });
  if (akH !== 'kembali_pos_ronda') {
    throw new Error('skenario.js seharusnya mengembalikan Hansip ke pos ronda saat Penjahat ' + stCek + ', dapat: ' + akH);
  }
}
const jahPingsanUji = ctx.buatKarakter(THREE, dtPenjahatUji);
jahPingsanUji.scale.setScalar(0.72);
jahPingsanUji.position.set(100, 0.1, -30);
const stJahPingsanCek = ctx.PTG.daftarkanTargetPertarungan(jahPingsanUji, { id: 'uji_jah_pingsan_hansip', nama: 'Penjahat' });
stJahPingsanCek.status = 'tewas';
const cadHanCek = unitHansipSkenario.hansip;
unitHansipSkenario.hansip = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
unitHansipSkenario.hansip.scale.setScalar(0.72);
unitHansipSkenario.hansip.position.set(95, 0.1, -30);
unitPolUji.penjahat = jahPingsanUji;
unitPolUji.faseJah = 'serang';
unitPolUji.fasePol = 'siaga';
unitHansipSkenario.fase = 'siaga';
ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 1 });
if (unitHansipSkenario.fase !== 'siaga') {
  throw new Error('Hansip masih bergerak mengejar meski Penjahat sudah tewas/pingsan: fase=' + unitHansipSkenario.fase);
}
// Simulasi Hansip sedang mengejar ('bantu_kejar') lalu Penjahat mendadak pingsan -> wajib batal kejar & pulang_pos
stJahPingsanCek.status = 'sehat';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.fasePol = 'kejar_hutan';
unitHansipSkenario.fase = 'bantu_kejar';
ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 2 });
stJahPingsanCek.status = 'pingsan';
ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang + 2.1 });
if (unitHansipSkenario.fase !== 'pulang_pos' && unitHansipSkenario.fase !== 'siaga') {
  throw new Error('Hansip gagal menghentikan pengejaran saat Penjahat berubah pingsan: fase=' + unitHansipSkenario.fase);
}
const idxPC = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stJahPingsanCek);
if (idxPC >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxPC, 1);

// 6) Uji Penjahat cari target terdekat (tidak dipaksa masuk Pasar), tidak stuck di Pasar, & langsung serang kolisi NPC dari depan/belakang
const jahPasarUji = ctx.buatKarakter(THREE, dtPenjahatUji);
jahPasarUji.scale.setScalar(0.72);
jahPasarUji.position.set(62, 0.1, -20);
const stJahPasar = ctx.PTG.daftarkanTargetPertarungan(jahPasarUji, { id: 'uji_jah_pasar', nama: 'Penjahat' });
const npcDalamPasar = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Ibu'));
npcDalamPasar.scale.setScalar(0.72);
npcDalamPasar.position.set(40, 0.1, -35.8); // tepat di dalam area lapak Pasar
const npcLuarDepan = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pedagang'));
npcLuarDepan.scale.setScalar(0.72);
npcLuarDepan.position.set(62, 0.1, -13);
npcLuarDepan.rotation.y = 0; // membelakangi Penjahat!
const prevDaftarNPC = ctx.AI.DAFTAR_NPC_AI.slice();
ctx.AI.DAFTAR_NPC_AI.length = 0;
// Bersihkan status pingsan/tewas sisa tes sebelumnya agar uji pencarian target Pasar benar-benar terisolasi
for (const oldT6 of ctx.PTG.DAFTAR_TARGET_PERTARUNGAN) {
  if (oldT6 && oldT6.karakter !== jahPasarUji && (oldT6.status === 'pingsan' || oldT6.status === 'tewas')) {
    oldT6.status = 'sehat';
    oldT6.hp = oldT6.hpMaks || 100;
    oldT6.sudahPanggilMedis = false;
  }
}
ctx.AI.daftarkanNPCAI(npcDalamPasar, { id: 'uji_npc_pasar', nama: 'Ibu', timerAwal: 99 });
ctx.AI.daftarkanNPCAI(npcLuarDepan, { id: 'uji_npc_belakang', nama: 'Pedagang', timerAwal: 99 });
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.polisi.scale.setScalar(0.72);
unitPolUji.polisi.position.set(139.2, 0.1, -183.4);
unitPolUji.penjahat = jahPasarUji;
unitPolUji.faseJah = 'patroli';
unitPolUji.fasePol = 'siaga';
unitPolUji.jedaPatroliJah = 0;
unitPolUji.modeCurianManual = true;
unitPolUji.targetKorban = null;
unitPolUji.ruteJah = [];
unitPolUji.idxRuteJah = 0;
unitPolUji.timerCariTarget = 0;
let serangDariBelakang = false, masukKePasar = false;
for (let pz = 0; pz < 60; pz++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [jahPasarUji, npcLuarDepan, npcDalamPasar], kolisi3D: true, waktu: waktuUjiSerang });
  if (jahPasarUji.position.z < -27.5 && jahPasarUji.position.x > 24 && jahPasarUji.position.x < 56) masukKePasar = true;
  if (unitPolUji.faseJah === 'serang' && unitPolUji.targetKorban === npcLuarDepan) {
    serangDariBelakang = true;
    break;
  }
}
const idxJP = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stJahPasar);
if (idxJP >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxJP, 1);
ctx.AI.DAFTAR_NPC_AI.length = 0;
ctx.AI.DAFTAR_NPC_AI.push(...prevDaftarNPC);
if (masukKePasar || !serangDariBelakang) {
  throw new Error('Penjahat masih masuk Pasar atau gagal langsung menyerang kolisi NPC dari belakang: ' + JSON.stringify({
    masukKePasar, serangDariBelakang, faseJah: unitPolUji.faseJah, posJah: jahPasarUji.position
  }));
}

// 7) Uji constraints.js: Polisi & Hansip saat pingsan/tewas di jalan -> tugas PAUSE, terkapar diam tunggu Medis -> pulih sehat -> lanjut kejar lagi!
for (const peranUjiPause of ['polisi', 'hansip']) {
  for (const stPause of ['pingsan', 'tewas', 'ditangani_medis', 'sembuh_pulang']) {
    const kPause = ctx.CT.cekKewenanganMenjalankanTugas(peranUjiPause, { statusKarakter: stPause, namaAksi: 'kejar_penjahat' });
    if (kPause.bolehJalanTugas || kPause.statusTugas !== 'pause_menunggu_medis') {
      throw new Error(`constraints.js gagal me-pause tugas ${peranUjiPause} saat status ${stPause}: ` + JSON.stringify(kPause));
    }
  }
}
const polPauseUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
polPauseUji.scale.setScalar(0.72);
polPauseUji.position.set(12, 0.1, -18);
polPauseUji.userData.peranPolisi = true;
const hanPauseUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hanPauseUji.scale.setScalar(0.72);
hanPauseUji.position.set(16, 0.1, -18);
hanPauseUji.userData.peranHansip = true;
const jahPauseUji = ctx.buatKarakter(THREE, dtPenjahatUji);
jahPauseUji.scale.setScalar(0.72);
jahPauseUji.position.set(30, 0.1, -18);
// Verifikasi sinkronDaftarTargetAktor sekarang ikut mendaftarkan Polisi agar bisa diserang/pingsan/tewas & ditangani Medis
ctx.PTG.sinkronDaftarTargetAktor([polPauseUji, hanPauseUji]);
const stPolPause = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === polPauseUji);
const stHanPause = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === hanPauseUji);
if (!stPolPause || !stHanPause) {
  throw new Error('sinkronDaftarTargetAktor gagal mendaftarkan Polisi atau Hansip ke DAFTAR_TARGET_PERTARUNGAN');
}
unitPolUji.polisi = polPauseUji;
unitPolUji.penjahat = jahPauseUji;
unitPolUji.fasePol = 'kejar_hutan';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.modeCurianManual = false;
unitHansipSkenario.hansip = hanPauseUji;
unitHansipSkenario.fase = 'bantu_kejar';
// Knocks out Polisi ('tewas') & Hansip ('pingsan') saat sedang mengejar di jalan
stPolPause.status = 'tewas';
stHanPause.status = 'pingsan';
for (const oldT of ctx.PTG.DAFTAR_TARGET_PERTARUNGAN) {
  if (oldT !== stPolPause && oldT !== stHanPause && (oldT.status === 'pingsan' || oldT.status === 'tewas')) oldT.sudahPanggilMedis = true;
}
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;
const posPolDiamAwal = { x: polPauseUji.position.x, z: polPauseUji.position.z };
const posHanDiamAwal = { x: hanPauseUji.position.x, z: hanPauseUji.position.z };
for (let pw = 0; pw < 25; pw++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { aktor: [], pijakanDasar: () => 0.1, waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang });
}
const gerakPolSaatTewas = Math.hypot(polPauseUji.position.x - posPolDiamAwal.x, polPauseUji.position.z - posPolDiamAwal.z);
const gerakHanSaatPingsan = Math.hypot(hanPauseUji.position.x - posHanDiamAwal.x, hanPauseUji.position.z - posHanDiamAwal.z);
const medisTahuPetugas = !!(unitMedSungai.misi && (unitMedSungai.misi.target === stPolPause || unitMedSungai.misi.target === stHanPause));
const posePolTergeletak = polPauseUji.userData.sendi.pinggul.rotation.x < -1.2 && polPauseUji.userData.sendi.pinggul.position.y < 0.30;
const poseHanTergeletak = hanPauseUji.userData.sendi.pinggul.rotation.x < -1.2 && hanPauseUji.userData.sendi.pinggul.position.y < 0.30;
if (gerakPolSaatTewas > 0.01 || gerakHanSaatPingsan > 0.01 || !unitPolUji.polDijedaMedis || !unitHansipSkenario.hanDijedaMedis || unitPolUji.statusTugasPol !== 'pause_menunggu_medis' || unitHansipSkenario.statusTugas !== 'pause_menunggu_medis' || !medisTahuPetugas || !posePolTergeletak || !poseHanTergeletak) {
  throw new Error('Polisi/Hansip tetap bergerak saat pingsan/tewas atau gagal ter-pause menunggu Medis: ' + JSON.stringify({
    gerakPolSaatTewas, gerakHanSaatPingsan,
    polDijeda: unitPolUji.polDijedaMedis, hanDijeda: unitHansipSkenario.hanDijedaMedis,
    statusPol: unitPolUji.statusTugasPol, statusHan: unitHansipSkenario.statusTugas,
    medisTahuPetugas, posePolTergeletak, poseHanTergeletak
  }));
}
// Simulasi selesai diobati Tim Medis -> kembali 'sehat' -> kedua petugas wajib lanjut mengejar Penjahat lagi!
stPolPause.status = 'sehat';
stHanPause.status = 'sehat';
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;
unitPolUji.penjahat.position.set(50, 0.1, -18);
for (let rl = 0; rl < 10; rl++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [], waktuHari: 'siang', waktu: waktuUjiSerang });
}
const gerakPolResume = Math.hypot(polPauseUji.position.x - posPolDiamAwal.x, polPauseUji.position.z - posPolDiamAwal.z);
const gerakHanResume = Math.hypot(hanPauseUji.position.x - posHanDiamAwal.x, hanPauseUji.position.z - posHanDiamAwal.z);
const polLanjutKejar = !unitPolUji.polDijedaMedis && unitPolUji.statusTugasPol === 'aktif' && unitPolUji.fasePol === 'kejar_hutan' && gerakPolResume > 1.0;
const infoHanResume = ctx.AI.ambilInfoHansipAktif();
const hanLanjutKejar = !unitHansipSkenario.hanDijedaMedis && unitHansipSkenario.statusTugas === 'aktif' && infoHanResume && infoHanResume.sedangMembantuKejar && gerakHanResume > 1.0;
if (!polLanjutKejar || !hanLanjutKejar) {
  throw new Error('Polisi/Hansip gagal melanjutkan tugas pengejaran setelah sembuh sehat dari Medis: ' + JSON.stringify({
    polLanjutKejar, hanLanjutKejar,
    polDijeda: unitPolUji.polDijedaMedis, hanDijeda: unitHansipSkenario.hanDijedaMedis,
    fasePol: unitPolUji.fasePol, faseHan: unitHansipSkenario.fase,
    posPol: polPauseUji.position, posHan: hanPauseUji.position
  }));
}
for (const rmT of [stPolPause, stHanPause]) {
  const idxR = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(rmT);
  if (idxR >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxR, 1);
}

unitHansipSkenario.hansip = cadHanCek;
unitHansipSkenario.fase = 'siaga';
unitHansipSkenario.hanDijedaMedis = false;
unitHansipSkenario.statusTugas = 'aktif';
Object.assign(unitPolUji, cadUnitTes);
unitPolUji.polDijedaMedis = false;
unitPolUji.statusTugasPol = 'aktif';
unitPolUji.ditangkapOleh = null;

// 8) Uji kamera_focus_on_selected_character.js: default ke karakter utama, pilih karakter AI/bangunan dengan parent transform, follow & POV1 kepala pulih
const pengFokusUji = ctx.FK.buatPengelolaFokusKarakterKamera();
const karUtamaFokus = ctx.buatKarakter(THREE, ctx.T[0]);
karUtamaFokus.scale.setScalar(0.72);
karUtamaFokus.position.set(10, 0.1, 20);
const hanFokusChild = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hanFokusChild.scale.setScalar(0.72);
hanFokusChild.position.set(-5, 0.1, 8);
const grupBangunanMock = new THREE.Group();
grupBangunanMock.position.set(100, 0, -50); // world Hansip = (95, 0.1, -42)
grupBangunanMock.add(hanFokusChild);
unitHansipSkenario.hansip = hanFokusChild;
const cadPolFokus = unitPolUji.polisi;
const polFokusUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
polFokusUji.scale.setScalar(0.72);
polFokusUji.position.set(35, 0.1, -60);
unitPolUji.polisi = polFokusUji;

// 8a. Default fokus ke karakter utama
const hFokusDefault = pengFokusUji.perbarui(0.05, { karakterUtama: karUtamaFokus, gerakUtama: 'lari', namaUtama: 'Pemuda' });
if (!hFokusDefault.adalahDefault || hFokusDefault.idTerpilih !== 'utama' || hFokusDefault.karakterKamera !== karUtamaFokus || hFokusDefault.gerakKamera !== 'lari') {
  throw new Error('Fokus default kamera seharusnya mengarah ke karakter utama: ' + JSON.stringify(hFokusDefault));
}
if (!hFokusDefault.daftar.some(d => d.id === 'hansip') || !hFokusDefault.daftar.some(d => d.id === 'polisi')) {
  throw new Error('Daftar fokus kamera belum menyertakan Polisi & Hansip: ' + JSON.stringify(hFokusDefault.daftar.map(x => x.id)));
}

// 8b. Pilih Hansip yang berada di dalam grup parent -> kamera follow koordinat dunia sejati (95, 0.1, -42) + deteksi gerak
pengFokusUji.pilihKarakter('hansip');
const hFokusHan1 = pengFokusUji.perbarui(0.05, { karakterUtama: karUtamaFokus });
hanFokusChild.position.z += 0.35; // bergerak kecepatan ~7 m/s ('lari')
const hFokusHan2 = pengFokusUji.perbarui(0.05, { karakterUtama: karUtamaFokus });
if (hFokusHan2.adalahDefault || Math.hypot(hFokusHan2.karakterKamera.position.x - 95, hFokusHan2.karakterKamera.position.z - (-41.65)) > 0.1 || hFokusHan2.gerakKamera !== 'lari') {
  throw new Error('Fokus kamera ke Hansip (parented) gagal membaca posisi dunia / gerak: ' + JSON.stringify({
    adalahDefault: hFokusHan2.adalahDefault, pos: hFokusHan2.karakterKamera.position, gerak: hFokusHan2.gerakKamera
  }));
}
ctrl.aturMode('pov1', { instan: true });
ctrl.perbarui(0.05, { karakter: hFokusHan2.karakterKamera, gerak: hFokusHan2.gerakKamera, diPeta: true, rintangan: RT });
if (hanFokusChild.userData.sendi.kepala.visible !== false) {
  throw new Error('Kepala karakter fokus terpilih seharusnya disembunyikan saat POV1');
}

// 8c. Uji seluruh pilihan POV, Shot, Lensa, Putar Auto, Getar, & Reset langsung via pengelolaFokusKarakter pada Hansip
const daftarModeUjiFK = ctx.FK.ambilDaftarModePOVFokus();
if (daftarModeUjiFK.length !== Object.keys(ctx.ATURAN_KAMERA.mode).length) {
  throw new Error('Jumlah pilihan POV di kamera_focus_on_selected_character.js tidak cocok dengan ATURAN_KAMERA.mode');
}
for (const mUji of daftarModeUjiFK) {
  pengFokusUji.aturModePOV(mUji.id, { pengontrolKamera: ctrl, diPeta: true, instan: true });
  const hModeUji = pengFokusUji.perbarui(0.05, { pengontrolKamera: ctrl, karakterUtama: karUtamaFokus });
  const hCamUji = ctrl.perbarui(0.05, { karakter: hModeUji.karakterKamera, gerak: hModeUji.gerakKamera, diPeta: true, rintangan: RT });
  if (ctrl.state.mode !== mUji.id || !Number.isFinite(hCamUji.fokus.x) || !Number.isFinite(hCamUji.posisi.x)) {
    throw new Error('Mode POV gagal dijalankan melalui kamera_focus_on_selected_character.js: ' + mUji.id);
  }
}
pengFokusUji.aturShotPOV('closeup', { pengontrolKamera: ctrl });
pengFokusUji.aturLensaPOV('tele', { pengontrolKamera: ctrl });
pengFokusUji.aturPutarOtomatisFokus(true, { pengontrolKamera: ctrl });
if (ctrl.state.shot !== 'closeup' || ctrl.state.fovKustom !== 24 || !ctrl.state.putarOtomatis) {
  throw new Error('Preset Shot/Lensa/Putar Auto dari kamera_focus_on_selected_character.js tidak diterapkan ke kamera');
}
pengFokusUji.resetKameraFokus({ pengontrolKamera: ctrl, diPeta: true });
if (ctrl.state.shot !== 'auto' || ctrl.state.fovKustom !== null || ctrl.state.putarOtomatis) {
  throw new Error('resetKameraFokus gagal mereset opsi Shot/Lensa/Putar Auto');
}

// 8d. Reset ke Default -> kembalikan kepala karakter sebelumnya (visible = true) & fokus balik ke karakter utama!
pengFokusUji.resetKeDefault({ pengontrolKamera: ctrl });
const hFokusKembali = pengFokusUji.perbarui(0.05, { pengontrolKamera: ctrl, karakterUtama: karUtamaFokus, gerakUtama: 'jalan' });
ctrl.aturMode('ikuti', { instan: true });
ctrl.perbarui(0.05, { karakter: hFokusKembali.karakterKamera, gerak: hFokusKembali.gerakKamera, diPeta: true, rintangan: RT });
if (!hFokusKembali.adalahDefault || hFokusKembali.karakterKamera !== karUtamaFokus || hanFokusChild.userData.sendi.kepala.visible !== true) {
  throw new Error('Reset fokus ke default gagal memulihkan fokus atau kepala karakter sebelumnya');
}
unitHansipSkenario.hansip = cadHanCek;
unitPolUji.polisi = cadPolFokus;

// 9) Uji Penjahat yang spawn awal di Sel Penjara (151.6, -185) saat pingsan/tewas lalu sembuh dari RS tidak kembali ke penjara melainkan langsung beraktifitas dari depan RS
if (!ctx.SK.ATURAN_SKENARIO.medis.penjahatPulangRSTidakBalikPenjara || !ctx.CT.BATASAN_KEWENANGAN.penjahat.dilarang.includes('kembali_ke_penjara_tanpa_kasus_setelah_rs')) {
  throw new Error('Aturan Penjahat pulang RS tanpa balik penjara belum tercatat di skenario.js / constraints.js');
}
const jahPulangRSUji = ctx.buatKarakter(THREE, dtPenjahatUji);
jahPulangRSUji.scale.setScalar(0.72);
jahPulangRSUji.position.set(151.6, 0.18, -185.0); // titik awal sel penjara!
jahPulangRSUji.userData.peranPenjahat = true;
const stJahRSBebas = ctx.PTG.daftarkanTargetPertarungan(jahPulangRSUji, { id: 'uji_jah_rs_tanpa_penjara', nama: 'Penjahat' });
if (stJahRSBebas.asalDunia.z <= -176 || !stJahRSBebas.hentiDiDepanRS) {
  throw new Error('daftarkanTargetPertarungan masih menyimpan sel penjara sebagai titik pulang RS Penjahat: ' + JSON.stringify(stJahRSBebas.asalDunia));
}
// Simulasikan Penjahat dirawat di ranjang RS ('pasien_bangun_blankar') tanpa kasus kejahatan -> keluar RS menjadi 'sehat' di depan RS (150, -85)
const cadUnitMedRSBebas = {
  ambulan: unitMedSungai.ambulan,
  dokter: unitMedSungai.dokter,
  perawat: unitMedSungai.perawat,
  resepsionis: unitMedSungai.resepsionis,
  supir: unitMedSungai.supir,
  tandu: unitMedSungai.tandu,
  blankar: unitMedSungai.blankar,
  timMedis: unitMedSungai.timMedis.slice(),
  misi: unitMedSungai.misi
};
const ambRSBebas = ctx.buatProperti('mobilAmbulan', THREE, null, { x: 139, y: 0.1, z: -82, putarY: Math.PI / 2 });
unitMedSungai.ambulan = ambRSBebas;
unitMedSungai.supir = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Supir Ambulan'));
unitMedSungai.dokter = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Dokter'));
unitMedSungai.perawat = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Perawat'));
unitMedSungai.resepsionis = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Resepsionis'));
unitMedSungai.tandu = ctx.buatProperti('tanduMedis', THREE, null, { x: 154.2, y: 0.1, z: -103.6 });
unitMedSungai.blankar = ctx.buatProperti('blankar', THREE, null, { x: 146.8, y: 0.1, z: -105.2 });
unitMedSungai.timMedis = [0, 1, 2].map(() => ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tim Medis')));
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;
jahPulangRSUji.position.set(140.0, 0.78, -104.0);
stJahRSBebas.status = 'ditangani_medis';
stJahRSBebas.sudahPanggilMedis = true;
stJahRSBebas.asalDunia = { x: 151.6, y: 0.18, z: -185.0, rotY: 0 };
ctx.MD.panggilTimMedis(stJahRSBebas);
if (unitMedSungai.misi) {
  unitMedSungai.misi.fase = 'pasien_bangun';
  unitMedSungai.misi.waktuFase = 0;
}
unitPolUji.penjahat = jahPulangRSUji;
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.polisi.scale.setScalar(0.72);
unitPolUji.polisi.position.set(139.2, 0.1, -183.4);
unitPolUji.fasePol = 'siaga';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.statusJahSebelumnya = 'ditangani_medis';
unitPolUji.modeCurianManual = false;
const motorRSBebas = ctx.buatProperti('motorParkir', THREE, null, { x: 120.0, y: 0.1, z: -76.5, putarY: 0 });
const rintanganCadLenRS = ctx.KL.RINTANGAN_3D.length;
ctx.KL.tambahKolisi3D({ id: 'uji_ambulan_rs_seamless', kategori: 'objek', x: 139, yMin: 0.1, yMax: 2.96, z: -82, w: 5.95, d: 2.46, aktif: true });
let jahKeluarRS = false, jahMulaiAktifTanpaPenjara = false, jahPernahBalikPenjara = false;
let stepAktifSetelahSehat = 0, jumlahStuckSetelahRS = 0;
for (let jr = 0; jr < 240; jr++) {
  waktuUjiSerang += 0.1;
  const xSebelumRS = jahPulangRSUji.position.x, zSebelumRS = jahPulangRSUji.position.z;
  const sedangSembuhSebelum = stJahRSBebas.status === 'sembuh_pulang';
  ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, aktor: [jahPulangRSUji], waktu: waktuUjiSerang });
  ctx.PTG.perbaruiPertarungan(0.1, { aktor: [jahPulangRSUji], pijakanDasar: () => 0.1, kolisi3D: true, waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [jahPulangRSUji], daftarKendaraan: [ambRSBebas, motorRSBebas], kolisi3D: true, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: jahPulangRSUji.position.x, z: jahPulangRSUji.position.z }, waktuUjiSerang);
  if (stJahRSBebas.status === 'sembuh_pulang') jahKeluarRS = true;
  if (jahPulangRSUji.position.z < -150) jahPernahBalikPenjara = true;
  const langkahGerak = Math.hypot(jahPulangRSUji.position.x - xSebelumRS, jahPulangRSUji.position.z - zSebelumRS);
  if (jahKeluarRS && stJahRSBebas.status === 'sehat' && (unitPolUji.faseJah === 'patroli' || unitPolUji.faseJah === 'menuju_curian' || unitPolUji.faseJah === 'serang')) {
    jahMulaiAktifTanpaPenjara = true;
    stepAktifSetelahSehat += 1;
    if (!sedangSembuhSebelum && unitPolUji.faseJah !== 'serang' && langkahGerak < 0.10) {
      jumlahStuckSetelahRS += 1;
    }
    if (stepAktifSetelahSehat >= 12) break;
  }
}
ctx.KL.RINTANGAN_3D.length = rintanganCadLenRS;
const idxJR = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stJahRSBebas);
if (idxJR >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxJR, 1);
Object.assign(unitMedSungai, cadUnitMedRSBebas);
Object.assign(unitPolUji, cadUnitTes);
if (!jahKeluarRS || !jahMulaiAktifTanpaPenjara || jahPernahBalikPenjara || stJahRSBebas.asalDunia.z <= -150 || jumlahStuckSetelahRS > 0 || stepAktifSetelahSehat < 12) {
  throw new Error('Penjahat pulang dari RS seharusnya langsung bergerak mulus seamless tanpa stuck dan tidak balik ke penjara: ' + JSON.stringify({
    jahKeluarRS, jahMulaiAktifTanpaPenjara, jahPernahBalikPenjara, jumlahStuckSetelahRS, stepAktifSetelahSehat,
    faseJah: unitPolUji.faseJah, pos: jahPulangRSUji.position, asalDunia: stJahRSBebas.asalDunia
  }));
}

// 10) Uji bentuk Pasar realistis berjarak lega, 6 role pedagang pasar baru, item pasar masing-masing, serta path Hansip & NPC bebas berputar-putar melewati Pasar
const namaTokohPasarWajib = [
  'Pedagang Ikan',
  'Pedagang Ayam Potong',
  'Pedagang Sayur & Buah',
  'Pedagang Tahu & Tempe',
  'Pedagang Kelapa',
  'Pedagang Beras & Telur'
];
for (const nmPed of namaTokohPasarWajib) {
  if (!ctx.T.some(tk => tk.nama === nmPed)) throw new Error('Tokoh pedagang pasar belum terdaftar: ' + nmPed);
  const rPed = ctx.RL.ambilRoleKarakter(nmPed);
  if (!rPed || rPed.idRole !== 'pedagang_pasar') throw new Error('Role pedagang_pasar tidak cocok untuk: ' + nmPed);
}
const bgnPasarUji = ctx.BE.DAFTAR_BANGUNAN.find(b => b.nama === 'Pasar');
if (!bgnPasarUji || !Array.isArray(bgnPasarUji.unit) || bgnPasarUji.unit.length !== 7) {
  throw new Error('Struktur Pasar harus punya 1 gerbang utama + 6 los pedagang spesialis');
}
const lapakPasarUji = bgnPasarUji.unit.filter(u => u.jenis === 'lapak');
const lapakKiri = lapakPasarUji.filter(u => u.x < 40);
const lapakKanan = lapakPasarUji.filter(u => u.x > 40);
if (lapakPasarUji.length !== 6 || lapakKiri.length !== 3 || lapakKanan.length !== 3) {
  throw new Error('Pasar harus memiliki 3 lapak di sayap kiri dan 3 lapak di sayap kanan');
}
const lebarKoridorTengahPasar = (lapakKanan[0].x - lapakKanan[0].w / 2) - (lapakKiri[0].x + lapakKiri[0].w / 2);
if (lebarKoridorTengahPasar < 16.0) {
  throw new Error('Koridor tengah Pasar terlalu sempit: ' + lebarKoridorTengahPasar);
}
// Verifikasi rute pintasan Hansip & rute NPC keluar/lintas Pasar tidak pernah menembus kotak meja lapak Pasar dan tidak berputar-putar
const cekPotongLapak = (rutePts, asalPt) => {
  const pts = [{ x: asalPt.x, z: asalPt.z }, ...rutePts];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    for (const lk of lapakPasarUji) {
      const minX = lk.x - lk.w / 2 - 0.1, maxX = lk.x + lk.w / 2 + 0.1;
      const minZ = lk.z - lk.d / 2 - 0.1, maxZ = lk.z + lk.d / 2 + 0.1;
      for (let t = 0.05; t <= 0.95; t += 0.1) {
        const sx = a.x + (b.x - a.x) * t, sz = a.z + (b.z - a.z) * t;
        if (sx >= minX && sx <= maxX && sz >= minZ && sz <= maxZ) {
          throw new Error(`Rute masih menembus lapak Pasar (${lk.spesialis}) di (${sx.toFixed(1)}, ${sz.toFixed(1)})`);
        }
      }
    }
  }
};
const asalHansipLewatPasar = { x: 18.0, z: -32.0 };
const tujuanHansipSeberang = { x: 64.0, z: -32.0 };
const ruteHansipLintasPasar = ctx.AI._rutePintasanPenjahat(asalHansipLewatPasar, tujuanHansipSeberang);
cekPotongLapak(ruteHansipLintasPasar, asalHansipLewatPasar);
const ruteKeluarSayapPasar = ctx.AI.buatRuteAI({ x: 27.5, z: -41.7 }, 'supermarket', 0);
cekPotongLapak(ruteKeluarSayapPasar, { x: 27.5, z: -41.7 });
const rutePindahLapakPasar = ctx.AI.buatRuteAI({ x: 27.5, z: -41.7 }, 'pasar', 5);
cekPotongLapak(rutePindahLapakPasar, { x: 27.5, z: -41.7 });
// Simulasi Hansip nyata berjalan melintasi Pasar dengan rintangan lapak Pasar aktif -> mulus tiba tanpa stuck
const hanLintas = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hanLintas.scale.setScalar(0.72);
hanLintas.position.set(asalHansipLewatPasar.x, 0.1, asalHansipLewatPasar.z);
const navHanPasar = { arahHindar: 1, timerDetour: 0, jalurDetour: [], posCheck: null, timerStuck: 0 };
let idxHLP = 0, stuckHanPasar = 0, sampaiSeberangPasar = false;
for (let stepH = 0; stepH < 220; stepH++) {
  const wpH = ruteHansipLintasPasar[Math.min(idxHLP, ruteHansipLintasPasar.length - 1)] || tujuanHansipSeberang;
  const xPre = hanLintas.position.x, zPre = hanLintas.position.z;
  const resH = ctx.AI.navigasiLangkahAI(hanLintas, wpH, 0.1, {
    kecepatan: 7.5, pijakanDasar: () => 0.1, aktor: [], kolisi3D: true, stateNav: navHanPasar, radiusSampai: 0.65
  });
  if (Math.hypot(hanLintas.position.x - xPre, hanLintas.position.z - zPre) < 0.08 && !resH.sampai) stuckHanPasar += 1;
  if (resH.sampai) {
    if (idxHLP + 1 < ruteHansipLintasPasar.length) idxHLP += 1;
    else { sampaiSeberangPasar = true; break; }
  }
}
if (!sampaiSeberangPasar || stuckHanPasar > 1) {
  throw new Error('Hansip masih bingung/macet saat melintasi Pasar: ' + JSON.stringify({ sampaiSeberangPasar, stuckHanPasar, pos: hanLintas.position }));
}

// 11) Uji Traffic AI, 8 Aset Jalan/Alam Baru, Lampu Lalu Lintas (merah/oranye/hijau), Hindar NPC Halus, Tabrakan Terpental, Medis & Polisi TKP Laka
vm.runInContext(fs.readFileSync('sistem/traffic.js', 'utf8') + ';this.TR={ATURAN_TRAFFIC,STATUS_SIMPANG_LALU_LINTAS,DAFTAR_KENDARAAN_TRAFFIC_AI,DAFTAR_LAPORAN_LAKA_POLISI,inisialisasiTrafficAI,perbaruiTrafficAI,perbaruiSiklusLampuLaluLintas,aturFaseLampuTrafficManual,statusLampuUntukKendaraan,hitungHindarPejalanKakiHalus,catatKecelakaanLaluLintas,tanganiTabrakPemotor,tandaiMotorCurianPemilikLaka,ambilRingkasanTrafficAI,bersihkanTrafficAI}', ctx);
const propertiTrafficWajib = ['lampuLaluLintas', 'zebraCross', 'pembatasJalan', 'trotoarJalan', 'jembatanPenyeberangan', 'tanamanJalan', 'pohonJalan', 'bungaLiar'];
for (const nmP of propertiTrafficWajib) {
  if (!vm.runInContext(`typeof DAFTAR_PROPERTI["${nmP}"] === "function"`, ctx)) {
    throw new Error('Properti lalu lintas/alam belum terdaftar: ' + nmP);
  }
  const oUjiP = ctx.buatProperti(nmP, THREE, null, {});
  if (!oUjiP || !oUjiP.children.length) throw new Error('Mesh properti gagal dibuat: ' + nmP);
}
if (ctx.J.JENIS_JALAN.raya.lebar < 10.0 || ctx.J.JENIS_JALAN.tol.lebar < 20.0) {
  throw new Error('Pelebaran jalan 2 jalur belum diterapkan pada JENIS_JALAN');
}
if (!html.includes('id="panelLaluLintas"') || !html.includes('id="logLakaPolisi"')) {
  throw new Error('Menu UI Lalu Lintas & Laka belum terpasang di index.html');
}
// 11a-pre. Verifikasi orientasi rambu/zebra cross, JPO melintang Z tangga di trotoar, & rute jalan NPC di trotoar pinggir jalan
const jpoUjiOrient = ctx.buatProperti('jembatanPenyeberangan', THREE, null, { x: 64, y: 0.18, z: -8, bentang: 14.8, tinggi: 4.95, lebar: 2.3, putarY: 0 });
const jpoZMin = Math.min(...jpoUjiOrient.children.map(ch => (ch.position ? ch.position.z : 0) - ((ch.scale && ch.scale.z) || 1) * 0.5));
const jpoZMax = Math.max(...jpoUjiOrient.children.map(ch => (ch.position ? ch.position.z : 0) + ((ch.scale && ch.scale.z) || 1) * 0.5));
if (jpoZMax - jpoZMin < 14.0) {
  throw new Error('JPO harus membentang di sumbu Z melintasi jalan raya Timur-Barat, bukan sejajar jalan: spanZ=' + (jpoZMax - jpoZMin));
}
const anakJpoRendahDiAspal = jpoUjiOrient.children.some(ch => ch && ch.position && ch.position.y < 4.5 && Math.abs(ch.position.z) < 5.3);
if (anakJpoRendahDiAspal) {
  throw new Error('Kolom atau tangga JPO masih jatuh ke dalam badan jalan aspal!');
}
const zebraPasarUji = ctx.buatProperti('zebraCross', THREE, null, { x: 40, y: 0.22, z: -8, lebarJalan: 10.4, panjang: 2.6, putarY: 0 });
const adaRambuDiTengahJalan = zebraPasarUji.children.some(ch => ch && ch.position && ch.position.y > 1.5 && Math.abs(ch.position.z) < 5.5);
if (adaRambuDiTengahJalan) {
  throw new Error('Rambu zebra cross masih berada di dalam area badan aspal jalan!');
}
const rutePedPasarKeBarber = ctx.AI.buatRuteAI({ x: 40, z: -16 }, 'barbershop', 0);
const titikJalanPed = rutePedPasarKeBarber.filter(t => t.x >= 40 && t.x <= 84 && t.z >= -15.6);
if (titikJalanPed.length < 2 || titikJalanPed.some(t => Math.abs(t.z - (-8)) < 5.2)) {
  throw new Error('NPC pejalan kaki masih dirutekan di tengah jalan raya, harus di trotoar pinggir jalan: ' + JSON.stringify(titikJalanPed));
}
const rutePedWarungKeSupermarket = ctx.AI.buatRuteAI({ x: -50, z: -29 }, 'supermarket', 0);
const tengahJalanWarungSup = rutePedWarungKeSupermarket.filter(t => t.x > -40 && t.x < 120 && Math.abs(t.z - (-8)) < 5.2);
if (tengahJalanWarungSup.length) {
  throw new Error('Rute jalan NPC masih melewati tengah jalan aspal: ' + JSON.stringify(tengahJalanWarungSup));
}
const simpulPertigaanBarberSuper = ctx.JL_DATA.temukanPersimpanganJalanBesar().find(s => Math.abs(s.x - 105) < 2 && Math.abs(s.z - (-8)) < 2);
if (!simpulPertigaanBarberSuper || !simpulPertigaanBarberSuper.utara || simpulPertigaanBarberSuper.selatan || !simpulPertigaanBarberSuper.barat || !simpulPertigaanBarberSuper.timur) {
  throw new Error('Deteksi lengan pertigaan Barbershop-Supermarket (105, -8) tidak akurat: ' + JSON.stringify(simpulPertigaanBarberSuper));
}
// 11a. Siklus lampu lalu lintas merah, oranye, hijau & kepatuhan sensor kendaraan
ctx.TR.inisialisasiTrafficAI(THREE, null, { tinggiPermukaan: () => 0.2 });
if (ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.length < 4) {
  throw new Error('Fleet kendaraan NPC Traffic AI belum terinisialisasi');
}
const punyaMobilTraffic = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.some(k => k.jenis === 'mobil' && k.pengemudi);
const punyaMotorTraffic = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.some(k => (k.jenis === 'motor' || k.jenis === 'skuter') && k.pengemudi);
if (!punyaMobilTraffic || !punyaMotorTraffic) {
  throw new Error('Fleet Traffic AI harus mencakup mobil dan motor/skuter lengkap dengan pengemudi NPC');
}
ctx.TR.aturFaseLampuTrafficManual('simpang_pusat', 'barat_timur', 'merah');
const cekMerah = ctx.TR.statusLampuUntukKendaraan(-10.0, -5.1, 1, 0);
if (cekMerah.lampu !== 'merah' || !cekMerah.harusBerhenti) {
  throw new Error('AI kendaraan gagal berhenti saat lampu lalu lintas MERAH: ' + JSON.stringify(cekMerah));
}
ctx.TR.aturFaseLampuTrafficManual('simpang_pusat', 'barat_timur', 'oranye');
const cekOranye = ctx.TR.statusLampuUntukKendaraan(-12.0, -5.1, 1, 0);
if (cekOranye.lampu !== 'oranye') {
  throw new Error('AI kendaraan gagal membaca fase ORANYE: ' + JSON.stringify(cekOranye));
}
ctx.TR.aturFaseLampuTrafficManual('simpang_pusat', 'barat_timur', 'hijau');
const cekHijau = ctx.TR.statusLampuUntukKendaraan(-10.0, -5.1, 1, 0);
if (cekHijau.lampu !== 'hijau' || cekHijau.harusBerhenti) {
  throw new Error('AI kendaraan masih berhenti saat lampu HIJAU: ' + JSON.stringify(cekHijau));
}
ctx.TR.aturFaseLampuTrafficManual('simpang_pusat', null, 'otomatis');

// 11b. Jalankan simulasi Traffic AI mobil & motor tanpa stuck selama beberapa langkah + uji tabrakan terpental
const kendAI0 = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI[0];
const posAwalAI0 = { x: kendAI0.kendaraan.position.x, z: kendAI0.kendaraan.position.z };
for (let tf = 0; tf < 45; tf++) {
  waktuUjiSerang += 0.1;
  ctx.TR.perbaruiTrafficAI(0.1, { pijakanDasar: () => 0.2, kolisiAktif: false, waktu: waktuUjiSerang });
}
const gerakAI0 = Math.hypot(kendAI0.kendaraan.position.x - posAwalAI0.x, kendAI0.kendaraan.position.z - posAwalAI0.z);
if (gerakAI0 < 1.5) {
  throw new Error('Kendaraan Traffic AI macet/tidak bergerak pada jalan 2 jalur: gerak=' + gerakAI0.toFixed(2));
}
// Uji pantulan tabrakan kendaraan vs kendaraan (terpental & motor jatuh lalu pulih tanpa stuck)
const mobilTabrakA = ctx.buatProperti('mobilParkir', THREE, null, { x: 40, y: 0.2, z: -5.1, putarY: Math.PI / 2 });
const motorKorbanB = ctx.buatProperti('motorParkir', THREE, null, { x: 44.2, y: 0.2, z: -5.1, putarY: Math.PI / 2 });
ctx.daftarkanKendaraanPeta(mobilTabrakA, null);
ctx.daftarkanKendaraanPeta(motorKorbanB, null);
const resTabrakTraffic = ctx.KL.gerakMobilDenganKolisi3D({
  x: 40, y: 0.2, z: -5.1, nx: 41.3, nz: -5.1, rotY: Math.PI / 2,
  lebar: 1.96, panjang: 4.30, tinggi: 1.54, kecepatan: 14.0, pijakanDasar: () => 0.2,
  konteks: { abaikanKendaraan: mobilTabrakA, abaikan2D: true, waktu: waktuUjiSerang }
});
const dinMotorB = motorKorbanB.userData && motorKorbanB.userData.dinamika;
if (!resTabrakTraffic.terbentur || !resTabrakTraffic.daftarTumbukan.length || !dinMotorB || Math.hypot(dinMotorB.vx || 0, dinMotorB.vz || 0) < 2.0 || !dinMotorB.sedangJatuh) {
  throw new Error('Tabrakan kendaraan belum menghasilkan pantulan realistis & motor terjatuh: ' + JSON.stringify({ terbentur: resTabrakTraffic.terbentur, dinMotorB }));
}

// 11c. Uji hindar pejalan kaki antar-NPC yang berbelok mulus
const npcJalanA = ctx.buatKarakter(THREE, ctx.T[0]);
npcJalanA.position.set(20, 0.2, -14.2);
const npcPenghalangB = ctx.buatKarakter(THREE, ctx.T[1]);
npcPenghalangB.position.set(20.1, 0.2, -12.8);
const sudutMentah = 0; // lurus ke +Z
const sudutHalus = ctx.TR.hitungHindarPejalanKakiHalus(npcJalanA, sudutMentah, 0.1, { aktor: [npcJalanA, npcPenghalangB] });
if (Math.abs(sudutHalus - sudutMentah) < 0.35) {
  throw new Error('AI hindar pejalan kaki gagal berbelok mulus menjauhi NPC di depan: sudutHalus=' + sudutHalus);
}

// 11d. Uji kendaraan menabrak NPC -> terpental terluka/pingsan -> Tim Medis jemput -> Polisi ke TKP catat kejadian lalu pulang Kantor Polisi
const npcKorbanLaka = ctx.buatKarakter(THREE, ctx.T[4]);
npcKorbanLaka.scale.setScalar(0.72);
npcKorbanLaka.position.set(52, 0.2, -5.1);
const stKorbanLaka = ctx.PTG.daftarkanTargetPertarungan(npcKorbanLaka, { id: 'uji_korban_laka', nama: 'Warga Korban Laka' });
const posSebelumLaka = { x: npcKorbanLaka.position.x, z: npcKorbanLaka.position.z };
for (const oldT of ctx.PTG.DAFTAR_TARGET_PERTARUNGAN) {
  if (oldT !== stKorbanLaka && (oldT.status === 'pingsan' || oldT.status === 'tewas')) oldT.sudahPanggilMedis = true;
}
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;
Object.assign(unitPolUji, cadUnitTes);
const polLaka = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
polLaka.scale.setScalar(0.72);
polLaka.position.set(139.2, 0.1, -183.4);
const mobLakaPol = ctx.buatProperti('mobilPolisi', THREE, null, { x: 151.5, y: 0.1, z: -166.5 });
unitPolUji.polisi = polLaka;
unitPolUji.penjahat = ctx.buatKarakter(THREE, dtPenjahatUji);
unitPolUji.penjahat.position.set(64, 0.1, -48);
unitPolUji.mobilPolisi = mobLakaPol;
unitPolUji.fasePol = 'siaga';
unitPolUji.faseJah = 'patroli';
unitPolUji.misiLaka = null;
const laporanLakaUji = ctx.TR.catatKecelakaanLaluLintas(mobilTabrakA, stKorbanLaka, 14.5);
if (!laporanLakaUji || !stKorbanLaka.sumberLaka || Math.hypot(stKorbanLaka.vx || 0, stKorbanLaka.vz || 0) < 5.0 || (stKorbanLaka.status !== 'pingsan' && stKorbanLaka.status !== 'tewas' && stKorbanLaka.status !== 'terjatuh')) {
  throw new Error('Kecelakaan kendaraan menabrak NPC gagal mementalkan / melukai korban: ' + JSON.stringify({ laporanLakaUji, stKorbanLaka }));
}
let medisSambutLaka = false, polisiCatatTkp = false, polisiPulangKantor = false;
for (let lk = 0; lk < 580; lk++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { aktor: [npcKorbanLaka], pijakanDasar: () => 0.2, waktu: waktuUjiSerang });
  ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.2, aktor: [npcKorbanLaka], waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.2, aktor: [npcKorbanLaka], kolisi3D: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: polLaka.position.x, z: polLaka.position.z }, waktuUjiSerang);
  ctx.TR.perbaruiTrafficAI(0.1, { pijakanDasar: () => 0.2, kolisiAktif: false, waktu: waktuUjiSerang });
  if (unitMedSungai.misi && unitMedSungai.misi.target === stKorbanLaka) medisSambutLaka = true;
  if (unitPolUji.fasePol === 'catat_kejadian_laka') polisiCatatTkp = true;
  if (polisiCatatTkp && laporanLakaUji.selesaiDicatat && unitPolUji.fasePol === 'siaga') {
    polisiPulangKantor = true;
    break;
  }
}
const fasePolAkhirUji = unitPolUji.fasePol;
const posPolAkhirUji = { x: mobLakaPol.position.x, z: mobLakaPol.position.z };
const korbanTerpentalJarak = Math.hypot(npcKorbanLaka.position.x - posSebelumLaka.x, npcKorbanLaka.position.z - posSebelumLaka.z);
const idxLK = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stKorbanLaka);
if (idxLK >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxLK, 1);
Object.assign(unitPolUji, cadUnitTes);
if (korbanTerpentalJarak < 1.2 || !medisSambutLaka || !polisiCatatTkp || !laporanLakaUji.selesaiDicatat || !polisiPulangKantor) {
  throw new Error('Alur kecelakaan NPC -> terpental -> Medis -> Polisi TKP catat -> pulang kantor belum lengkap: ' + JSON.stringify({
    korbanTerpentalJarak, medisSambutLaka, polisiCatatTkp, selesaiDicatat: laporanLakaUji.selesaiDicatat, polisiPulangKantor,
    fasePolAkhirUji, posPolAkhirUji, statusKorban: stKorbanLaka.status, statusPolisiLaporan: laporanLakaUji.statusPolisi
  }));
}
ctx.TR.bersihkanTrafficAI();

// 11e. Uji pengendara motor NPC tertabrak mobil tidak sengaja -> motor & pengendara jatuh -> Medis rawat sembuh -> Polisi amankan kendaraan kecelakaan di Kantor Polisi -> pengendara sembuh ambil motor & kembali beraktifitas
ctx.TR.inisialisasiTrafficAI(THREE, null, { tinggiPermukaan: () => 0.2 });
const entriMotorUji = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k.jenis === 'motor' && k.pengemudi);
if (!entriMotorUji) throw new Error('Armada Traffic AI belum memiliki unit motor ber-pengemudi');
entriMotorUji.kendaraan.position.set(60, 0.2, -5.1);
for (const oldT of ctx.PTG.DAFTAR_TARGET_PERTARUNGAN) {
  if (oldT.karakter !== entriMotorUji.pengemudi && (oldT.status === 'pingsan' || oldT.status === 'tewas')) oldT.sudahPanggilMedis = true;
}
unitMedSungai.ambulan = ctx.buatProperti('mobilAmbulan', THREE, null, { x: 139, y: 0.1, z: -82, putarY: Math.PI / 2 });
unitMedSungai.tandu = ctx.buatProperti('tanduMedis', THREE, null, { x: 154.2, y: 0.1, z: -103.6 });
unitMedSungai.blankar = ctx.buatProperti('blankar', THREE, null, { x: 146.8, y: 0.1, z: -105.2 });
unitMedSungai.supir = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Supir Ambulan'));
unitMedSungai.supir.scale.setScalar(0.72);
unitMedSungai.supir.position.set(unitMedSungai.posKursiStandbySupir.x, unitMedSungai.posKursiStandbySupir.y, unitMedSungai.posKursiStandbySupir.z);
ctx.DK.aturPenghuniTempatDuduk('rs_kursi_standby', unitMedSungai.supir, 0);
unitMedSungai.dokter = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Dokter'));
unitMedSungai.dokter.scale.setScalar(0.72);
unitMedSungai.dokter.position.set(unitMedSungai.posDokterAwal.x, unitMedSungai.posDokterAwal.y, unitMedSungai.posDokterAwal.z);
unitMedSungai.perawat = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Perawat'));
unitMedSungai.perawat.scale.setScalar(0.72);
unitMedSungai.perawat.position.set(unitMedSungai.posPerawatAwal.x, unitMedSungai.posPerawatAwal.y, unitMedSungai.posPerawatAwal.z);
unitMedSungai.resepsionis = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Resepsionis'));
unitMedSungai.resepsionis.scale.setScalar(0.72);
unitMedSungai.resepsionis.position.set(unitMedSungai.posResepsionis.x, unitMedSungai.posResepsionis.y, unitMedSungai.posResepsionis.z);
unitMedSungai.timMedis = [0, 1, 2].map((idxTM) => {
  const tm = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tim Medis'));
  const pt = unitMedSungai.posRuangTimMedis[idxTM] || unitMedSungai.posRuangTimMedis[0];
  tm.scale.setScalar(0.72);
  tm.position.set(pt.x, pt.y, pt.z);
  return tm;
});
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;

Object.assign(unitPolUji, cadUnitTes);
const polImpound = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
polImpound.scale.setScalar(0.72);
polImpound.position.set(139.2, 0.1, -183.4);
const mobImpound = ctx.buatProperti('mobilPolisi', THREE, null, { x: 151.5, y: 0.1, z: -166.5 });
unitPolUji.polisi = polImpound;
unitPolUji.penjahat = ctx.buatKarakter(THREE, dtPenjahatUji);
unitPolUji.penjahat.position.set(64, 0.1, -48);
unitPolUji.mobilPolisi = mobImpound;
unitPolUji.fasePol = 'siaga';
unitPolUji.faseJah = 'patroli';
unitPolUji.misiLaka = null;
unitPolUji.motorLakaDiamankan = null;
unitPolUji.laporanMotorLaka = null;

const lapPemotorUji = ctx.TR.tanganiTabrakPemotor(mobilTabrakA, entriMotorUji, 13.5);
const stPemotorUji = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === entriMotorUji.pengemudi);
if (!lapPemotorUji || entriMotorUji.status !== 'jatuh_tertabrak' || !entriMotorUji.kendaraan.userData.dinamika.sedangJatuh || !stPemotorUji || stPemotorUji.status !== 'pingsan') {
  throw new Error('Pemotor/motor gagal jatuh dan pingsan saat tertabrak mobil: ' + JSON.stringify({ statusEntri: entriMotorUji.status, statusTarget: stPemotorUji && stPemotorUji.status }));
}
let pemotorDitanganiMedis = false, pemotorSembuhRS = false, motorDiamankanPolisi = false, pemotorAmbilKePolisi = false, pemotorKembaliBerkendara = false;
for (let pm = 0; pm < 2000; pm++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { aktor: [entriMotorUji.pengemudi], pijakanDasar: () => 0.1, waktu: waktuUjiSerang });
  ctx.MD.perbaruiMedis(0.1, { pijakanDasar: () => 0.1, aktor: [entriMotorUji.pengemudi], waktu: waktuUjiSerang });
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [entriMotorUji.pengemudi], kolisi3D: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: entriMotorUji.pengemudi.position.x, z: entriMotorUji.pengemudi.position.z }, waktuUjiSerang);
  ctx.TR.perbaruiTrafficAI(0.1, { pijakanDasar: () => 0.1, kolisiAktif: false, aktor: [entriMotorUji.pengemudi], waktu: waktuUjiSerang });
  if (unitMedSungai.misi && unitMedSungai.misi.target === stPemotorUji) pemotorDitanganiMedis = true;
  if (stPemotorUji.status === 'sehat') pemotorSembuhRS = true;
  if (entriMotorUji.status === 'diamankan_polisi' && entriMotorUji.kendaraan.userData.kendaraanKecelakaan && lapPemotorUji.kendaraanDiamankan && entriMotorUji.kendaraan.position.z < -150) {
    motorDiamankanPolisi = true;
  }
  if (entriMotorUji.status === 'menuju_kantor_polisi' || entriMotorUji.status === 'naik_motor_kembali') pemotorAmbilKePolisi = true;
  if (pemotorAmbilKePolisi && entriMotorUji.status === 'berkendara' && lapPemotorUji.kendaraanDiambilPemilik && !entriMotorUji.kendaraan.userData.kendaraanKecelakaan) {
    pemotorKembaliBerkendara = true;
    break;
  }
}
const faseMedisAkhir = unitMedSungai.misi ? unitMedSungai.misi.fase : null;
const posAmbAkhir = unitMedSungai.ambulan ? { x: unitMedSungai.ambulan.position.x, z: unitMedSungai.ambulan.position.z } : null;
const targetMedisAkhirId = unitMedSungai.misi && unitMedSungai.misi.target ? unitMedSungai.misi.target.id : null;
const idxPM = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stPemotorUji);
if (idxPM >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxPM, 1);
Object.assign(unitMedSungai, cadUnitMedRSBebas);
Object.assign(unitPolUji, cadUnitTes);
if (!pemotorDitanganiMedis || !pemotorSembuhRS || !motorDiamankanPolisi || !pemotorAmbilKePolisi || !pemotorKembaliBerkendara) {
  throw new Error('Alur pemotor tertabrak -> medis -> polisi amankan motor -> sembuh ambil motor ke kantor polisi -> aktif lagi gagal: ' + JSON.stringify({
    pemotorDitanganiMedis, pemotorSembuhRS, motorDiamankanPolisi, pemotorAmbilKePolisi, pemotorKembaliBerkendara,
    statusEntri: entriMotorUji.status, statusTarget: stPemotorUji.status, statusPol: unitPolUji.fasePol,
    faseMedisAkhir, posAmbAkhir, targetMedisAkhirId,
    posMotor: entriMotorUji.kendaraan.position, posRider: entriMotorUji.pengemudi.position
  }));
}
ctx.TR.bersihkanTrafficAI();

// 12) Uji Perbaikan Bug (Hansip curian tertabrak & Polisi keluar RS) + Polisi Lalu Lintas & Carrier + 2 Hansip Jemput Motor
// 12a. Hansip mengejar kendaraan curian saat kendaraan curian bergeser tertabrak kendaraan lain -> tidak lari di tempat
const hanBug = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hanBug.scale.setScalar(0.72);
hanBug.position.set(20, 0.2, -14);
const mobilCurianGeser = ctx.buatProperti('mobilParkir', THREE, null, { x: 42, y: 0.2, z: -5.1 });
mobilCurianGeser.userData.sedangHilangCurian = true;
mobilCurianGeser.userData.posisiAsalCurian = { x: 122, y: 0.1, z: -18, rotY: 0 };
const unitHanBug = ctx.AI.daftarkanHansipAI({
  id: 'hansip_uji_geser',
  peranPos: 'utama',
  hansip: hanBug,
  posStandby: { x: -108.85, y: 0.61, z: -61.88, rotY: 0 }
});
unitHanBug.fase = 'menuju_kendaraan';
unitHanBug.kendaraanTarget = mobilCurianGeser;
unitHanBug.ruteJalan = [{ x: 42, z: -5.1 }];
unitHanBug.idxRute = 0;
Object.assign(unitPolUji, cadUnitTes);
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.penjahat = ctx.buatKarakter(THREE, dtPenjahatUji);
unitPolUji.fasePol = 'siaga';
unitPolUji.faseJah = 'penjara';
let hansipNaikSetelahGeser = false, hansipSelesaiKembaliCurian = false;
for (let hb = 0; hb < 450; hb++) {
  waktuUjiSerang += 0.1;
  if (hb === 10) {
    // Simulasikan kendaraan curian tertabrak lalu lintas & terpental miring sejauh 12m ke depan!
    mobilCurianGeser.position.set(54, 0.2, -5.1);
    mobilCurianGeser.rotation.z = 0.45;
  }
  ctx.AI.perbaruiSemuaAI(0.1, {
    pijakanDasar: () => 0.2,
    aktor: [hanBug],
    kolisi3D: false,
    daftarKendaraan: [mobilCurianGeser],
    waktu: waktuUjiSerang
  });
  if (unitHanBug.fase === 'naik_kendaraan' || unitHanBug.fase === 'kembali_parkir') hansipNaikSetelahGeser = true;
  if (hansipNaikSetelahGeser && !mobilCurianGeser.userData.sedangHilangCurian) {
    hansipSelesaiKembaliCurian = true;
    break;
  }
}
const idxHanBug = ctx.AI.DAFTAR_HANSIP_AI.indexOf(unitHanBug);
if (idxHanBug >= 0) ctx.AI.DAFTAR_HANSIP_AI.splice(idxHanBug, 1);
if (!hansipNaikSetelahGeser || !hansipSelesaiKembaliCurian) {
  throw new Error('Hansip masih jalan di tempat saat kendaraan curian tertabrak & bergeser: ' + JSON.stringify({
    hansipNaikSetelahGeser, hansipSelesaiKembaliCurian, fase: unitHanBug.fase, posH: hanBug.position, posM: mobilCurianGeser.position
  }));
}

// 12b. Polisi baru sembuh di dekat Resepsionis RS -> berjalan keluar pintu depan RS tanpa mondar-mandir
const polRS = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
polRS.scale.setScalar(0.72);
polRS.position.set(148.0, 0.1, -104.2); // di dalam lobi Resepsionis RS!
const stPolRS = ctx.PTG.daftarkanTargetPertarungan(polRS, { id: 'uji_pol_rs', nama: 'Polisi RS' });
stPolRS.status = 'sembuh_pulang';
stPolRS.asalDunia = { x: 139.2, y: 0.1, z: -183.4, rotY: 0 };
stPolRS.asalLokal = { x: -5.8, y: 0.1, z: -0.4, rotY: 0 };
stPolRS.jalurPulang = [
  { x: 150.0, z: -98.5 },
  { x: 150.0, z: -94.2 },
  { x: 150.0, z: -90.5 },
  { x: 150.0, z: -76.5 }
];
stPolRS.indeksPulang = 0;
let polKeluarPintuRS = false;
for (let pr = 0; pr < 220; pr++) {
  waktuUjiSerang += 0.1;
  ctx.PTG.perbaruiPertarungan(0.1, { aktor: [polRS], pijakanDasar: () => 0.1, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: polRS.position.x, z: polRS.position.z }, waktuUjiSerang);
  if (polRS.position.z >= -82.0 && stPolRS.status === 'sehat') {
    polKeluarPintuRS = true;
    break;
  }
}
const idxPolRS = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stPolRS);
if (idxPolRS >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxPolRS, 1);
if (!polKeluarPintuRS) {
  throw new Error('Polisi masih kebingungan/mondar-mandir di Resepsionis RS saat sembuh: ' + JSON.stringify({
    posPolRS: polRS.position, status: stPolRS.status, indeksPulang: stPolRS.indeksPulang
  }));
}

// 12c. Role Polisi Lalu Lintas + mobilPolisiLaluLintas (angkut kendaraan kecelakaan di bak carrier -> Kantor Polisi)
const karPolantas = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi Lalu Lintas'));
if (!karPolantas) throw new Error('Karakter karakter/polisi_lalulintas.js belum terdaftar di DAFTAR_TOKOH');
const rolePolantas = ctx.RL.ambilRoleKarakter('Polisi Lalu Lintas');
const batasPolantas = ctx.CT.ambilBatasanKewenangan('polisi_lalulintas');
if (!rolePolantas || rolePolantas.idRole !== 'polisi_lalulintas' || !batasPolantas || !batasPolantas.berwenang.includes('angkut_kendaraan_kecelakaan')) {
  throw new Error('Role atau constraints polisi_lalulintas belum terdaftar lengkap');
}
const carrierPolantas = ctx.buatProperti('mobilPolisiLaluLintas', THREE, null, { x: 139.5, y: 0.1, z: -166.5 });
if (!carrierPolantas || !carrierPolantas.userData.mobilPolisiLaluLintas || typeof carrierPolantas.userData.mobilPolisiLaluLintas.aturRampAngkut !== 'function') {
  throw new Error('Properti mobilPolisiLaluLintas atau ramp angkut gagal dibuat');
}
// Verifikasi ramp hidrolik 2-lipat (bi-fold) realistis & file animasi/angkut_kendaraan.js + pencatatan UI
const mpInfoUji = carrierPolantas.userData.mobilPolisiLaluLintas;
if (!mpInfoUji.rampUjung || !mpInfoUji.titikKakiRamp) {
  throw new Error('mobilPolisiLaluLintas belum memiliki ramp bi-fold (rampUjung & titikKakiRamp)');
}
mpInfoUji.aturRampAngkut(1);
if (!(mpInfoUji.rampEngsel.rotation.x < -1.8) || Math.abs(mpInfoUji.rampUjung.rotation.x) > 0.01) {
  throw new Error('Arah/lipatan ramp hidrolik mobilPolisiLaluLintas tidak mengarah melandai ke belakang aspal');
}
mpInfoUji.aturRampAngkut(0);
for (const nmAnimAngkut of ['angkat_kendaraan', 'dorong_naik_ramp', 'ikat_kendaraan', 'turunkan_ramp']) {
  if (typeof ctx.DA[nmAnimAngkut] !== 'function') {
    throw new Error('Animasi pengangkutan realistis belum terdaftar di DAFTAR_ANIMASI: ' + nmAnimAngkut);
  }
}
if (!html.includes('animasi/angkut_kendaraan.js') || !html.includes('modulPolantasUi')) {
  throw new Error('index.html belum memuat animasi/angkut_kendaraan.js atau panel daftar modul Polantas di UI');
}
karPolantas.scale.setScalar(0.72);
karPolantas.position.set(142.4, 0.1, -183.4);
ctx.PL.bersihkanPolisiLaluLintas();
const unitPolantasUji = ctx.PL.daftarkanPolisiLaluLintas({
  id: 'polantas_uji',
  polisi: karPolantas,
  mobilCarrier: carrierPolantas,
  posKantorStandby: { x: 142.4, y: 0.1, z: -183.4, rotY: 0 },
  posMobilAwal: { x: 139.5, y: 0.1, z: -166.5, rotY: 0 }
});
ctx.TR.inisialisasiTrafficAI(THREE, null, { tinggiPermukaan: () => 0.1 });
const entriMotorPolantas = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k.jenis === 'motor' && k.pengemudi);
entriMotorPolantas.kendaraan.position.set(42, 0.1, -5.1);
unitMedSungai.misi = null;
unitMedSungai.antrean.length = 0;
Object.assign(unitPolUji, cadUnitTes);
const lapPolantas = ctx.TR.tanganiTabrakPemotor(mobilTabrakA, entriMotorPolantas, 14.0);
let polantasCatatTKP = false, polantasMuatFlatbed = false, carrierBawaKeKantor = false, polantasImpoundSelesai = false;
let ruteKeluarLangsungDicek = false, rutePulangLangsungDicek = false;
let animAngkatTerpicu = false, animDorongTerpicu = false, animIkatTerpicu = false, animTurunTerpicu = false;
let maxLagKursiPolantas = 0;
for (let pt = 0; pt < 1400; pt++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [karPolantas], kolisi3D: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: karPolantas.position.x, z: karPolantas.position.z }, waktuUjiSerang);
  if (unitPolantasUji.fase === 'lari_ke_mobil' && !ruteKeluarLangsungDicek && unitPolantasUji.rute.length) {
    ruteKeluarLangsungDicek = true;
    const adaDetourJauh = unitPolantasUji.rute.some(w => w && w.x >= 158);
    if (adaDetourJauh) {
      throw new Error('Jalur Polantas keluar ke mobil masih memutar jauh ke jalan raya: ' + JSON.stringify(unitPolantasUji.rute));
    }
  }
  if (unitPolantasUji.fase === 'menuju_tkp' || unitPolantasUji.fase === 'bawa_kendaraan_ke_kantor') {
    const ks = carrierPolantas.userData.kendaraan.kursiSupir;
    const ryC = carrierPolantas.rotation.y || 0;
    const wxK = carrierPolantas.position.x + Math.sin(ryC) * ks.z + Math.cos(ryC) * ks.x;
    const wzK = carrierPolantas.position.z + Math.cos(ryC) * ks.z - Math.sin(ryC) * ks.x;
    const lagK = Math.hypot(karPolantas.position.x - wxK, karPolantas.position.z - wzK);
    if (lagK > maxLagKursiPolantas) maxLagKursiPolantas = lagK;
  }
  if (unitPolantasUji.fase === 'catat_tkp') polantasCatatTKP = true;
  if (karPolantas.userData.animasiAktifPolantas === 'angkat_kendaraan') animAngkatTerpicu = true;
  if (karPolantas.userData.animasiAktifPolantas === 'dorong_naik_ramp') animDorongTerpicu = true;
  if (karPolantas.userData.animasiAktifPolantas === 'ikat_kendaraan') animIkatTerpicu = true;
  if (karPolantas.userData.animasiAktifPolantas === 'turunkan_ramp') animTurunTerpicu = true;
  if (unitPolantasUji.fase === 'bawa_kendaraan_ke_kantor' && unitPolantasUji.kendaraanDiangkut === entriMotorPolantas.kendaraan) {
    polantasMuatFlatbed = true;
    // Pastikan motor terangkut ikut menumpang di atas bak flatbed carrier!
    const distFlatbed = Math.hypot(
      entriMotorPolantas.kendaraan.position.x - carrierPolantas.position.x,
      entriMotorPolantas.kendaraan.position.z - carrierPolantas.position.z
    );
    if (distFlatbed > 2.2) throw new Error('Motor laka tidak berada di atas bak mobilPolisiLaluLintas: dist=' + distFlatbed);
    if (carrierPolantas.position.z < -80) carrierBawaKeKantor = true;
  }
  if (polantasMuatFlatbed && lapPolantas.kendaraanDiamankan && entriMotorPolantas.status === 'diamankan_polisi' && entriMotorPolantas.kendaraan.position.z < -160) {
    polantasImpoundSelesai = true;
    if (unitPolantasUji.rutePulangMeja && unitPolantasUji.rutePulangMeja.length) {
      rutePulangLangsungDicek = !unitPolantasUji.rutePulangMeja.some(w => w && w.x >= 158);
    }
    break;
  }
}
const stMotPolantas = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t.karakter === entriMotorPolantas.pengemudi);
if (stMotPolantas) {
  const idxMP = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stMotPolantas);
  if (idxMP >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxMP, 1);
}
ctx.PL.bersihkanPolisiLaluLintas();
ctx.TR.bersihkanTrafficAI();
if (!polantasCatatTKP || !polantasMuatFlatbed || !polantasImpoundSelesai || !ruteKeluarLangsungDicek || !rutePulangLangsungDicek || maxLagKursiPolantas > 0.05 || !animAngkatTerpicu || !animDorongTerpicu || !animIkatTerpicu || !animTurunTerpicu) {
  throw new Error('Alur Polisi Lalu Lintas carrier mobilPolisiLaluLintas gagal mengangkut kendaraan laka: ' + JSON.stringify({
    polantasCatatTKP, polantasMuatFlatbed, carrierBawaKeKantor, polantasImpoundSelesai,
    ruteKeluarLangsungDicek, rutePulangLangsungDicek, maxLagKursiPolantas,
    animAngkatTerpicu, animDorongTerpicu, animIkatTerpicu, animTurunTerpicu,
    fase: unitPolantasUji.fase, totalDiangkut: unitPolantasUji.totalKendaraanDiangkut,
    posMotorAkhir: entriMotorPolantas.kendaraan.position
  }));
}

// 12d. 2 Hansip + Motor Hansip Standby Pos Ronda -> Rekan jemput Hansip berjalan kaki di jalan lalu berboncengan ke Pos Ronda
ctx.AI.bersihkanHansipAI();
const dtHanUji = ctx.T.find(tk => tk.nama === 'Hansip');
const hanUtama = ctx.buatKarakter(THREE, dtHanUji);
hanUtama.scale.setScalar(0.72);
hanUtama.position.set(16.0, 0.1, -14.0); // jauh dari Pos Ronda sedang jalan kaki pulang!
const hanPendamping = ctx.buatKarakter(THREE, dtHanUji);
hanPendamping.scale.setScalar(0.72);
hanPendamping.position.set(52.85, 0.61, 110.12);
const motorHanUji = ctx.buatProperti('motorHansip', THREE, null, { x: 58.4, y: 0.1, z: 113.8, putarY: Math.PI });
if (!motorHanUji || !motorHanUji.userData.motorHansip || !motorHanUji.userData.kendaraan.kursiPenumpang) {
  throw new Error('Properti motorHansip atau kursiPenumpang tandem gagal dibuat');
}
const kdHanUji = motorHanUji.userData.kendaraan;
if (!kdHanUji.titikPorosWheelie || !kdHanUji.suspensi || Math.abs(kdHanUji.kursiSupir.z - (-0.22)) > 0.05 || Math.abs(kdHanUji.kursiSupir.y - 0.57) > 0.05) {
  throw new Error('Proporsi & posisi duduk motorHansip tidak selaras dengan pose duduk_motor: ' + JSON.stringify({
    kursiSupir: kdHanUji.kursiSupir,
    kursiPenumpang: kdHanUji.kursiPenumpang,
    titikPorosWheelie: kdHanUji.titikPorosWheelie
  }));
}
const uHanUtama = ctx.AI.daftarkanHansipAI({
  id: 'hansip_pos_ronda',
  peranPos: 'utama',
  hansip: hanUtama,
  posStandby: { x: 55.15, y: 0.61, z: 110.12, rotY: 0 },
  posTanggaDepan: { x: 54.0, y: 0.1, z: 113.8 }
});
const uHanTeman = ctx.AI.daftarkanHansipAI({
  id: 'hansip_pendamping_pos_ronda',
  peranPos: 'pendamping',
  hansip: hanPendamping,
  motorHansip: motorHanUji,
  posMotorAwal: { x: 58.4, y: 0.1, z: 113.8, rotY: Math.PI },
  posStandby: { x: 52.85, y: 0.61, z: 110.12, rotY: 0 },
  posTanggaDepan: { x: 54.0, y: 0.1, z: 113.8 }
});
uHanUtama.fase = 'pulang_pos';
uHanUtama.ruteJalan = [{ x: 0.0, z: 135.0 }, { x: 54.0, z: 113.8 }];
uHanUtama.idxRute = 0;
let temanBerangkatJemput = false, bertemuNaikMotorBerdua = false, tibaDiPosBerdua = false;
for (let hm = 0; hm < 700; hm++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [hanUtama, hanPendamping], kolisi3D: false, waktu: waktuUjiSerang });
  if (uHanTeman.fase === 'jemput_berkendara') temanBerangkatJemput = true;
  if (uHanUtama.fase === 'bonceng_hansip' && uHanTeman.fase === 'antar_pulang_berdua') bertemuNaikMotorBerdua = true;
  if (bertemuNaikMotorBerdua && uHanUtama.fase === 'siaga' && uHanTeman.fase === 'siaga') {
    tibaDiPosBerdua = true;
    break;
  }
}
ctx.AI.bersihkanHansipAI();
if (!temanBerangkatJemput || !bertemuNaikMotorBerdua || !tibaDiPosBerdua) {
  throw new Error('2 Hansip jemput Motor Hansip di jalan gagal: ' + JSON.stringify({
    temanBerangkatJemput, bertemuNaikMotorBerdua, tibaDiPosBerdua,
    faseUtama: uHanUtama.fase, faseTeman: uHanTeman.fase,
    posUtama: hanUtama.position, posMotor: motorHanUji.position
  }));
}

// 12e. Uji Koordinasi Darurat Penuh 2 Hansip Naik Motor:
// 1) Darurat dimulai -> Keduanya langsung naik Motor Hansip dari Pos Ronda;
// 2) Hansip 1 bantu Polisi kejar Penjahat & Hansip 2 support berkendara motor;
// 3) Pengejaran selesai + ada curian -> Hansip 1 kembalikan kendaraan & Hansip 2 mengikuti dari belakang dengan motor -> lalu bonceng kembali ke Pos Ronda;
// 4) Hansip 1 kecelakaan -> Hansip 2 menemani ke RS -> sembuh lalu dibawa ke Pos Ronda / kembali membantu Polisi!
const hanU1 = ctx.buatKarakter(THREE, dtHanUji);
hanU1.scale.setScalar(0.72);
hanU1.position.set(55.15, 0.61, 110.12);
const hanU2 = ctx.buatKarakter(THREE, dtHanUji);
hanU2.scale.setScalar(0.72);
hanU2.position.set(52.85, 0.61, 110.12);
const motKoord = ctx.buatProperti('motorHansip', THREE, null, { x: 58.4, y: 0.1, z: 113.8, putarY: Math.PI });
const mobCurKoord = ctx.buatProperti('motorParkir', THREE, null, { x: 40.0, y: 0.1, z: -20.0 });
mobCurKoord.userData.sedangHilangCurian = false;
mobCurKoord.userData.posisiAsalCurian = { x: 105.0, y: 0.1, z: -20.0, rotY: 0 };
const uK1 = ctx.AI.daftarkanHansipAI({
  id: 'hansip_pos_ronda',
  peranPos: 'utama',
  hansip: hanU1,
  posStandby: { x: 55.15, y: 0.61, z: 110.12, rotY: 0 },
  posTanggaDepan: { x: 54.0, y: 0.1, z: 113.8 }
});
const uK2 = ctx.AI.daftarkanHansipAI({
  id: 'hansip_pendamping_pos_ronda',
  peranPos: 'pendamping',
  hansip: hanU2,
  motorHansip: motKoord,
  posMotorAwal: { x: 58.4, y: 0.1, z: 113.8, rotY: Math.PI },
  posStandby: { x: 52.85, y: 0.61, z: 110.12, rotY: 0 },
  posTanggaDepan: { x: 54.0, y: 0.1, z: 113.8 }
});
Object.assign(unitPolUji, cadUnitTes);
unitPolUji.polisi = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi'));
unitPolUji.polisi.scale.setScalar(0.72);
unitPolUji.polisi.position.set(139.2, 0.1, -183.4);
unitPolUji.penjahat = ctx.buatKarakter(THREE, dtPenjahatUji);
unitPolUji.penjahat.scale.setScalar(0.72);
unitPolUji.penjahat.position.set(42.0, 0.1, -14.0);
unitPolUji.fasePol = 'naik_ke_tkp';
unitPolUji.faseJah = 'kabur_hutan';
unitPolUji.mobilSudahDibawaHansip = true;

let berduaNaikMotorDarurat = false, han2SupportKejar = false, han1BantuKejar = false;
let han2KawalCurianBelakang = false, boncengPulangSetelahCurian = false, tibaPosSetelahCurian = false;

for (let k = 0; k < 1400; k++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, {
    pijakanDasar: () => 0.1,
    aktor: [hanU1, hanU2],
    daftarKendaraan: [mobCurKoord],
    kolisi3D: false,
    waktu: waktuUjiSerang
  });
  if (uK1.fase === 'darurat_bonceng' && uK2.fase === 'support_kejar') berduaNaikMotorDarurat = true;
  if (berduaNaikMotorDarurat && uK2.fase === 'support_kejar') han2SupportKejar = true;
  if (berduaNaikMotorDarurat && uK1.fase === 'bantu_kejar') {
    han1BantuKejar = true;
    // Simulasikan penjahat berhasil tertangkap & meninggalkan 1 kendaraan curian!
    if (!mobCurKoord.userData.sedangHilangCurian && unitPolUji.faseJah === 'kabur_hutan') {
      unitPolUji.fasePol = 'siaga';
      unitPolUji.faseJah = 'penjara';
      mobCurKoord.userData.sedangHilangCurian = true;
    }
  }
  if (uK2.fase === 'kawalan_kembali_curian' && ['menuju_kendaraan', 'naik_kendaraan', 'kembali_parkir', 'turun_parkir'].includes(uK1.fase)) {
    han2KawalCurianBelakang = true;
  }
  if (han2KawalCurianBelakang && uK1.fase === 'bonceng_hansip' && uK2.fase === 'antar_pulang_berdua') {
    boncengPulangSetelahCurian = true;
  }
  if (boncengPulangSetelahCurian && uK1.fase === 'siaga' && uK2.fase === 'siaga') {
    tibaPosSetelahCurian = true;
    break;
  }
}
if (!berduaNaikMotorDarurat || !han2SupportKejar || !han1BantuKejar || !han2KawalCurianBelakang || !boncengPulangSetelahCurian || !tibaPosSetelahCurian) {
  throw new Error('Koordinasi 2 Hansip Darurat -> Support Kejar -> Kawal Curian -> Pulang Pos gagal: ' + JSON.stringify({
    berduaNaikMotorDarurat, han2SupportKejar, han1BantuKejar, han2KawalCurianBelakang, boncengPulangSetelahCurian, tibaPosSetelahCurian,
    fase1: uK1.fase, fase2: uK2.fase, pos1: hanU1.position, pos2: hanU2.position, posM: motKoord.position
  }));
}

// Uji skenario 4: Hansip 1 kecelakaan -> Hansip 2 menemani sampai Rumah Sakit -> setelah sembuh dibawa kembali ke Pos Ronda / lanjut bantu Polisi!
const stHan1Laka = ctx.PTG.daftarkanTargetPertarungan(hanU1, { id: 'uji_han1_laka', nama: 'Hansip 1' });
stHan1Laka.status = 'pingsan';
hanU1.position.set(20.0, 0.1, -14.0);
uK1.fase = 'bantu_kejar';
let han2TemaniMenujuRS = false, han2TibaDepanRS = false, sembuhDiboncengLagiKePos = false;
for (let m = 0; m < 1050; m++) {
  waktuUjiSerang += 0.1;
  if (m === 35) {
    // Simulasikan Hansip 1 dibawa Tim Medis masuk dirawat di RS
    stHan1Laka.status = 'ditangani_medis';
    hanU1.position.set(141.6, 0.1, -100.4);
  }
  if (m === 420) {
    // Simulasikan Hansip 1 sembuh keluar pintu depan RS (aman -> kembali ke Pos Ronda bersama Hansip 2!)
    stHan1Laka.status = 'sehat';
    hanU1.position.set(150.0, 0.1, -76.5);
  }
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [hanU1, hanU2], kolisi3D: false, waktu: waktuUjiSerang });
  if (uK2.fase === 'temani_medis') han2TemaniMenujuRS = true;
  if (uK2.fase === 'temani_medis' && Math.hypot(motKoord.position.x - 155.5, motKoord.position.z - (-83.5)) < 4.5) han2TibaDepanRS = true;
  if (m >= 420 && uK1.fase === 'bonceng_hansip' && uK2.fase === 'antar_pulang_berdua') sembuhDiboncengLagiKePos = true;
  if (sembuhDiboncengLagiKePos && uK1.fase === 'siaga' && uK2.fase === 'siaga') break;
}
const idxHanLaka = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stHan1Laka);
if (idxHanLaka >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxHanLaka, 1);
ctx.AI.bersihkanHansipAI();
Object.assign(unitPolUji, cadUnitTes);
if (!han2TemaniMenujuRS || !han2TibaDepanRS || !sembuhDiboncengLagiKePos || uK1.fase !== 'siaga' || uK2.fase !== 'siaga') {
  throw new Error('Alur Hansip 1 kecelakaan -> Hansip 2 menemani ke RS -> sembuh diantar kembali gagal: ' + JSON.stringify({
    han2TemaniMenujuRS, han2TibaDepanRS, sembuhDiboncengLagiKePos, fase1: uK1.fase, fase2: uK2.fase, posM: motKoord.position
  }));
}

// 12f. Uji Nama Fokus Kamera (Tukang Cukur #24, Kasir Supermarket #25, Polisi Lalu Lintas #26) + Meja Polisi Khusus + Gerak Patroli Polantas + Hansip 2 Laka Motor -> Diamankan Polantas -> Sembuh Ambil di Kantor Polisi -> Pulang Pos Ronda
const karCukurFokus = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Tukang Cukur'));
const karKasirFokus = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Kasir'));
karKasirFokus.userData.nama = 'Kasir Supermarket';
const karPolantasFokus = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi Lalu Lintas'));
const daftarFokusUji = ctx.FK.kumpulkanDaftarFokusKarakter({ aktorBangunan: [karCukurFokus, karKasirFokus, karPolantasFokus] });
const adaBarber = daftarFokusUji.some(d => d.label === 'Tukang Cukur');
const adaKasir = daftarFokusUji.some(d => d.label === 'Kasir Supermarket');
const adaPolantas = daftarFokusUji.some(d => d.label === 'Polisi Lalu Lintas');
const adaKarakterBernomor = daftarFokusUji.some(d => /^Karakter \d+$/.test(d.label));
if (!adaBarber || !adaKasir || !adaPolantas || adaKarakterBernomor) {
  throw new Error('Label nama Tukang Cukur / Kasir Supermarket / Polisi Lalu Lintas pada Fokus Kamera masih bermasalah: ' + JSON.stringify(daftarFokusUji.map(d => d.label)));
}

const mejaPolUji = ctx.buatProperti('mejaPolisi', THREE, null, { judulMeja: 'MEJA PIKET POLISI' });
if (!mejaPolUji || !mejaPolUji.children.length) throw new Error('Properti mejaPolisi gagal dibuat');
const kantorSrc = fs.readFileSync('bangunan/kantor_polisi.js', 'utf8');
if (kantorSrc.includes("'mejaKasir'") || !kantorSrc.includes("'mejaPolisi'")) {
  throw new Error('Kantor Polisi masih memakai mejaKasir atau belum memakai mejaPolisi masing-masing');
}

// Uji Polisi Lalu Lintas standby duduk rapi di meja kerja (tidak berdiri / tidak ditimpa diam oleh bangunan.js) + pose duduk kabin saat berkendara + mengamankan Motor Hansip 2
ctx.PL.bersihkanPolisiLaluLintas();
ctx.AI.bersihkanHansipAI();
const pPolLaka = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi Lalu Lintas'));
pPolLaka.scale.setScalar(0.72);
pPolLaka.position.set(142.8, 0.1, -185.92);
if (ctx.B && Array.isArray(vm.runInContext('AKTOR_BANGUNAN', ctx))) {
  vm.runInContext('AKTOR_BANGUNAN', ctx).push(pPolLaka);
}
const mobCarrLaka = ctx.buatProperti('mobilPolisiLaluLintas', THREE, null, { x: 139.5, y: 0.1, z: -166.5 });
const uPolantasSiaga = ctx.PL.daftarkanPolisiLaluLintas({
  id: 'polantas_siaga_laka',
  polisi: pPolLaka,
  mobilCarrier: mobCarrLaka,
  posKantorStandby: { x: 142.8, y: 0.1, z: -185.92, rotY: 0 },
  posMobilAwal: { x: 139.5, y: 0.1, z: -166.5, rotY: 0 }
});
let minKepalaY = Infinity, maxKepalaY = -Infinity;
for (let ps = 0; ps < 45; ps++) {
  waktuUjiSerang += 0.1;
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [pPolLaka], kolisi3D: false, waktu: waktuUjiSerang });
  // Panggil perbaruiBangunan persis seperti urutan frame index.html untuk memastikan pose Polantas TIDAK ditimpa 'diam'!
  ctx.PT.perbaruiBangunan(0.1, { x: pPolLaka.position.x, z: pPolLaka.position.z }, waktuUjiSerang);
  const ky = pPolLaka.userData.sendi.kepala.rotation.y;
  minKepalaY = Math.min(minKepalaY, ky);
  maxKepalaY = Math.max(maxKepalaY, ky);
}
const sPolLaka = pPolLaka.userData.sendi;
const dudukDiMeja = Math.hypot(pPolLaka.position.x - 142.8, pPolLaka.position.z - (-185.92)) < 0.25 &&
  sPolLaka.pinggul.position.y < 0.70 &&
  sPolLaka.kakiKiri.paha.rotation.x < -1.0 &&
  sPolLaka.kakiKiri.lutut.rotation.x > 1.0 &&
  (maxKepalaY - minKepalaY) > 0.05;
if (!dudukDiMeja) {
  throw new Error('Polisi Lalu Lintas tidak standby duduk dengan animasi tersinkronisasi di mejanya (atau tertimpa diam): ' + JSON.stringify({
    pos: pPolLaka.position, pinggulY: sPolLaka.pinggul.position.y,
    pahaX: sPolLaka.kakiKiri.paha.rotation.x, lututX: sPolLaka.kakiKiri.lutut.rotation.x,
    rentangKepala: maxKepalaY - minKepalaY, anim: pPolLaka.userData.animasiAktifPolantas
  }));
}

// Kini simulasikan Hansip 2 mengalami kecelakaan saat berkendara mengawal Hansip 1!
const han1L = ctx.buatKarakter(THREE, dtHanUji);
han1L.scale.setScalar(0.72);
han1L.position.set(34.0, 0.1, -14.0);
const han2L = ctx.buatKarakter(THREE, dtHanUji);
han2L.scale.setScalar(0.72);
han2L.position.set(30.0, 0.64, -14.0);
const motHan2Laka = ctx.buatProperti('motorHansip', THREE, null, { x: 30.0, y: 0.1, z: -14.0 });
const uH1L = ctx.AI.daftarkanHansipAI({ id: 'hansip_pos_ronda', peranPos: 'utama', hansip: han1L, posStandby: { x: 55.15, y: 0.61, z: 110.12, rotY: 0 }, posTanggaDepan: { x: 54.0, y: 0.1, z: 113.8 } });
const uH2L = ctx.AI.daftarkanHansipAI({ id: 'hansip_pendamping_pos_ronda', peranPos: 'pendamping', hansip: han2L, motorHansip: motHan2Laka, posMotorAwal: { x: 58.4, y: 0.1, z: 113.8, rotY: Math.PI }, posStandby: { x: 52.85, y: 0.61, z: 110.12, rotY: 0 }, posTanggaDepan: { x: 54.0, y: 0.1, z: 113.8 } });
uH1L.fase = 'bonceng_hansip';
uH1L.sedangDibonceng = true;
uH1L.rekanPenjemput = uH2L;
uH2L.fase = 'antar_pulang_berdua';
uH2L.rekanDijemput = uH1L;

const stHan2Laka = ctx.PTG.daftarkanTargetPertarungan(han2L, { id: 'uji_han2_laka', nama: 'Hansip 2' });
stHan2Laka.status = 'pingsan';

let polantasAmankanMotorHan2 = false, han2AmbilMotorDiPolisi = false, han1PulangPos = false, han2PulangPos = false, polantasDudukDiKabin = false;
for (let lk2 = 0; lk2 < 1800; lk2++) {
  waktuUjiSerang += 0.1;
  if (lk2 === 550) {
    // Simulasikan Hansip 2 sembuh keluar dari RS
    stHan2Laka.status = 'sehat';
    han2L.position.set(150.0, 0.1, -76.5);
  }
  ctx.AI.perbaruiSemuaAI(0.1, { pijakanDasar: () => 0.1, aktor: [han1L, han2L, pPolLaka], kolisi3D: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: pPolLaka.position.x, z: pPolLaka.position.z }, waktuUjiSerang);
  if ((uPolantasSiaga.fase === 'menuju_tkp' || uPolantasSiaga.fase === 'bawa_kendaraan_ke_kantor') &&
      sPolLaka.kakiKiri.paha.rotation.x < -1.0 && sPolLaka.lenganKiri.bahu.rotation.x < -0.7) {
    polantasDudukDiKabin = true;
  }
  if (uH2L.statusMotorLaka === 'diamankan_polantas' && motHan2Laka.userData.kendaraanKecelakaan && motHan2Laka.position.z < -160) {
    polantasAmankanMotorHan2 = true;
  }
  if (polantasAmankanMotorHan2 && uH2L.fase === 'naik_motor_kantor_polisi') han2AmbilMotorDiPolisi = true;
  if (uH1L.fase === 'siaga') han1PulangPos = true;
  if (han2AmbilMotorDiPolisi && uH2L.fase === 'siaga') han2PulangPos = true;
  if (han1PulangPos && han2PulangPos) break;
}
const daftarAktorUji = vm.runInContext('AKTOR_BANGUNAN', ctx);
const idxPolAk = Array.isArray(daftarAktorUji) ? daftarAktorUji.indexOf(pPolLaka) : -1;
if (idxPolAk >= 0) daftarAktorUji.splice(idxPolAk, 1);
const idxH2T = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stHan2Laka);
if (idxH2T >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxH2T, 1);
ctx.PL.bersihkanPolisiLaluLintas();
ctx.AI.bersihkanHansipAI();
Object.assign(unitPolUji, cadUnitTes);
if (!polantasDudukDiKabin || !polantasAmankanMotorHan2 || !han2AmbilMotorDiPolisi || !han1PulangPos || !han2PulangPos) {
  throw new Error('Alur Hansip 2 kecelakaan motor / pose kabin Polantas gagal: ' + JSON.stringify({
    polantasDudukDiKabin, polantasAmankanMotorHan2, han2AmbilMotorDiPolisi, han1PulangPos, han2PulangPos,
    statusMotor: uH2L.statusMotorLaka, fase1: uH1L.fase, fase2: uH2L.fase,
    fasePolantas: uPolantasSiaga.fase, posPolantas: pPolLaka.position, posCarrier: mobCarrLaka.position,
    lapStatus: uH2L.laporanMotorLaka && uH2L.laporanMotorLaka.statusPolisi, posMot: motHan2Laka.position
  }));
}

// 12g. Uji Sensor Pintu Kantor Polisi untuk Polantas (saat pemain jauh), Pemulihan Polantas bila Motor Sudah Diamankan Polisi Lain, & Sistem Status Realtime (sistem/status.js + tombol Show Status UI)
const pintuKantorPol = ctx.PT.DAFTAR_PINTU.find(p => Math.hypot(p.xDunia - 145, p.zDunia - (-176.2)) < 5);
if (!pintuKantorPol) throw new Error('Pintu Kantor Polisi tidak ditemukan di DAFTAR_PINTU');
const karPolPintu = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi Lalu Lintas'));
karPolPintu.scale.setScalar(0.72);
karPolPintu.position.set(145.0, 0.1, -174.5); // berdiri tepat di depan pintu Kantor Polisi
const mobPolPintu = ctx.buatProperti('mobilPolisiLaluLintas', THREE, null, { x: 139.5, y: 0.1, z: -166.5 });
ctx.PL.bersihkanPolisiLaluLintas();
const uPolPintu = ctx.PL.daftarkanPolisiLaluLintas({
  id: 'polantas_uji_pintu',
  polisi: karPolPintu,
  mobilCarrier: mobPolPintu,
  posKantorStandby: { x: 142.4, y: 0.1, z: -183.4, rotY: 0 },
  posMobilAwal: { x: 139.5, y: 0.1, z: -166.5, rotY: 0 }
});
pintuKantorPol.progres = 0;
pintuKantorPol.terbuka = false;
if (pintuKantorPol.blok) pintuKantorPol.blok.aktif = true;
// Posisi PEMAIN jauh di (0, 0), hanya Polisi Lalu Lintas yang berada di depan pintu!
for (let ip = 0; ip < 20; ip++) {
  ctx.PT.perbaruiBangunan(0.15, { x: 0, z: 0 }, waktuUjiSerang + ip * 0.15);
}
if (!pintuKantorPol.terbuka || pintuKantorPol.progres < 0.7 || (pintuKantorPol.blok && pintuKantorPol.blok.aktif)) {
  throw new Error('Pintu Kantor Polisi gagal merespon Polisi Lalu Lintas saat pemain jauh: ' + JSON.stringify({
    terbuka: pintuKantorPol.terbuka, progres: pintuKantorPol.progres, blokAktif: pintuKantorPol.blok && pintuKantorPol.blok.aktif
  }));
}

// Uji Polantas tidak bingung jika motor kecelakaan sudah diamankan/diangkut polisi lain saat di tengah jalan / muat
const motSudahAmbil = ctx.buatProperti('motorHansip', THREE, null, { x: 45, y: 0.1, z: -6 });
const lapRebut = {
  id: 'laka_uji_rebut',
  lokasi: { x: 45, z: -6 },
  statusPolisi: 'menunggu_tkp',
  selesaiDicatat: false,
  kendaraanDiamankan: false,
  kendaraanDiambilPemilik: false,
  kendaraanMotor: motSudahAmbil,
  entriMotor: { status: 'jatuh_tertabrak', kendaraan: motSudahAmbil }
};
karPolPintu.position.set(142.4, 0.1, -183.4);
ctx.PL.tugaskanPolisiLaluLintasKeTkp(uPolPintu, lapRebut);
uPolPintu.fase = 'muat_kendaraan';
uPolPintu.waktuFase = 0.4;
mobPolPintu.position.set(42, 0.1, -4);
// Simulasikan polisi lain sudah mengamankan motor tersebut!
lapRebut.kendaraanDiamankan = true;
lapRebut.entriMotor.status = 'diamankan_polisi';
motSudahAmbil.position.set(158.5, 0.1, -169.5);
motSudahAmbil.userData.kendaraanKecelakaan = true;
let polantasPulihKeKantor = false;
for (let kr = 0; kr < 500; kr++) {
  waktuUjiSerang += 0.1;
  ctx.PL.perbaruiSemuaPolisiLaluLintas(0.1, { pijakanDasar: () => 0.1, kolisi3D: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (uPolPintu.fase === 'siaga' && !uPolPintu.polPulangMeja && !uPolPintu.misiLaka) {
    polantasPulihKeKantor = true;
    break;
  }
}
if (!polantasPulihKeKantor || !uPolPintu.catatanStatus) {
  throw new Error('Polisi Lalu Lintas gagal pulih rapi saat motor laka sudah diamankan polisi lain: ' + JSON.stringify({
    polantasPulihKeKantor, fase: uPolPintu.fase, catatanStatus: uPolPintu.catatanStatus, pulang: uPolPintu.polPulangMeja
  }));
}

// Uji sistem/status.js & UI tombol Show Status (ON/OFF) + deteksi STUCK dan ERROR
if (!html.includes('sistem/status.js') || !html.includes('tombolShowStatus') || !html.includes('tombolShowStatusAtas') || !html.includes('lapisanStatus3D')) {
  throw new Error('UI index.html belum memuat sistem/status.js, tombol Show Status ON/OFF, atau lapisanStatus3D');
}
if (html.includes('kendaraanPemain: kendaraanAktif')) {
  throw new Error('index.html masih mereferensikan variabel tak terdefinisi kendaraanAktif pada overlay Show Status');
}
ctx.ST.resetPelacakStatus();
if (ctx.ST.STATUS_SISTEM.aktif !== false) throw new Error('STATUS_SISTEM.aktif default harus false');
if (ctx.ST.toggleTampilStatus() !== true || ctx.ST.STATUS_SISTEM.aktif !== true) throw new Error('toggleTampilStatus gagal menyalakan ON');
const stNormal = ctx.ST.kumpulkanStatusRealtime({ waktu: 100, pemain: karPolPintu, kendaraanPeta: [mobPolPintu, motSudahAmbil] });
if (stNormal.ringkasan.karakter < 1 || stNormal.ringkasan.objek < 1 || stNormal.ringkasan.bangunan < 1) {
  throw new Error('kumpulkanStatusRealtime belum mencakup seluruh kategori karakter, objek, dan bangunan: ' + JSON.stringify(stNormal.ringkasan));
}
// Simulasikan kondisi STUCK (Polantas berada di fase lari_ke_mobil tanpa berpindah selama 5.5 detik) & ERROR (koordinat NaN)
uPolPintu.fase = 'lari_ke_mobil';
karPolPintu.position.set(145, 0.1, -174);
ctx.ST.kumpulkanStatusRealtime({ waktu: 200, kendaraanPeta: [mobPolPintu] });
const stStuck = ctx.ST.kumpulkanStatusRealtime({ waktu: 205.5, kendaraanPeta: [mobPolPintu] });
if (stStuck.ringkasan.stuck < 1) {
  throw new Error('sistem/status.js gagal mendeteksi entitas STUCK: ' + JSON.stringify(stStuck.ringkasan));
}
mobPolPintu.position.x = NaN;
const stErr = ctx.ST.kumpulkanStatusRealtime({ waktu: 206, kendaraanPeta: [mobPolPintu] });
if (stErr.ringkasan.error < 1) {
  throw new Error('sistem/status.js gagal mendeteksi entitas ERROR koordinat NaN: ' + JSON.stringify(stErr.ringkasan));
}
ctx.ST.aturTampilStatus(false);
ctx.ST.resetPelacakStatus();
ctx.PL.bersihkanPolisiLaluLintas();

// 12h. Uji Pose NPC Pengemudi Motor & Skuter Traffic AI (harus memakai duduk_motor / duduk_skuter & tepat di kursiSupir)
ctx.TR.inisialisasiTrafficAI(THREE, null, { tinggiPermukaan: () => 0.1 });
const entMotPose = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.jenis === 'motor' && k.pengemudi);
const entSkuPose = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.jenis === 'skuter' && k.pengemudi);
if (!entMotPose || !entSkuPose) throw new Error('Traffic AI motor/skuter tidak ditemukan untuk uji pose pengemudi');
const sendiMotNpc = entMotPose.pengemudi.userData && entMotPose.pengemudi.userData.sendi;
const sendiSkuNpc = entSkuPose.pengemudi.userData && entSkuPose.pengemudi.userData.sendi;
if (!sendiMotNpc || entMotPose.pengemudi.userData.animasiAktifTraffic !== 'duduk_motor' || sendiMotNpc.pinggul.position.y > 0.45 || sendiMotNpc.badan.rotation.x < 0.30 || sendiMotNpc.kakiKiri.lutut.rotation.x < 1.40 || sendiMotNpc.lenganKiri.bahu.rotation.x > -1.30) {
  throw new Error('Pose NPC pengemudi motor Traffic AI tidak pas (harus duduk_motor condong ke stang & kaki di footpeg): ' + JSON.stringify({
    anim: entMotPose.pengemudi.userData.animasiAktifTraffic,
    pinggulY: sendiMotNpc && sendiMotNpc.pinggul.position.y,
    badanX: sendiMotNpc && sendiMotNpc.badan.rotation.x,
    lututX: sendiMotNpc && sendiMotNpc.kakiKiri.lutut.rotation.x,
    bahuX: sendiMotNpc && sendiMotNpc.lenganKiri.bahu.rotation.x
  }));
}
if (!sendiSkuNpc || entSkuPose.pengemudi.userData.animasiAktifTraffic !== 'duduk_skuter' || sendiSkuNpc.pinggul.position.y > 0.52 || sendiSkuNpc.badan.rotation.x < 0.12) {
  throw new Error('Pose NPC pengemudi skuter Traffic AI tidak pas (harus duduk_skuter): ' + JSON.stringify({
    anim: entSkuPose.pengemudi.userData.animasiAktifTraffic,
    pinggulY: sendiSkuNpc && sendiSkuNpc.pinggul.position.y,
    badanX: sendiSkuNpc && sendiSkuNpc.badan.rotation.x
  }));
}
const tinggiDudukMot = entMotPose.pengemudi.position.y - entMotPose.kendaraan.position.y;
const tinggiDudukSku = entSkuPose.pengemudi.position.y - entSkuPose.kendaraan.position.y;
if (Math.abs(tinggiDudukMot - 0.57) > 0.04 || Math.abs(tinggiDudukSku - 0.53) > 0.04) {
  throw new Error('Tinggi duduk NPC motor/skuter meleset dari jok (offset porosWheelie tidak terkompensasi): ' + JSON.stringify({
    tinggiDudukMot, tinggiDudukSku
  }));
}
ctx.TR.bersihkanTrafficAI();

// 12i. Uji Aturan Motor Dicuri Pencuri & Pemiliknya Kecelakaan -> Wajib Tunggu di Kantor Polisi -> Motor Tiba di Kantor Polisi -> Lapor ke Polisi Lalu Lintas -> Ambil Motor
const aturanCurLaka = ctx.SK.ATURAN_SKENARIO.laluLintasLaka && ctx.SK.ATURAN_SKENARIO.laluLintasLaka.aturanMotorCurianPemilikLaka;
if (!aturanCurLaka || !aturanCurLaka.wajibTungguDiKantorPolisi || !aturanCurLaka.wajibMotorTibaDiKantorPolisi || !aturanCurLaka.wajibLaporPolisiLaluLintas) {
  throw new Error('Aturan aturanMotorCurianPemilikLaka belum tercatat lengkap di sistem/skenario.js');
}
ctx.PL.bersihkanPolisiLaluLintas();
const karPolLapor = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi Lalu Lintas'));
karPolLapor.scale.setScalar(0.72);
karPolLapor.position.set(142.4, 0.1, -183.4);
const mobPolLapor = ctx.buatProperti('mobilPolisiLaluLintas', THREE, null, { x: 139.5, y: 0.1, z: -166.5 });
const uPolLapor = ctx.PL.daftarkanPolisiLaluLintas({
  id: 'polantas_lapor_uji',
  polisi: karPolLapor,
  mobilCarrier: mobPolLapor,
  posKantorStandby: { x: 142.4, y: 0.1, z: -183.4, rotY: 0 },
  posMobilAwal: { x: 139.5, y: 0.1, z: -166.5, rotY: 0 }
});
ctx.TR.inisialisasiTrafficAI(THREE, null, { tinggiPermukaan: () => 0.1 });
const entCurLaka = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.jenis === 'motor' && k.pengemudi);
entCurLaka.kendaraan.position.set(40, 0.1, -5.1);
ctx.TR.tanganiTabrakPemotor(mobilTabrakA, entCurLaka, 13.5);
// Pencuri mencuri motor korban laka dan membawanya jauh ke Hutan (118, 135)
ctx.TR.tandaiMotorCurianPemilikLaka(entCurLaka);
entCurLaka.kendaraan.position.set(118, 0.1, 135);
const stPemilikCur = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === entCurLaka.pengemudi);
if (stPemilikCur) {
  stPemilikCur.status = 'sehat';
  stPemilikCur.hp = 100;
}
entCurLaka.pengemudi.position.set(148.0, 0.1, -162.0); // keluar dari RS berjalan menuju Kantor Polisi
let sempatMenungguKantor = false, sempatLaporPolantas = false, ambilSetelahLapor = false;
// Fase A: Motor BELUM berada di Kantor Polisi -> pemilik wajib masuk & menunggu di Kantor Polisi, TIDAK boleh ambil motor
for (let ic = 0; ic < 240; ic++) {
  waktuUjiSerang += 0.1;
  ctx.TR.perbaruiTrafficAI(0.1, { pijakanDasar: () => 0.1, kolisiAktif: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (entCurLaka.status === 'menunggu_di_kantor_polisi' && entCurLaka.sudahDiRuangTungguPolisi) {
    sempatMenungguKantor = true;
  }
  if (entCurLaka.status === 'naik_motor_kembali' || entCurLaka.status === 'berkendara') {
    throw new Error('Pemilik motor curian laka mengambil motor sebelum motornya berada di Kantor Polisi!');
  }
}
if (!sempatMenungguKantor || entCurLaka.status !== 'menunggu_di_kantor_polisi') {
  throw new Error('Pemilik motor curian laka tidak menunggu di Kantor Polisi saat motor masih hilang: ' + JSON.stringify({
    sempatMenungguKantor, status: entCurLaka.status, pos: entCurLaka.pengemudi.position,
    pintu: { terbuka: pintuKantorPol.terbuka, progres: pintuKantorPol.progres, mode: pintuKantorPol.mode, blok: pintuKantorPol.blok && pintuKantorPol.blok.aktif },
    idx: entCurLaka.idxRuteAmbil, rute: entCurLaka.ruteAmbil, nav: entCurLaka.navAmbil
  }));
}
// Fase B: Motor akhirnya dikembalikan/diamankan berada di area Kantor Polisi -> pemilik wajib lapor ke Polisi Lalu Lintas dulu baru mengambil motor!
entCurLaka.kendaraan.position.set(158.5, 0.1, -169.5);
entCurLaka.kendaraan.userData.sedangHilangCurian = false;
entCurLaka.kendaraan.userData.kendaraanKecelakaan = true;
entCurLaka.motorSudahDiKantorPolisi = true;
entCurLaka.lokasiAmankanPolisi = { x: 158.5, y: 0.1, z: -169.5 };
for (let ic2 = 0; ic2 < 320; ic2++) {
  waktuUjiSerang += 0.1;
  ctx.TR.perbaruiTrafficAI(0.1, { pijakanDasar: () => 0.1, kolisiAktif: false, waktu: waktuUjiSerang });
  ctx.PT.perbaruiBangunan(0.1, { x: 0, z: 0 }, waktuUjiSerang);
  if (entCurLaka.status === 'lapor_polisi_lalulintas') sempatLaporPolantas = true;
  if (entCurLaka.status === 'berkendara' && entCurLaka.sudahLaporPolantas) {
    ambilSetelahLapor = true;
    break;
  }
}
if (stPemilikCur) {
  const idxPC = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.indexOf(stPemilikCur);
  if (idxPC >= 0) ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.splice(idxPC, 1);
}
ctx.PL.bersihkanPolisiLaluLintas();
ctx.TR.bersihkanTrafficAI();
if (!sempatLaporPolantas || !ambilSetelahLapor || (uPolLapor.totalLaporanAmbilMotor || 0) < 1) {
  throw new Error('Alur lapor ke Polisi Lalu Lintas setelah motor tiba di Kantor Polisi gagal: ' + JSON.stringify({
    sempatMenungguKantor, sempatLaporPolantas, ambilSetelahLapor,
    statusAkhir: entCurLaka.status, sudahLapor: entCurLaka.sudahLaporPolantas, totalLapor: uPolLapor.totalLaporanAmbilMotor
  }));
}

// 12j. Uji Tombol Khusus Lihat Peta + 5 Wilayah/Bangunan Baru + Jembatan Pemakaman + 11 Properti .js Modular
if (!html.includes('tombolLihatPeta') || !html.includes('tombolLihatPetaAtas') || !html.includes('lihatPetaDariAtas')) {
  throw new Error('Tombol khusus Lihat Peta (overview dari atas) belum terpasang di index.html');
}
for (const nmBgnBaru of ['Pemadam kebakaran', 'Pemakaman', 'Posko Tim SAR', 'Sawah & kebun sayur', 'Kebun jagung']) {
  if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b && b.nama === nmBgnBaru)) {
    throw new Error('Bangunan/area baru belum terdaftar di DAFTAR_BANGUNAN: ' + nmBgnBaru);
  }
  if (!M.LOKASI_PETA.some(L => L && L.nama === nmBgnBaru)) {
    throw new Error('Lokasi baru belum terdaftar di LOKASI_PETA: ' + nmBgnBaru);
  }
}
for (const nmPropBaru of ['mobilPemadam', 'perahuSar', 'hidranAir', 'batuNisan', 'menaraPantauSar', 'saungSawah', 'gubukPanen', 'pohonKamboja', 'padiSawah', 'bedenganSayur', 'tanamanJagung']) {
  if (typeof ctx.PR[nmPropBaru] !== 'function') {
    throw new Error('Properti baru belum terdaftar di DAFTAR_PROPERTI: ' + nmPropBaru);
  }
  const objPBaru = ctx.buatProperti(nmPropBaru, THREE, null, {});
  if (!objPBaru || !objPBaru.children.length) {
    throw new Error('Properti baru gagal dibangun (mesh kosong): ' + nmPropBaru);
  }
}
for (const idJlnBaru of ['setapak_pemadam', 'raya_pemakaman', 'raya_pos_sar', 'setapak_sawah', 'setapak_kebun_jagung']) {
  if (!ctx.JL_DATA.DAFTAR_JALAN.some(j => j && j.id === idJlnBaru)) {
    throw new Error('Jalan baru belum terdaftar di DAFTAR_JALAN: ' + idJlnBaru);
  }
}
const diJemPemakaman = vm.runInContext('diJembatan(-172, -26)', ctx);
const yJemPemakaman = M.pijakan(-172, -26);
if (!diJemPemakaman || yJemPemakaman !== 0.6) {
  throw new Error('Jembatan penghubung Pemakaman dekat Pos Ronda (-172, -26) tidak dapat dilalui: ' + JSON.stringify({ diJemPemakaman, yJemPemakaman }));
}

// 12k. Uji Masjid (di belakang area bekas Pos Ronda / kini Peternakan) + 3 Properti Masjid + 5 Karakter (Ustadz, Haji, Muadzin, Marbot, Jamaah) & Role
const lokPeternakan = M.LOKASI_PETA.find(L => L && L.nama === 'Peternakan');
const lokMasjid = M.LOKASI_PETA.find(L => L && L.nama === 'Masjid');
if (!lokMasjid || !lokPeternakan || !(lokMasjid.z < lokPeternakan.z - 20) || Math.abs(lokMasjid.x - lokPeternakan.x) > 15) {
  throw new Error('Lokasi Masjid belum berada tepat di belakang Peternakan (bekas Pos Ronda): ' + JSON.stringify({ lokPeternakan, lokMasjid }));
}
if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b && b.nama === 'Masjid')) {
  throw new Error('Bangunan Masjid belum terdaftar di DAFTAR_BANGUNAN');
}
if (!ctx.JL_DATA.DAFTAR_JALAN.some(j => j && j.id === 'setapak_masjid')) {
  throw new Error('Jalan akses setapak_masjid belum terdaftar di DAFTAR_JALAN');
}
for (const nmPMasjid of ['bedugMasjid', 'mimbarMasjid', 'tempatWudhu']) {
  if (typeof ctx.PR[nmPMasjid] !== 'function') throw new Error('Properti Masjid belum terdaftar: ' + nmPMasjid);
  const objPM = ctx.buatProperti(nmPMasjid, THREE, null, {});
  if (!objPM || !objPM.children.length) throw new Error('Properti Masjid gagal dibangun: ' + nmPMasjid);
}
const daftarAktorPetaMasjid = vm.runInContext('AKTOR_BANGUNAN', ctx);
const daftarFokusMasjid = ctx.FK.kumpulkanDaftarFokusKarakter({ aktorBangunan: daftarAktorPetaMasjid });
for (const nmKarMasjid of ['Ustadz', 'Haji', 'Muadzin', 'Marbot', 'Jamaah']) {
  const dtKM = ctx.T.find(tk => tk && tk.nama === nmKarMasjid);
  if (!dtKM) throw new Error('Karakter Masjid belum terdaftar di DAFTAR_TOKOH: ' + nmKarMasjid);
  const rlKM = ctx.RL.ambilRoleKarakter(nmKarMasjid);
  if (!rlKM || rlKM.lokasiTugas !== 'Masjid') {
    throw new Error('Role karakter Masjid belum terdaftar di sistem/role.js: ' + nmKarMasjid);
  }
  if (!daftarFokusMasjid.some(d => d && d.label === nmKarMasjid)) {
    throw new Error('Karakter Masjid belum hadir di bangunan Masjid / Fokus Kamera: ' + nmKarMasjid);
  }
}

// 12l. Uji Pemindahan Pos Ronda ke Depan Hutan Dekat Kebun Teh & Penggantian Bekas Pos Ronda Menjadi Peternakan Kambing dan Sapi
const lokPosRondaBaru = M.LOKASI_PETA.find(L => L && L.nama === 'Pos ronda');
const lokHutan = M.LOKASI_PETA.find(L => L && L.nama === 'Hutan');
const lokKebunTeh = M.LOKASI_PETA.find(L => L && L.nama === 'Kebun teh');
if (!lokPosRondaBaru || !lokHutan || !lokKebunTeh || lokPosRondaBaru.z < 100 || lokPosRondaBaru.z > 140 || lokPosRondaBaru.x < 30 || lokPosRondaBaru.x > 90) {
  throw new Error('Pos ronda belum dipindahkan ke depan Hutan dekat Kebun teh: ' + JSON.stringify({ lokPosRondaBaru, lokHutan, lokKebunTeh }));
}
if (!lokPeternakan || Math.abs(lokPeternakan.x - (-106)) > 10 || Math.abs(lokPeternakan.z - (-52)) > 10) {
  throw new Error('Peternakan belum menempati bekas lokasi Pos ronda: ' + JSON.stringify(lokPeternakan));
}
if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b && b.nama === 'Peternakan')) {
  throw new Error('Bangunan Peternakan belum terdaftar di DAFTAR_BANGUNAN');
}
if (!ctx.JL_DATA.DAFTAR_JALAN.some(j => j && j.id === 'setapak_peternakan')) {
  throw new Error('Jalan akses setapak_peternakan belum terdaftar di DAFTAR_JALAN');
}
for (const nmPTernak of ['sapiTernak', 'kambingTernak', 'kandangTernak']) {
  if (typeof ctx.PR[nmPTernak] !== 'function') throw new Error('Properti Peternakan belum terdaftar: ' + nmPTernak);
  const objPT = ctx.buatProperti(nmPTernak, THREE, null, {});
  if (!objPT || !objPT.children.length) throw new Error('Properti Peternakan gagal dibangun: ' + nmPTernak);
}

// 12m. Uji Pantai Pasir Putih di Belakang Danau Dekat Gunung + Mekanisme Ombak Kecil + 25 NPC Bernama (Dewasa, Anak, Lansia, Berjemur, Berenang, Peselancar, Penjaga Pantai)
const lokDanau = M.LOKASI_PETA.find(L => L && L.nama === 'Danau');
const lokPantai = M.LOKASI_PETA.find(L => L && L.nama === 'Pantai');
if (!lokPantai || !lokDanau || !(lokPantai.z > lokDanau.z + 40) || Math.abs(lokPantai.x - lokDanau.x) > 40) {
  throw new Error('Lokasi Pantai belum berada di belakang Danau dekat Gunung: ' + JSON.stringify({ lokDanau, lokPantai }));
}
if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b && b.nama === 'Pantai')) {
  throw new Error('Bangunan Pantai belum terdaftar di DAFTAR_BANGUNAN');
}
if (!ctx.JL_DATA.DAFTAR_JALAN.some(j => j && j.id === 'setapak_pantai')) {
  throw new Error('Jalan akses setapak_pantai belum terdaftar di DAFTAR_JALAN');
}
for (const nmPPantai of ['menaraPenjagaPantai', 'payungPantai', 'papanSelancar', 'pohonKelapa']) {
  if (typeof ctx.PR[nmPPantai] !== 'function') throw new Error('Properti Pantai belum terdaftar: ' + nmPPantai);
  const objPP = ctx.buatProperti(nmPPantai, THREE, null, {});
  if (!objPP || !objPP.children.length) throw new Error('Properti Pantai gagal dibangun: ' + nmPPantai);
}
for (const nmKarPantai of ['Peselancar', 'Penjaga Pantai']) {
  if (!ctx.T.find(tk => tk && tk.nama === nmKarPantai)) throw new Error('Karakter Pantai belum terdaftar di DAFTAR_TOKOH: ' + nmKarPantai);
  const rlKP = ctx.RL.ambilRoleKarakter(nmKarPantai);
  if (!rlKP || rlKP.lokasiTugas !== 'Pantai') throw new Error('Role karakter Pantai belum terdaftar: ' + nmKarPantai);
}
const sisPantai = ctx.PN.SISTEM_PANTAI;
if (!sisPantai.aktif || !sisPantai.ombakMesh || sisPantai.buihList.length < 3) {
  throw new Error('Mekanisme ombak kecil & buih Pantai belum aktif');
}
const hOmbakT0 = ctx.PN.hitungTinggiOmbakPantai(-255, 330, 0);
const hOmbakT1 = ctx.PN.hitungTinggiOmbakPantai(-255, 330, 0.8);
if (Math.abs(hOmbakT1 - hOmbakT0) < 0.02) {
  throw new Error('Fungsi tinggi ombak kecil Pantai tidak berubah terhadap waktu: ' + JSON.stringify({ hOmbakT0, hOmbakT1 }));
}
const daftarNpcP = sisPantai.daftarNpc;
if (daftarNpcP.length !== 25) {
  throw new Error('Jumlah NPC Pantai harus 25 orang (dewasa, anak, lansia, peselancar, penjaga pantai): ' + daftarNpcP.length);
}
const namaUnikPantai = new Set(daftarNpcP.map(n => n.nama));
if (namaUnikPantai.size !== 25) {
  throw new Error('Setiap NPC Pantai harus memiliki nama unik: ' + namaUnikPantai.size);
}
const jmlBerjemur = daftarNpcP.filter(n => n.peranPantai === 'berjemur').length;
const jmlBerenang = daftarNpcP.filter(n => n.peranPantai === 'berenang').length;
const jmlPeselancar = daftarNpcP.filter(n => n.peranPantai === 'peselancar').length;
const jmlPenjaga = daftarNpcP.filter(n => n.peranPantai === 'penjaga_menara' || n.peranPantai === 'penjaga_patroli').length;
const adaDewasa = daftarNpcP.some(n => n.usia === 'Dewasa');
const adaAnak = daftarNpcP.some(n => n.usia === 'Anak');
const adaLansia = daftarNpcP.some(n => n.usia === 'Lansia');
if (jmlBerjemur < 8 || jmlBerenang < 8 || jmlPeselancar < 2 || jmlPenjaga < 2 || !adaDewasa || !adaAnak || !adaLansia) {
  throw new Error('Komposisi NPC Pantai belum lengkap: ' + JSON.stringify({ jmlBerjemur, jmlBerenang, jmlPeselancar, jmlPenjaga, adaDewasa, adaAnak, adaLansia }));
}
if (fs.readFileSync('bangunan/pantai.js', 'utf8').includes('THREE.Sprite')) {
  throw new Error('Penanda HUD Sprite melayang di bangunan/pantai.js seharusnya sudah dihilangkan');
}
for (const n of daftarNpcP) {
  if (!n.aktor || !n.aktor.userData || !n.aktor.userData.aktivitasPantai || !n.berkas || !fs.existsSync(n.berkas)) {
    throw new Error('NPC Pantai belum memiliki file .js karakter tersendiri: ' + JSON.stringify({ nama: n && n.nama, berkas: n && n.berkas }));
  }
  if (!skripHtml.includes(n.berkas)) {
    throw new Error('File karakter pantai belum dimuat di index.html: ' + n.berkas);
  }
  if (Object.prototype.hasOwnProperty.call(n.aktor.userData, 'penandaNamaPantai')) {
    throw new Error('Penanda HUD melayang di atas karakter pantai seharusnya sudah dihilangkan: ' + n.nama);
  }
  const rlNpcP = ctx.RL.ambilRoleKarakter(n.nama);
  if (!rlNpcP || rlNpcP.lokasiTugas !== 'Pantai') {
    throw new Error('Role karakter pantai belum terdaftar di sistem/role.js: ' + n.nama);
  }
}
const buihZ0 = sisPantai.buihList[0].mesh.position.z;
const peselancarContoh = daftarNpcP.find(n => n.peranPantai === 'peselancar');
const posSurf0 = { x: peselancarContoh.aktor.position.x, z: peselancarContoh.aktor.position.z };
ctx.PN.perbaruiSistemPantai(0.5, 1.25);
const buihZ1 = sisPantai.buihList[0].mesh.position.z;
const posSurf1 = { x: peselancarContoh.aktor.position.x, z: peselancarContoh.aktor.position.z };
if (Math.abs(buihZ1 - buihZ0) < 0.05 || Math.hypot(posSurf1.x - posSurf0.x, posSurf1.z - posSurf0.z) < 0.05) {
  throw new Error('Simulasi ombak buih atau gerak peselancar Pantai tidak aktif: ' + JSON.stringify({ buihZ0, buihZ1, posSurf0, posSurf1 }));
}

// 12n. Uji 10 Pemancing Danau (file .js masing-masing, tikar+payung, joran pancing, animasi memancing) & Pakaian Pantai (celana pendek tanpa baju, bikini, baju renang lansia wanita, tanpa alas kaki)
for (const nmPropMancing of ['joranPancing', 'tikarPayungMancing']) {
  if (typeof ctx.PR[nmPropMancing] !== 'function') throw new Error('Properti memancing belum terdaftar: ' + nmPropMancing);
  const objPMn = ctx.buatProperti(nmPropMancing, THREE, null, {});
  if (!objPMn || !objPMn.children.length) throw new Error('Properti memancing gagal dibangun: ' + nmPropMancing);
}
if (!ctx.DA.memancing) throw new Error('Animasi memancing belum terdaftar di animasi/memancing.js');
const sisDanau = ctx.DN_M.SISTEM_DANAU;
if (!sisDanau.aktif || sisDanau.daftarPemancing.length !== 10) {
  throw new Error('Jumlah pemancing di Danau harus 10 orang: ' + sisDanau.daftarPemancing.length);
}
const namaUnikPemancing = new Set(sisDanau.daftarPemancing.map(p => p.nama));
if (namaUnikPemancing.size !== 10) throw new Error('Setiap pemancing Danau harus memiliki nama unik: ' + namaUnikPemancing.size);
for (const pm of sisDanau.daftarPemancing) {
  if (!pm.berkas || !fs.existsSync(pm.berkas) || !skripHtml.includes(pm.berkas)) {
    throw new Error('File karakter pemancing Danau belum ada atau belum dimuat di index.html: ' + JSON.stringify(pm));
  }
  if (!pm.joran || !pm.aktor || !pm.aktor.userData || !pm.aktor.userData.joranPancing) {
    throw new Error('Pemancing Danau belum memegang joranPancing: ' + pm.nama);
  }
  const rlPm = ctx.RL.ambilRoleKarakter(pm.nama);
  if (!rlPm || rlPm.lokasiTugas !== 'Danau') throw new Error('Role pemancing Danau belum terdaftar: ' + pm.nama);
}
ctx.DN_M.perbaruiSistemDanau(0.1, 1.5);

// Verifikasi aturan pakaian pengunjung pantai: laki-laki celana pendek tanpa baju & tanpa alas kaki, perempuan dewasa bikini tanpa alas kaki, lansia wanita baju renang tanpa alas kaki
const tokohPantaiUji = ctx.T.filter(tk => tk && tk.lokasi === 'Pantai' && tk.peranPantai !== 'penjaga_menara' && tk.peranPantai !== 'penjaga_patroli');
if (tokohPantaiUji.length !== 23) throw new Error('Jumlah pengunjung pantai (non-penjaga) harus 23: ' + tokohPantaiUji.length);
for (const tp of tokohPantaiUji) {
  if (tp.tanpaAlasKaki !== true) throw new Error('Pengunjung pantai harus tanpa alas kaki: ' + tp.nama);
  if (tp.jenisKelamin === 'laki_laki' && tp.gayaPakaian !== 'celana_pendek') {
    throw new Error('Pengunjung pantai laki-laki harus memakai celana_pendek tanpa baju: ' + tp.nama);
  }
  if (tp.jenisKelamin === 'perempuan' && tp.kategoriUsia === 'Dewasa' && tp.gayaPakaian !== 'bikini') {
    throw new Error('Pengunjung pantai perempuan dewasa harus memakai bikini: ' + tp.nama);
  }
  if (tp.jenisKelamin === 'perempuan' && tp.kategoriUsia === 'Lansia' && tp.gayaPakaian !== 'baju_renang') {
    throw new Error('Pengunjung pantai lansia wanita harus memakai baju_renang: ' + tp.nama);
  }
  const objKarUji = ctx.buatKarakter(THREE, tp);
  if (objKarUji.userData.gayaPakaian !== tp.gayaPakaian || objKarUji.userData.tanpaAlasKaki !== true) {
    throw new Error('buatKarakter gagal menerapkan gayaPakaian/tanpaAlasKaki untuk: ' + tp.nama);
  }
}

// 12o. Uji Gerakan Memancing Lengkap (animasi_memancingikan.js), 7 Jenis Ikan (ikan.js + 7 spesies), phisics_ikan.js, animasi_ikan.js, vfx_ikan_berenang.js, gelembung_air.js, daun_eceng_gondok.js, daun_teratai.js, & rumput_pinggir_danau.js
if (!ctx.DA.memancing_ikan || !ctx.DAI.berenang || !ctx.DAI.terpancing) {
  throw new Error('animasi_memancingikan.js atau animasi_ikan.js belum terdaftar lengkap');
}
const karMancingUji = ctx.buatKarakter(THREE, ctx.T[0]);
const tahapTerlihat = new Set();
for (let tm = 0; tm <= 14.0; tm += 0.35) {
  ctx.animasikan(karMancingUji, 'memancing_ikan', tm);
  tahapTerlihat.add(karMancingUji.userData.tahapMemancing);
}
for (const thp of ['lempar', 'tunggu', 'disambar', 'tarik_ikan', 'dapat_ikan']) {
  if (!tahapTerlihat.has(thp)) throw new Error('Tahap memancing_ikan tidak lengkap: kurang ' + thp);
}
if (karMancingUji.userData.sendi.kakiKiri.lutut.rotation.z >= -1.0 || karMancingUji.userData.sendi.kakiKanan.lutut.rotation.z <= 1.0) {
  throw new Error('Pose duduk bersila memancing belum melipat betis horizontal di atas tikar');
}
if (sisDanau.daftarPemancing.some(pm => !pm.joran || pm.joran.rotation.x < 2.0)) {
  throw new Error('Joran pemancing masih menghadap ke belakang (seharusnya >= 2.0 rad ke depan air Danau)');
}

const jenisIkanWajib = ['ikanNila', 'ikanBawal', 'ikanPatin', 'ikanLele', 'ikanNilem', 'ikanMasOrange', 'ikanMasBiasa'];
for (const idIk of jenisIkanWajib) {
  if (!ctx.IK.DAFTAR_IKAN[idIk] || typeof ctx.PR[idIk] !== 'function') {
    throw new Error('Jenis ikan belum terdaftar di ikan.js & DAFTAR_PROPERTI: ' + idIk);
  }
  const objIk = ctx.buatIkan(idIk, THREE, null, {});
  if (!objIk || !objIk.userData.ikan || !objIk.userData.ikan.sendi.ekor) {
    throw new Error('Rig sendi ikan gagal dibuat untuk: ' + idIk);
  }
  ctx.animasikanIkan(objIk, 'berenang', 0.8, { kecepatan: 1.4 });
  if (Math.abs(objIk.userData.ikan.sendi.ekor.rotation.y) < 0.01) {
    throw new Error('animasi_ikan.js gagal menggerakkan ekor ikan: ' + idIk);
  }
}
for (const nmPropDanau of ['gelembungAir', 'daunEcengGondok', 'daunTeratai', 'rumputPinggirDanau']) {
  if (typeof ctx.PR[nmPropDanau] !== 'function') throw new Error('Properti ekosistem Danau belum terdaftar: ' + nmPropDanau);
  const objPD = ctx.buatProperti(nmPropDanau, THREE, null, {});
  if (!objPD || !objPD.children.length) throw new Error('Properti ekosistem Danau gagal dibangun: ' + nmPropDanau);
}
if (sisDanau.daftarIkan.length < 7 || !sisDanau.vfxIkan || !sisDanau.daftarGelembung.length) {
  throw new Error('Ekosistem ikan/gelembung/VFX Danau belum terpasang: ' + JSON.stringify({
    ikan: sisDanau.daftarIkan.length, gelembung: sisDanau.daftarGelembung.length, vfx: !!sisDanau.vfxIkan
  }));
}
const ikUji0 = sisDanau.daftarIkan[0];
const posIkAwal = { x: ikUji0.x, z: ikUji0.z };
sisDanau.vfxIkan.munculkanRiak(ikUji0.x, ikUji0.z, 1.0);
sisDanau.vfxIkan.munculkanPercikan(ikUji0.x, -1.1, ikUji0.z, 4);
ctx.DN_M.perbaruiSistemDanau(0.25, 2.5);
const posIkAkhir = { x: ikUji0.x, z: ikUji0.z };
if (Math.hypot(posIkAkhir.x - posIkAwal.x, posIkAkhir.z - posIkAwal.z) < 0.02) {
  throw new Error('Fisika renang ikan (phisics_ikan.js) tidak menggerakkan ikan di Danau');
}
if (!sisDanau.vfxIkan.poolRiak.some(r => r.aktif) || !sisDanau.vfxIkan.poolPercik.some(p => p.aktif)) {
  throw new Error('VFX ikan berenang (riak/percikan) belum aktif saat dipicu');
}

// 12p. Uji Strike Fish (strike_fish.js), Koja & phisics_koja.js, Aturan Ukuran/Kesulitan/Durasi (15/20/30/60 detik), & Kamera POV Ikan Dalam Air
if (!ctx.DA.strike_fish) throw new Error('Animasi strike_fish belum terdaftar di animasi/strike_fish.js');
if (typeof ctx.PR.koja !== 'function') throw new Error('Properti koja belum terdaftar di properti/fasilitas/koja.js');
const objKojaUji = ctx.buatProperti('koja', THREE, null, {});
if (!objKojaUji || !objKojaUji.userData || !objKojaUji.userData.koja || !objKojaUji.userData.koja.mulutGrup) {
  throw new Error('Struktur koja (wadahApung, mulutGrup, isiIkanGrup) belum lengkap');
}
const stKojaKosong = ctx.PKJ.buatStateFisikaKoja(objKojaUji, { x: -210, yDasar: -1.16, z: 190 });
ctx.PKJ.perbaruiFisikaKoja(stKojaKosong, 0.1, { waktu: 1.0 });
if (stKojaKosong.amplitudoGerakSaatIni !== 0) {
  throw new Error('Koja kosong seharusnya tidak bergoyang gerak ikan: ' + stKojaKosong.amplitudoGerakSaatIni);
}
const vfxKojaMock = ctx.VI.buatSistemVfxIkanBerenang(THREE, { add(){} }, { mukaAir: -1.2 });
ctx.masukkanIkanKeKoja(objKojaUji, { jenis: 'ikanMasOrange', ukuran: 'besar', beratSkala: 1.48 }, THREE);
for (let fk = 0; fk < 8; fk++) ctx.PKJ.perbaruiFisikaKoja(stKojaKosong, 0.1, { waktu: 2.0 + fk * 0.1, sedangMasukKoja: true, vfxIkan: vfxKojaMock });
if (stKojaKosong.amplitudoGerakSaatIni <= 0 || !vfxKojaMock.poolPercik.some(p => p.aktif) || objKojaUji.userData.koja.mulutGrup.rotation.z < 0.2) {
  throw new Error('phisics_koja.js gagal menggoyangkan koja berisi ikan, membuka mulut, atau memercikkan air');
}

// Uji aturan size, tingkat kesulitan, & durasi perlawanan (kecil=15d, sedang=20d, besar=30d, monster=60d)
const ekspektasiUkuran = {
  kecil: { tingkatKesulitan: 'Mudah', durasiPerlawanan: 15 },
  sedang: { tingkatKesulitan: 'Sedang', durasiPerlawanan: 20 },
  besar: { tingkatKesulitan: 'Susah', durasiPerlawanan: 30 },
  monster: { tingkatKesulitan: 'Sangat Susah', durasiPerlawanan: 60 }
};
for (const [idUk, exp] of Object.entries(ekspektasiUkuran)) {
  const cfgUk = ctx.AIK.ambilAturanUkuranIkan(idUk);
  if (!cfgUk || cfgUk.tingkatKesulitan !== exp.tingkatKesulitan || cfgUk.durasiPerlawanan !== exp.durasiPerlawanan) {
    throw new Error('Aturan ukuran ikan tidak sesuai untuk ' + idUk + ': ' + JSON.stringify(cfgUk));
  }
}

// Uji siklus penuh strike pemancing -> tarikan joran melengkung & putar reel -> lepas kail -> masuk ke koja
const pemancingStrikeUji = sisDanau.daftarPemancing[1];
const jmlKojaAwal = pemancingStrikeUji.koja.userData.koja.jumlahIkan;
const skUji = ctx.DN_M.picuStrikePemancing(1, 'kecil');
if (!skUji || skUji.durasiTarung !== 15) {
  throw new Error('picuStrikePemancing gagal menerapkan durasi perlawanan 15 detik untuk ikan kecil');
}
const tahapStrikeTerlihat = new Set();
let joranMelengkung = false;
for (let ts = 0; ts < 210; ts++) {
  ctx.DN_M.perbaruiSistemDanau(0.1, 3.0 + ts * 0.1);
  if (skUji.aktif) tahapStrikeTerlihat.add(skUji.tahap);
  if (pemancingStrikeUji.joran.userData.joranPancing.seg3Grup.rotation.x > 0.25) joranMelengkung = true;
}
if (!tahapStrikeTerlihat.has('strike_tarik') || !tahapStrikeTerlihat.has('tangkap_lepas_kail') || !tahapStrikeTerlihat.has('masukkan_koja') || !joranMelengkung) {
  throw new Error('Siklus animasi strike_fish / lengkung joran tidak lengkap: ' + JSON.stringify({ tahap: [...tahapStrikeTerlihat], joranMelengkung }));
}
if (pemancingStrikeUji.koja.userData.koja.jumlahIkan <= jmlKojaAwal) {
  throw new Error('Ikan hasil strike gagal dimasukkan ke dalam koja pemancing');
}

// Uji Kamera POV Ikan di dalam air (kamera/kamera.js mode 'ikan' & UI menu)
if (!ctx.ATURAN_KAMERA.mode.ikan || !ctx.ATURAN_KAMERA.mode.ikan.dalamAir) {
  throw new Error('Mode kamera POV ikan dalam air belum terdaftar di ATURAN_KAMERA.mode');
}
const camIkanMock = { position: { x: 0, y: 0, z: 0, set(x,y,z){ Object.assign(this,{x,y,z}); } }, lookAt(){}, updateProjectionMatrix(){}, fov: 35, near: 1, far: 5000 };
const ctrlCamIkan = ctx.buatPengontrolKamera(THREE, camIkanMock);
const targetIkanCam = ctx.DN_M.ambilTargetKameraIkan();
if (!targetIkanCam) throw new Error('ambilTargetKameraIkan tidak mengembalikan ikan target');
ctrlCamIkan.aturMode('ikan', { diPeta: true, instan: true });
ctrlCamIkan.perbarui(0.05, { karakter: targetIkanCam, diPeta: true, tinggiTanah: () => -3.5, mukaAir: -1.2, waktu: 1.0 });
if (camIkanMock.position.y >= -1.2 || camIkanMock.position.y <= -3.5) {
  throw new Error('Kamera POV ikan gagal berada di dalam air di atas dasar danau: y=' + camIkanMock.position.y);
}
if (!html.includes('panelMemancingIkan') || !html.includes('tombolKameraIkan') || !html.includes('pilihUkuranStrike') || !html.includes('tombolPicuStrike')) {
  throw new Error('Menu UI Memancing, Aturan Size Ikan, & Kamera POV Ikan belum lengkap di index.html');
}

// 12q. Uji 10 Karakter Hantu + 10 File Animasi Masing-Masing + Penempatan di Hutan Belakang Kuburan & Hutan Lebat Gunung Dekat Curug
const daftarHantuWajib = [
  { nama: 'Pocong',              berkasKar: 'karakter/hantu/pocong.js',              berkasAnim: 'animasi/hantu/pocong.js',              gerak: 'hantu_pocong' },
  { nama: 'Kuntilanak',          berkasKar: 'karakter/hantu/kuntilanak.js',          berkasAnim: 'animasi/hantu/kuntilanak.js',          gerak: 'hantu_kuntilanak' },
  { nama: 'Tuyul',               berkasKar: 'karakter/hantu/tuyul.js',               berkasAnim: 'animasi/hantu/tuyul.js',               gerak: 'hantu_tuyul' },
  { nama: 'Genderewo',           berkasKar: 'karakter/hantu/genderewo.js',           berkasAnim: 'animasi/hantu/genderewo.js',           gerak: 'hantu_genderewo' },
  { nama: 'Sundel Bolong',       berkasKar: 'karakter/hantu/sundelbolong.js',        berkasAnim: 'animasi/hantu/sundelbolong.js',        gerak: 'hantu_sundelbolong' },
  { nama: 'Lampor',              berkasKar: 'karakter/hantu/lampor.js',              berkasAnim: 'animasi/hantu/lampor.js',              gerak: 'hantu_lampor' },
  { nama: 'Banaspati',           berkasKar: 'karakter/hantu/banaspati.js',           berkasAnim: 'animasi/hantu/banaspati.js',           gerak: 'hantu_banaspati' },
  { nama: 'Kuyang',              berkasKar: 'karakter/hantu/kuyang.js',              berkasAnim: 'animasi/hantu/kuyang.js',              gerak: 'hantu_kuyang' },
  { nama: 'Tengkorak',           berkasKar: 'karakter/hantu/tengkorak.js',           berkasAnim: 'animasi/hantu/tengkorak.js',           gerak: 'hantu_tengkorak' },
  { nama: 'Hantu Suster Ngesot', berkasKar: 'karakter/hantu/hantu_suster_ngesot.js', berkasAnim: 'animasi/hantu/hantu_suster_ngesot.js', gerak: 'hantu_suster_ngesot' }
];
for (const hw of daftarHantuWajib) {
  if (!fs.existsSync(hw.berkasKar) || !skripHtml.includes(hw.berkasKar)) {
    throw new Error('File karakter hantu belum ada atau belum dimuat di index.html: ' + hw.berkasKar);
  }
  if (!fs.existsSync(hw.berkasAnim) || !skripHtml.includes(hw.berkasAnim)) {
    throw new Error('File animasi hantu belum ada atau belum dimuat di index.html: ' + hw.berkasAnim);
  }
  if (typeof ctx.DA[hw.gerak] !== 'function') {
    throw new Error('Fungsi animasi hantu belum terdaftar di DAFTAR_ANIMASI: ' + hw.gerak);
  }
  const dtHw = ctx.T.find(tk => tk && tk.nama === hw.nama);
  if (!dtHw) throw new Error('Karakter hantu belum terdaftar di DAFTAR_TOKOH: ' + hw.nama);
  const rlHw = ctx.RL.ambilRoleKarakter(hw.nama);
  if (!rlHw || rlHw.idRole !== 'hantu') throw new Error('Role hantu belum terdaftar di sistem/role.js: ' + hw.nama);
}
if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b && b.nama === 'Hutan Keramat')) {
  throw new Error('Area Hutan Keramat belum terdaftar di DAFTAR_BANGUNAN');
}
if (!ctx.JL_DATA.DAFTAR_JALAN.some(j => j && j.id === 'setapak_hutan_keramat')) {
  throw new Error('Jalan Setapak Hutan Keramat belum terdaftar di DAFTAR_JALAN');
}
const sisHantu = ctx.HT.SISTEM_HANTU;
if (!sisHantu.aktif || sisHantu.daftarHantu.length !== 10) {
  throw new Error('Jumlah hantu aktif di Hutan Keramat harus 10: ' + sisHantu.daftarHantu.length);
}
const adaBelakangKuburan = sisHantu.daftarHantu.some(h => h.pusatX < -270 && h.pusatZ > -70 && h.pusatZ < 20);
const adaGunungCurug = sisHantu.daftarHantu.some(h => h.pusatX >= -280 && h.pusatZ < -150);
if (!adaBelakangKuburan || !adaGunungCurug) {
  throw new Error('Hantu belum tersebar di kedua zona (belakang kuburan & hutan gunung dekat curug)');
}
const htUji = sisHantu.daftarHantu[0];
const posHt0 = { x: htUji.aktor.position.x, z: htUji.aktor.position.z };
ctx.HT.perbaruiSistemHantu(0.5, 2.0);
const posHt1 = { x: htUji.aktor.position.x, z: htUji.aktor.position.z };
if (Math.hypot(posHt1.x - posHt0.x, posHt1.z - posHt0.z) < 0.05) {
  throw new Error('Patroli & animasi hantu di sistem/hantu.js tidak bergerak');
}
// Verifikasi visual khusus Kuyang (skala badan tidak menyusut 0.01), Lampor (keranda melayang), & Banaspati (bola api melayang)
const karKuyangUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Kuyang'));
const karLamporUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Lampor'));
const karBanaspatiUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Banaspati'));
if (!karKuyangUji.userData.organKuyang || karKuyangUji.userData.sendi.badan.scale.x < 0.5) {
  throw new Error('Visual Kuyang masih terlalu kecil/menyusut pada sendi badan');
}
if (!karLamporUji.userData.kerandaLampor) {
  throw new Error('Visual Lampor harus berbentuk keranda mayat yang melayang');
}
if (!karBanaspatiUji.userData.apiBanaspati || !karBanaspatiUji.userData.apiBanaspati.lidah) {
  throw new Error('Visual Banaspati harus berbentuk bola api yang melayang');
}
const apiB = karBanaspatiUji.userData.apiBanaspati;
if (!apiB.daftarLidah || apiB.daftarLidah.length < 10 || typeof apiB.perbarui !== 'function') {
  throw new Error('Efek api Banaspati harus memiliki lapisan lidah api dinamis & metode perbarui');
}
if (!apiB.partikel || !apiB.partikel.poolPercikan || !apiB.partikel.poolPercikan.some(p => p.aktif)) {
  throw new Error('Banaspati harus memiliki sistem partikel percikan api yang aktif');
}
if (!apiB.partikel.poolAsap || !apiB.partikel.poolAsap.some(p => p.aktif)) {
  throw new Error('Banaspati harus memiliki partikel asap api yang aktif');
}
const pLidahSebelum = apiB.daftarLidah[0].obj.position.y;
apiB.perbarui(0.12, { waktu: 2.35 });
const pLidahSesudah = apiB.daftarLidah[0].obj.position.y;
if (Math.abs(pLidahSesudah - pLidahSebelum) < 1e-4) {
  throw new Error('Animasi turbulensi lidah api Banaspati tidak bergerak saat diperbarui');
}

// 12r. Uji Bangunan Sekolah realistis (Kelas A/B/C, Toilet Putra/Putri, R. Kepala Sekolah, Ruang Guru, UKS, Pagar & Gerbang) + Guru, Kepala Sekolah, & 20 Murid bernama
const skripSekolahWajib = [
  'karakter/guru.js',
  'karakter/kepala_sekolah.js',
  'karakter/murid.js',
  'karakter/murid/murid_adit.js', 'karakter/murid/murid_alya.js', 'karakter/murid/murid_bayu.js', 'karakter/murid/murid_citra.js',
  'karakter/murid/murid_dani.js', 'karakter/murid/murid_elsa.js', 'karakter/murid/murid_farhan.js', 'karakter/murid/murid_hana.js',
  'karakter/murid/murid_ilham.js', 'karakter/murid/murid_intan.js', 'karakter/murid/murid_kevin.js', 'karakter/murid/murid_kirana.js',
  'karakter/murid/murid_lukman.js', 'karakter/murid/murid_melati.js', 'karakter/murid/murid_naufal.js', 'karakter/murid/murid_putri.js',
  'karakter/murid/murid_rendi.js', 'karakter/murid/murid_salma.js', 'karakter/murid/murid_tegar.js', 'karakter/murid/murid_zahra.js'
];
for (const bs of skripSekolahWajib) {
  if (!skripHtml.includes(bs)) throw new Error('Berkas karakter sekolah belum dimuat di index.html: ' + bs);
}
const daftarMuridUji = vm.runInContext('DAFTAR_MURID_SEKOLAH', ctx);
if (!Array.isArray(daftarMuridUji) || daftarMuridUji.length !== 20) {
  throw new Error('Jumlah murid Sekolah harus 20 anak di karakter/murid.js; aktual=' + (daftarMuridUji ? daftarMuridUji.length : 0));
}
const namaSekolahWajib = ['Kepala Sekolah', 'Guru', ...daftarMuridUji.map(m => m.nama)];
const daftarAktorSekolah = vm.runInContext('AKTOR_BANGUNAN', ctx);
for (const nmS of namaSekolahWajib) {
  if (!ctx.T.find(tk => tk && tk.nama === nmS)) throw new Error('Karakter Sekolah belum terdaftar di DAFTAR_TOKOH: ' + nmS);
  const rlS = ctx.RL.ambilRoleKarakter(nmS);
  if (!rlS || rlS.lokasiTugas !== 'Sekolah') throw new Error('Role karakter Sekolah belum terdaftar di sistem/role.js: ' + nmS);
  if (!daftarAktorSekolah.some(ak => ak && ak.userData && ak.userData.nama === nmS)) {
    throw new Error('Karakter Sekolah belum di-spawn di bangunan Sekolah: ' + nmS);
  }
}
const pintuSekolahWajib = ['RUANG KELAS A', 'R. KEPALA SEKOLAH', 'RUANG GURU', 'RUANG KELAS B', 'Pintu Ruang UKS', 'Pintu Toilet Putra', 'Pintu Toilet Putri', 'Pintu Ruang Kelas C', 'Gerbang Utama Sekolah'];
for (const ps of pintuSekolahWajib) {
  if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === ps)) throw new Error('Pintu fungsional Sekolah belum terdaftar: ' + ps);
}
const pKelasAUji = ctx.PT.DAFTAR_PINTU.find(p => p.nama === 'RUANG KELAS A');
ctx.PT.aturModePintu('tutup');
ctx.PT.perbaruiBangunan(1, { x: pKelasAUji.xDunia, z: pKelasAUji.zDunia + 1.5 }, 3.2);
if (M.pijakan(pKelasAUji.xDunia, pKelasAUji.zDunia) !== null) throw new Error('Pintu Ruang Kelas A tertutup harus menghalangi jalan masuk');
ctx.PT.aturModePintu('otomatis');
ctx.PT.perbaruiBangunan(1, { x: pKelasAUji.xDunia, z: pKelasAUji.zDunia + 1.5 }, 3.5);
if (M.pijakan(pKelasAUji.xDunia, pKelasAUji.zDunia) === null) throw new Error('Pintu Ruang Kelas A tidak terbuka saat karakter mendekat');
// Pastikan tiap ruang Sekolah (Kelas A, Kepala Sekolah, Ruang Guru, UKS, Toilet, Kelas C) memiliki ruang jalan internal yang dapat dipijak
for (const [labelR, rx, rz] of [
  ['Ruang Kelas A', 48.0, -197.8],
  ['Ruang Kepala Sekolah', 57.5, -198.2],
  ['Ruang Guru', 63.0, -198.2],
  ['Ruang UKS', 43.2, -191.5],
  ['Toilet Putra', 43.2, -185.2],
  ['Toilet Putri', 43.2, -181.2],
  ['Ruang Kelas C', 76.2, -188.5]
]) {
  if (M.pijakan(rx, rz) === null) throw new Error('Area dalam ruangan Sekolah terhalang/tidak bisa dimasuki: ' + labelR);
}
ctx.PT.perbaruiBangunan(2, { x: 0, z: 0 }, 4.0);

// 12s. Uji 4 karakter & 4 bangunan layanan otomotif/BBM (Tambal ban, Bengkel motor, Bengkel mobil, Pom bensin)
for (const bsLayanan of [
  'karakter/tukang_tambalban.js',
  'karakter/montir_motor.js',
  'karakter/montir_mobil.js',
  'karakter/pegawai_pom_bensin.js'
]) {
  if (!skripHtml.includes(bsLayanan)) throw new Error('Berkas karakter layanan belum dimuat di index.html: ' + bsLayanan);
}
for (const [nmL, lokL] of [
  ['Tukang Tambal Ban', 'Tambal ban'],
  ['Montir Motor', 'Bengkel motor'],
  ['Montir Mobil', 'Bengkel mobil'],
  ['Pegawai Pom Bensin', 'Pom bensin']
]) {
  if (!ctx.T.find(tk => tk && tk.nama === nmL)) throw new Error('Karakter layanan belum terdaftar di DAFTAR_TOKOH: ' + nmL);
  const rlL = ctx.RL.ambilRoleKarakter(nmL);
  if (!rlL || rlL.lokasiTugas !== lokL) throw new Error('Role karakter layanan salah lokasi di role.js: ' + nmL);
  if (!daftarAktorSekolah.some(ak => ak && ak.userData && ak.userData.nama === nmL)) {
    throw new Error('Karakter layanan belum di-spawn di bangunannya: ' + nmL);
  }
}
for (const nmPintuL of ['Pintu Ruang Tunggu Bengkel Motor', 'Pintu Kantor Bengkel Mobil', 'Pintu Kantor SPBU', 'Pintu Toilet SPBU']) {
  if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === nmPintuL)) throw new Error('Pintu fungsional layanan belum terdaftar: ' + nmPintuL);
}
if (M.pijakan(182.0, -32.2) === null || M.pijakan(220.0, -33.0) === null || M.pijakan(262.0, -33.0) === null || M.pijakan(312.0, -42.5) === null) {
  throw new Error('Area dalam Tambal ban / Bengkel motor / Bengkel mobil / Kantor Pom bensin terhalang kolisi');
}

// 12t. Uji auto-fit ukuran font pelang nama bangunan agar tulisan panjang tidak pernah terpotong
const cariPapanTeks = (obj, teksCari) => {
  if (!obj) return null;
  if (obj.userData && obj.userData.teksPapan === teksCari) return obj;
  for (const ch of (obj.children || [])) {
    const d = cariPapanTeks(ch, teksCari);
    if (d) return d;
  }
  return null;
};
const mPosRonda = ctx.BE.buatModelBangunan(THREE, 'Pos ronda');
const mPeternakan = ctx.BE.buatModelBangunan(THREE, 'Peternakan');
const mTambal = ctx.BE.buatModelBangunan(THREE, 'Tambal ban');
const mSawah = ctx.BE.buatModelBangunan(THREE, 'Sawah & kebun sayur');
const pPendek = cariPapanTeks(mPosRonda, 'POS RONDA');
const pPanjang = cariPapanTeks(mPeternakan, 'PETERNAKAN KAMBING & SAPI');
const pTambal = cariPapanTeks(mTambal, 'TAMBAL BAN & ISI ANGIN');
const pSawah = cariPapanTeks(mSawah, 'SAWAH & KEBUN SAYUR');
if (!pPendek || !pPanjang || !pTambal || !pSawah ||
    pPanjang.userData.ukuranFont >= pPendek.userData.ukuranFont ||
    pTambal.userData.ukuranFont >= pPendek.userData.ukuranFont ||
    pSawah.userData.ukuranFont >= pPendek.userData.ukuranFont) {
  throw new Error('Fungsi tulisan() belum mengecilkan ukuran font untuk pelang nama panjang agar tidak terpotong');
}

// 12u. Uji Warung Kopi realistis & karakter Ibu Warung (karakter/ibu_warung.js)
if (!skripHtml.includes('karakter/ibu_warung.js')) {
  throw new Error('Berkas karakter/ibu_warung.js belum dimuat di index.html');
}
if (!ctx.T.find(tk => tk && tk.nama === 'Ibu Warung')) {
  throw new Error('Karakter Ibu Warung belum terdaftar di DAFTAR_TOKOH');
}
const rlIbuW = ctx.RL.ambilRoleKarakter('Ibu Warung');
if (!rlIbuW || rlIbuW.lokasiTugas !== 'Warung') {
  throw new Error('Role Ibu Warung belum terdaftar untuk lokasi Warung di sistem/role.js');
}
if (!daftarAktorSekolah.some(ak => ak && ak.userData && ak.userData.nama === 'Ibu Warung')) {
  throw new Error('Karakter Ibu Warung belum di-spawn di Warung Kopi');
}
if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === 'Pintu Dapur Warung Kopi')) {
  throw new Error('Pintu Dapur Warung Kopi belum terdaftar di DAFTAR_PINTU');
}
if (M.pijakan(-50.0, -36.0) === null || M.pijakan(-50.0, -31.8) === null) {
  throw new Error('Area dalam dapur atau koridor teras Warung Kopi terhalang kolisi');
}

// 12v. Uji Sistem Masjid (tanpa alas kaki otomatis, Marbot berkemoceng & bebas tembus dinding, adegan Shalat beralas Sajadah),
//      Animasi Profesi Seluruh Karakter, & Gedung Pusat Kota RYULAB CITY TOWER
if (typeof ctx.PR.kemoceng !== 'function' || typeof ctx.PR.sajadah !== 'function') {
  throw new Error('Properti kemoceng atau sajadah belum terdaftar di DAFTAR_PROPERTI');
}
for (const nmAnimBaru of [
  'bersih_kemoceng', 'shalat', 'tabuh_bedug', 'mengajar', 'kerja_kantor', 'belajar_kelas',
  'istirahat_uks', 'bermain_halaman', 'melayani_dagang', 'kasir_pos', 'tambal_ban',
  'servis_motor', 'servis_mobil', 'isi_bensin', 'racik_kopi', 'bertani', 'siaga_damkar',
  'pantau_sar', 'metik_teh', 'mendaki'
]) {
  if (!ctx.DA[nmAnimBaru]) throw new Error('Animasi tugas baru belum terdaftar: ' + nmAnimBaru);
}
// Uji aturan lepas alas kaki otomatis saat karakter pemain bersepatu masuk ke dalam Masjid & pakai kembali saat keluar
const karPemainMasjid = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pemuda'));
if (!karPemainMasjid.userData.alasKaki || karPemainMasjid.userData.alasKaki.daftarSepatu.length !== 2) {
  throw new Error('Karakter tidak memiliki pasangan mesh sepatu & telapak untuk lepas alas kaki');
}
karPemainMasjid.position.set(-112, 0.17, -94);
ctx.MS.terapkanAturanAlasKakiMasjid(karPemainMasjid);
if (!karPemainMasjid.userData.tanpaAlasKaki || karPemainMasjid.userData.alasKaki.daftarSepatu.some(m => m.visible) || !karPemainMasjid.userData.alasKaki.daftarTelapak.every(m => m.visible)) {
  throw new Error('Karakter di dalam Masjid harus otomatis melepas alas kaki (sepatu tersembunyi, telapak terlihat)');
}
karPemainMasjid.position.set(-112, 0.17, -75);
ctx.MS.terapkanAturanAlasKakiMasjid(karPemainMasjid);
if (karPemainMasjid.userData.tanpaAlasKaki || !karPemainMasjid.userData.alasKaki.daftarSepatu.every(m => m.visible)) {
  throw new Error('Karakter yang keluar dari Masjid harus otomatis memakai kembali alas kakinya');
}
// Uji Marbot berkemoceng (tidak menembus dinding barat x=-9.8) & adegan Shalat Berjamaah di atas Sajadah
const sisMasjid = ctx.MS.SISTEM_MASJID;
if (!sisMasjid.aktif || !sisMasjid.marbot || !sisMasjid.marbot.aktor || sisMasjid.jamaahShalat.length < 3) {
  throw new Error('Sistem Masjid (Marbot & Jamaah Shalat Berjamaah) belum aktif terdaftar');
}
if (!sisMasjid.marbot.aktor.userData.alatKemoceng || sisMasjid.marbot.aktor.position.x < -8.5) {
  throw new Error('Marbot harus memegang kemoceng & berada aman di dalam ruang sholat (tidak menembus dinding)');
}
const mbX0 = sisMasjid.marbot.aktor.position.x;
ctx.MS.perbaruiSistemMasjid(0.25, 3.2, { pemain: karPemainMasjid });
if (Math.abs(sisMasjid.marbot.aktor.position.x - mbX0) < 0.01) {
  throw new Error('Marbot tidak bergerak membersihkan Masjid dengan kemoceng');
}
if (!sisMasjid.jamaahShalat.every(j => j.aktor.userData.tanpaAlasKaki)) {
  throw new Error('Seluruh jamaah shalat di dalam Masjid harus tanpa alas kaki');
}
// Uji Gedung Pusat Kota RYULAB CITY TOWER (plang merah tulisan putih & pintu lobi geser otomatis)
const mPusatKota = ctx.BE.buatModelBangunan(THREE, 'Pusat kota');
const plangRyulab = cariPapanTeks(mPusatKota, 'RYULAB CITY TOWER');
if (!plangRyulab) throw new Error('Plang nama RYULAB CITY TOWER belum terpasang di gedung Pusat kota');
if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === 'Pintu Lobi Ryulab City Tower')) {
  throw new Error('Pintu Lobi Ryulab City Tower belum terdaftar di DAFTAR_PINTU');
}
if (M.pijakan(60.0, -109.0) === null) {
  throw new Error('Area dalam lobi RYULAB CITY TOWER terhalang/tidak dapat dimasuki');
}

// 12w. Uji sistem/ai_autofix.js: keputusan pemulihan otomatis (reroute -> lompat fase -> respawn)
//      untuk Hansip stuck di ambil_motor_kantor_polisi, Mobil Derek Polantas stuck di menuju_tkp, & koordinat NaN
if (!skripHtml.includes('sistem/ai_autofix.js')) {
  throw new Error('sistem/ai_autofix.js belum dimuat di index.html');
}
ctx.AF.resetAIAutoFix();
const karAfHsp = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
karAfHsp.position.set(155.5, 0.12, -168.5);
const motAfHsp = { position: { x: 10.0, y: 0.12, z: -8.0, set(x, y, z) { Object.assign(this, { x, y, z }); } }, rotation: { x: 0, y: 0, z: 0 }, userData: { kendaraanKecelakaan: true, sedangKecelakaan: true } };
const unitAfHsp = {
  id: 'hansip_autofix_uji',
  peran: 'utama',
  hansip: karAfHsp,
  motorHansip: motAfHsp,
  fase: 'ambil_motor_kantor_polisi',
  posStandby: { x: 54.0, y: 0.61, z: 112.0, rotY: 0 },
  posMotorAwal: { x: 58.2, y: 0.12, z: 114.8, rotY: 0 },
  ruteJalan: [],
  idxRute: 0,
  navState: { timerStuck: 0, waktuStuckTotal: 0, jalurDetour: [] }
};
const daftarHspAsli = vm.runInContext('DAFTAR_HANSIP_AI', ctx);
daftarHspAsli.push(unitAfHsp);
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 500.0, pijakanDasar: () => 0.12 });
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 504.5, pijakanDasar: () => 0.12 }); // Tahap 1: reroute_unstick
karAfHsp.position.set(155.5, 0.12, -168.5); // simulasi tetap tertahan di lokasi sama
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 509.2, pijakanDasar: () => 0.12 }); // Tahap 2: lompat_fase_ambil_motor
if (unitAfHsp.fase !== 'naik_motor_kantor_polisi' || motAfHsp.userData.sedangKecelakaan) {
  throw new Error('ai_autofix.js gagal memulihkan Hansip yang stuck di fase ambil_motor_kantor_polisi: ' + unitAfHsp.fase);
}
daftarHspAsli.pop();

// Uji Mobil Derek Polantas stuck di fase menuju_tkp -> dipulihkan otomatis ke siaga / TKP
const karAfPol = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Polisi Lalu Lintas'));
const mobAfDerek = { position: { x: 40.0, y: 0.1, z: -8.0, set(x, y, z) { Object.assign(this, { x, y, z }); } }, rotation: { x: 0, y: 0, z: 0 }, userData: { mobilPolisiLaluLintas: { aturSirine() {} } } };
const unitAfPol = {
  id: 'polantas_autofix_uji',
  polisi: karAfPol,
  mobilCarrier: mobAfDerek,
  fase: 'menuju_tkp',
  misiLaka: null,
  posMobilAwal: { x: 139.5, y: 0.1, z: -166.5, rotY: 0 },
  posKantorStandby: { x: 141.5, y: 0.1, z: -183.4, rotY: 0 },
  navState: { timerStuck: 0 }
};
ctx.PL.DAFTAR_POLISI_LALULINTAS.push(unitAfPol);
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 600.0, pijakanDasar: () => 0.12 });
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 604.5, pijakanDasar: () => 0.12 }); // Tahap 1: reroute_polantas
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 609.2, pijakanDasar: () => 0.12 }); // Tahap 2: batalkan_misi_siaga
if (unitAfPol.fase !== 'siaga' || Math.hypot(mobAfDerek.position.x - 139.5, mobAfDerek.position.z - (-166.5)) > 1.0) {
  throw new Error('ai_autofix.js gagal memulihkan Mobil Derek Polantas yang stuck di fase menuju_tkp');
}
ctx.PL.DAFTAR_POLISI_LALULINTAS.pop();

// Uji koordinat error fatal (NaN) pada Warga NPC -> langsung respawn ke koordinat aman
const karAfNpc = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Ibu'));
karAfNpc.position.set(NaN, 0.1, NaN);
const entAfNpc = { id: 'npc_nan_uji', nama: 'Warga NaN', karakter: karAfNpc, sedangBerjalan: true, jadwal: ['perumahan'], indeksJadwal: 0, rute: [], indeksRute: 0, navState: { timerStuck: 0 } };
ctx.AI.DAFTAR_NPC_AI.push(entAfNpc);
ctx.AF.perbaruiAIAutoFix(0.1, { waktu: 615.0, pijakanDasar: () => 0.12 });
if (!Number.isFinite(karAfNpc.position.x) || !Number.isFinite(karAfNpc.position.z)) {
  throw new Error('ai_autofix.js gagal melakukan respawn otomatis saat NPC mengalami koordinat NaN');
}
ctx.AI.DAFTAR_NPC_AI.pop();
const ringAf = ctx.AF.ambilRingkasanAIAutoFix();
if (ringAf.totalPerbaikan < 5 || ringAf.totalRespawn < 1) {
  throw new Error('Ringkasan riwayat keputusan AI_AUTOFIX tidak tercatat lengkap: ' + JSON.stringify(ringAf));
}
ctx.AF.resetAIAutoFix();

// 12x. Uji RYULAB CITY TOWER: Security di depan pintu, Receptionist di lobi, Lift interaktif ke Ruangan Boss,
//      Boss Raden (karakter_boss_raden.js) & 2 Bodyguard tinggi kekar jas hitam kacamata hitam rambut cepak
for (const berkasKar of [
  'karakter/security.js',
  'karakter/receptionist.js',
  'karakter/karakter_boss_raden.js',
  'karakter/bodyguard.js',
  'sistem/lift.js'
]) {
  if (!skripHtml.includes(berkasKar)) throw new Error('Script RYULAB CITY TOWER belum dimuat di index.html: ' + berkasKar);
}
const dtBossRaden = ctx.T.find(tk => tk.nama === 'Boss Raden');
const dtBodyguard = ctx.T.find(tk => tk.nama === 'Bodyguard');
const dtSecurity = ctx.T.find(tk => tk.nama === 'Security');
const dtReceptionist = ctx.T.find(tk => tk.nama === 'Receptionist');
if (!dtBossRaden || dtBossRaden.rambut !== 'mullet' || !dtBossRaden.aksesori.includes('kacamataHitam') || !dtBossRaden.aksesori.includes('dasiMerah') || dtBossRaden.warna.jaket !== 0x162b5c) {
  throw new Error('Definisi karakter Boss Raden (karakter_boss_raden.js) tidak sesuai spesifikasi');
}
if (!dtBodyguard || dtBodyguard.rambut !== 'cepak' || dtBodyguard.gayaBadan !== 'kekar' || (dtBodyguard.tinggi || 1) < 1.15 || !dtBodyguard.aksesori.includes('kacamataHitam')) {
  throw new Error('Definisi karakter Bodyguard tinggi kekar tidak sesuai spesifikasi');
}
if (!dtSecurity || !dtReceptionist) {
  throw new Error('Definisi karakter Security atau Receptionist belum terdaftar');
}
for (const animTower of ['jaga_security', 'terima_tamu', 'bos_eksekutif', 'kawal_bodyguard']) {
  if (!ctx.DA[animTower]) throw new Error('Animasi RYULAB CITY TOWER belum terdaftar: ' + animTower);
}
const daftarAktorTower = vm.runInContext('AKTOR_BANGUNAN', ctx);
const aktorTowerNama = daftarAktorTower.map(a => a && a.userData && a.userData.nama).filter(Boolean);
for (const nmWajib of ['Security RYULAB', 'Receptionist RYULAB', 'Boss Raden (CEO RYULAB)', 'Bodyguard 1', 'Bodyguard 2']) {
  if (!aktorTowerNama.includes(nmWajib)) {
    throw new Error('Aktor RYULAB CITY TOWER belum terpasang di bangunan: ' + nmWajib);
  }
}
const ruangBossAktif = ctx.KR.ruanganAktif(60.0, 31.5, -112.0);
if (!ruangBossAktif || ruangBossAktif.nama !== 'Ruangan Boss RYULAB') {
  throw new Error('Ruangan Boss RYULAB (Penthouse y=31.0) belum terdaftar di DAFTAR_RUANGAN');
}
// Uji pijakan 3D lantai Penthouse Ruangan Boss (pemain tidak jatuh ke lantai dasar)
const karUjiLift = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pemuda'));
karUjiLift.scale.setScalar(0.72);
karUjiLift.position.set(60.0, 0.14, -114.8);
const infoLiftNaik = ctx.LF.cariLiftTerdekat(karUjiLift.position);
if (!infoLiftNaik || !infoLiftNaik.lantaiTujuan || infoLiftNaik.lantaiTujuan.y < 30) {
  throw new Error('Lift RYULAB di Lobi tidak terdeteksi oleh cariLiftTerdekat');
}
if (!ctx.LF.mulaiNaikLift(infoLiftNaik, karUjiLift)) {
  throw new Error('mulaiNaikLift gagal memulai perjalanan naik ke Ruangan Boss');
}
for (let s = 0; s < 60; s++) ctx.LF.perbaruiSistemLift(0.1, { pemain: karUjiLift });
if (ctx.LF.apakahSedangNaikLift() || Math.abs(karUjiLift.position.y - 31.0) > 0.25) {
  throw new Error('Lift gagal mengantar pemain sampai ke Ruangan Boss RYULAB (y=' + karUjiLift.position.y.toFixed(2) + ')');
}
const cekPijakBoss = ctx.KL.gerakDenganKolisi3D({
  x: karUjiLift.position.x,
  y: karUjiLift.position.y,
  z: karUjiLift.position.z,
  nx: karUjiLift.position.x,
  nz: karUjiLift.position.z + 0.4,
  skala: 0.72,
  pijakanDasar: M.tinggiTanahNyataPeta,
  konteks: { aktor: daftarAktorTower, sendi: karUjiLift.userData.sendi }
});
if (Math.abs(cekPijakBoss.lantaiY - 31.0) > 0.15) {
  throw new Error('Lantai 3D Ruangan Boss Penthouse gagal menopang pemain: lantaiY=' + cekPijakBoss.lantaiY);
}
// Uji turun kembali dari Ruangan Boss ke Lobi Lantai 1
karUjiLift.position.set(60.0, 31.0, -114.8);
const infoLiftTurun = ctx.LF.cariLiftTerdekat(karUjiLift.position);
if (!infoLiftTurun || infoLiftTurun.lantaiTujuan.y > 1.0) {
  throw new Error('Lift RYULAB di Ruangan Boss tidak terdeteksi untuk turun ke Lobi');
}
ctx.LF.mulaiNaikLift(infoLiftTurun, karUjiLift);
for (let s = 0; s < 60; s++) ctx.LF.perbaruiSistemLift(0.1, { pemain: karUjiLift });
if (ctx.LF.apakahSedangNaikLift() || Math.abs(karUjiLift.position.y - 0.14) > 0.25) {
  throw new Error('Lift gagal mengantar pemain turun kembali ke Lobi Lantai 1');
}

// 12y. Uji perbaikan posisi mengemudi (Motor/Skuter/Bonceng), kolisi & tinggi tanah Hansip
if (!ctx.DA.duduk_bonceng) {
  throw new Error('Animasi duduk_bonceng untuk pembonceng motor belum terdaftar di animasi/kendaraan.js');
}
// Uji Hansip naik_bangku_pos di rumput berkontur (yTanah = 0.52): kaki tidak boleh tenggelam ke y=0.1
ctx.AI.bersihkanHansipAI();
const hanTanah = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hanTanah.scale.setScalar(0.72);
hanTanah.position.set(48.0, 0.52, 115.5);
const uHanTanah = ctx.AI.daftarkanHansipAI({
  id: 'hansip_tanah_uji',
  peranPos: 'utama',
  hansip: hanTanah,
  posStandby: { x: 55.15, y: 0.61, z: 110.12, rotY: 0 },
  posTanggaDepan: { x: 54.0, y: 0.52, z: 113.8 }
});
uHanTanah.fase = 'naik_bangku_pos';
for (let s = 0; s < 8; s++) {
  ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.52, waktu: 10 + s * 0.05, kolisi3D: false });
}
if (hanTanah.position.y < 0.48) {
  throw new Error('Hansip masih tenggelam ke tanah saat naik_bangku_pos di rumput: y=' + hanTanah.position.y.toFixed(2));
}
// Uji Motor Patroli Hansip yang miring (rollJatuh / rotation.z) langsung ditegakkan saat antar_pulang_berdua & pembonceng memakai duduk_bonceng
const hanSupirUji = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Hansip'));
hanSupirUji.scale.setScalar(0.72);
const motMiringUji = ctx.buatProperti('motorHansip', THREE, null, { x: 65.0, y: 0.1, z: 60.0, putarY: 0 });
motMiringUji.rotation.z = -0.62;
motMiringUji.userData.dinamika = { vx: 2, vz: 1, vRotY: 0.5, sedangJatuh: true, rollJatuh: 1.28 };
motMiringUji.userData.kendaraan.rollJatuh = 1.28;
const uHanSupirUji = ctx.AI.daftarkanHansipAI({
  id: 'hansip_motor_miring_uji',
  peranPos: 'pendamping',
  hansip: hanSupirUji,
  motorHansip: motMiringUji,
  posMotorAwal: { x: 58.4, y: 0.1, z: 113.8, rotY: Math.PI },
  posStandby: { x: 52.85, y: 0.61, z: 110.12, rotY: 0 }
});
uHanSupirUji.fase = 'antar_pulang_berdua';
uHanSupirUji.jalurKendaraan = [{ x: 58.4, z: 113.8 }];
uHanSupirUji.idxKendaraan = 0;
uHanSupirUji.rekanDijemput = uHanTanah;
uHanTanah.fase = 'bonceng_hansip';
uHanTanah.sedangDibonceng = true;
uHanTanah.rekanPenjemput = uHanSupirUji;
ctx.AI.perbaruiSemuaAI(0.05, { pijakanDasar: () => 0.12, waktu: 12.0, kolisi3D: false });
if (Math.abs(motMiringUji.rotation.z) > 0.01 || motMiringUji.userData.kendaraan.rollJatuh !== 0 || Math.abs(hanSupirUji.rotation.z) > 0.01) {
  throw new Error('Motor Patroli Hansip tetap miring / tidak tegak saat dikendarai antar_pulang_berdua');
}
if (hanTanah.userData.poseTerakhir !== 'duduk_bonceng') {
  throw new Error('Pembonceng Hansip 1 tidak menggunakan pose duduk_bonceng: ' + hanTanah.userData.poseTerakhir);
}
ctx.AI.bersihkanHansipAI();

// Uji Traffic AI pengemudi motor: tidak boleh tercampur pose terkapar_pingsan (pinggul condong ke belakang) saat berkendara
ctx.TR.inisialisasiTrafficAI(THREE, null, { tinggiPermukaan: () => 0.1 });
const entMotKonflik = ctx.TR.DAFTAR_KENDARAAN_TRAFFIC_AI.find(k => k && k.jenis === 'motor' && k.pengemudi);
const stKonflik = ctx.PTG.DAFTAR_TARGET_PERTARUNGAN.find(t => t && t.karakter === entMotKonflik.pengemudi);
if (stKonflik) {
  stKonflik.status = 'pingsan';
  ctx.animasikan(entMotKonflik.pengemudi, 'terkapar_pingsan', 0, 0.016);
}
entMotKonflik.status = 'berkendara';
for (let s = 0; s < 5; s++) {
  ctx.TR.perbaruiTrafficAI(0.05, { waktu: 20 + s * 0.05, tinggiPermukaan: () => 0.1 });
  ctx.PTG.perbaruiPertarungan(0.05, { waktu: 20 + s * 0.05, pijakanDasar: () => 0.1 });
}
const sdKonflik = entMotKonflik.pengemudi.userData.sendi;
if (Math.abs(sdKonflik.pinggul.rotation.x) > 0.05 || sdKonflik.badan.rotation.x < 0.28 || (stKonflik && stKonflik.status !== 'sehat')) {
  throw new Error('Pose pengemudi motor Traffic AI masih tercampur terkapar_pingsan saat berkendara: ' + JSON.stringify({
    pinggulRx: sdKonflik.pinggul.rotation.x, badanRx: sdKonflik.badan.rotation.x, status: stKonflik && stKonflik.status
  }));
}
ctx.TR.bersihkanTrafficAI();

// 12z. Uji Upgrade Menyeluruh: 0 Duplikasi Role, 100% Role Tercakup Skenario, 39 Properti Baru,
//      22 Animasi Aktivitas + Sendi Leher, Bangunan Realistis + Bandara, LOD 100% Properti + Preset,
//      Katalog Proyek 1:1 Disk, Aktor Alam (Pemetik teh & Pendaki), & NPC Tujuan Anti False-STUCK
{
  // A. 0 duplikasi tokoh lintas DAFTAR_ROLE & subRole RYULAB / Bandara
  const semuaRole = vm.runInContext('Object.values(DAFTAR_ROLE)', ctx);
  const pernahTokoh = new Map();
  for (const r of semuaRole) {
    for (const tk of (r.tokoh || [])) {
      const k = String(tk).toLowerCase();
      if (pernahTokoh.has(k)) {
        throw new Error(`12z: tokoh duplikat di 2 role (${tk}): ${pernahTokoh.get(k)} & ${r.idRole}`);
      }
      pernahTokoh.set(k, r.idRole);
    }
  }
  // 4 karakter baru terdaftar
  for (const nmBaru of ['Pekerja Pabrik', 'Penjaga Makam', 'Pilot', 'Petugas Bandara']) {
    if (!ctx.T.some(t => t && t.nama === nmBaru)) throw new Error('12z: karakter baru belum dimuat: ' + nmBaru);
  }
  const subBoss = vm.runInContext('ambilSubRoleKarakter("Boss Raden")', ctx);
  if (!subBoss || !subBoss.jabatan) throw new Error('12z: subRole Boss Raden belum tersedia');

  // B. 100% role (42/42) tercakup minimal 1 skenario di DAFTAR_SKENARIO
  if (ctx.SK.DAFTAR_SKENARIO.length < 26) {
    throw new Error('12z: jumlah skenario terlalu sedikit: ' + ctx.SK.DAFTAR_SKENARIO.length);
  }
  for (const r of semuaRole) {
    const coc = ctx.SK.evaluasiSkenarioUntukRole(r.idRole, { waktuHari: 'siang', cuaca: 'cerah' });
    if (!coc || !coc.length) throw new Error('12z: role belum punya skenario di skenario.js: ' + r.idRole);
  }
  for (const wh of ['pagi', 'siang', 'sore', 'malam']) {
    for (const cc of ['cerah', 'hujan']) {
      const ev = ctx.SK.evaluasiSkenarioDunia({ waktuHari: wh, cuaca: cc });
      if (!ev || !Array.isArray(ev.ringkasanSkenario) || ev.ringkasanSkenario.length !== ctx.SK.DAFTAR_SKENARIO.length) {
        throw new Error(`12z: evaluasiSkenarioDunia gagal untuk ${wh}/${cc}`);
      }
    }
  }

  // C. 100% properti di TIPE_PROPERTI punya jarakLOD & 39 properti baru terdaftar
  const semuaTipeKey = Object.keys(ctx.TP.TIPE_PROPERTI);
  for (const pk of semuaTipeKey) {
    if (!ctx.LD.ATURAN_LOD.jarakProperti[pk]) {
      throw new Error('12z: properti belum memiliki entri ATURAN_LOD.jarakProperti: ' + pk);
    }
  }
  for (const pBaru of ['kunciPas', 'paluTambal', 'nozzleBbm', 'teropong', 'radioHt', 'clipboardMedis', 'bukuSpidol', 'scannerKasir', 'keranjangTeh', 'tongkatPendaki', 'cangkul', 'kardusLogistik', 'nampanKopi', 'tasBelanja', 'sapuLidi', 'mesinKonveyor', 'rakPalet', 'siloIndustri', 'rakSelangDamkar', 'tabungApar', 'lokerPetugas', 'mejaKomando', 'rakPeralatanSar', 'kompresorAngin', 'tribunPenonton', 'papanSkor', 'gawangBola', 'lampuStadion', 'gazeboTaman', 'bangkuTaman', 'tempatSampah', 'ayunanTaman', 'perosotanTaman', 'jungkatJungkit', 'komidiPutar', 'rakSepatuMasjid', 'pesawatTerbang', 'mejaCheckin', 'xrayBagasi']) {
    if (typeof ctx.PR[pBaru] !== 'function') throw new Error('12z: properti baru hilang: ' + pBaru);
  }

  // D. 22 animasi baru bebas NaN + distribusi sendi s.leher aktif
  const karAnimUji = ctx.buatKarakter(THREE, ctx.T[0]);
  if (!Array.isArray(karAnimUji.userData.daftarOutline) || !karAnimUji.userData.daftarOutline.length) {
    throw new Error('12z: karakter.js belum mengumpulkan daftarOutline untuk Outline LOD');
  }
  const animBaruList = ['belanja_tawar', 'pilih_barang_rak', 'bayar_kasir', 'ngobrol_santai', 'lindungi_hujan', 'olahraga_jogging', 'senam_peregangan', 'bermain_taman', 'hangatkan_tangan_api', 'beri_pakan_ternak', 'dzikir_duduk', 'tausiah_imam', 'ziarah_doa', 'menyapu_makam', 'hormat_upacara', 'menulis_papan', 'sajikan_pesanan', 'lapor_radio_ht', 'kerja_logistik', 'cek_rekam_medis', 'siaga_medis', 'siaga_barber'];
  for (const na of animBaruList) {
    if (typeof ctx.DA[na] !== 'function') throw new Error('12z: animasi baru tidak terdaftar: ' + na);
    ctx.animasikan(karAnimUji, na, 1.35);
    const sn = karAnimUji.userData.sendi;
    if (!Number.isFinite(sn.pinggul.position.y) || !Number.isFinite(sn.kepala.rotation.y) || !Number.isFinite(sn.lenganKanan.bahu.rotation.x)) {
      throw new Error('12z: animasi menghasilkan NaN: ' + na);
    }
  }
  // Cek distribusi sendi leher pada 'diam' & 'ngobrol_santai'
  ctx.animasikan(karAnimUji, 'diam', 1.2);
  if (Math.abs(karAnimUji.userData.sendi.leher.rotation.y) < 0.001) {
    throw new Error('12z: sendi s.leher belum digerakkan pada animasi diam');
  }

  // E. Bangunan baru Bandara & pintu fungsional Pabrik / Damkar / Pos SAR / Lapangan / Pemakaman / Masjid / Pusat Kota
  if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b && b.nama === 'Bandara')) {
    throw new Error('12z: bangunan/bandara.js belum terdaftar di DAFTAR_BANGUNAN');
  }
  const namaPintuSet = new Set(ctx.PT.DAFTAR_PINTU.map(p => p && p.nama));
  for (const wajibPintu of ['Gerbang Loading Pabrik', 'Pintu Kantor Pabrik', 'Garasi Damkar 1', 'Pintu Komando Damkar 113', 'Pintu Komando Posko SAR', 'Garasi Logistik Tim SAR', 'Pintu Ruang Ganti Lapangan', 'Pintu Pos Penjaga Pemakaman', 'Pintu Utama Masjid', 'Pintu Utama Bandara', 'Pintu Gate 1 Bandara']) {
    if (!namaPintuSet.has(wajibPintu)) throw new Error('12z: pintu fungsional hilang: ' + wajibPintu);
  }

  // F. Katalog proyek 1:1 cocok dengan file di disk
  const rgKat = ctx.KAT.ringkasanKatalogProyek();
  if (rgKat.total < 480 || rgKat.baru < 70) {
    throw new Error('12z: katalog_proyek.js tidak lengkap: ' + JSON.stringify(rgKat));
  }
  for (const ent of ctx.KAT.DAFTAR_FILE_PROYEK) {
    if (!fs.existsSync(ent.path)) throw new Error('12z: file di katalog_proyek.js tidak ada di disk: ' + ent.path);
  }

  // G. Aktor alam (Pemetik teh & Pendaki) aktif di peta & punya alat tangan/punggung
  const gAlamUji = new THREE.Group();
  const listAlam = ctx.ALM.inisialisasiAktorAlam(THREE, gAlamUji, { tinggiTanah: () => 2.0 });
  if (!listAlam.some(e => e.tokoh === 'Pemetik teh') || !listAlam.some(e => e.tokoh === 'Pendaki')) {
    throw new Error('12z: Pemetik teh / Pendaki gagal di-spawn oleh sistem/alam_aktor.js');
  }
  ctx.ALM.perbaruiAktorAlam(0.05, 5.0, { waktuHari: 'malam', cuaca: 'cerah' });
  const pendakiApi = listAlam.find(e => e.mode === 'api_unggun');
  if (!pendakiApi || pendakiApi.aktor.userData._gerakAktif !== 'hangatkan_tangan_api') {
    throw new Error('12z: Pendaki api unggun tidak menjalankan hangatkan_tangan_api saat malam');
  }

  // H. Simulasi NPC AI tiba di tujuan (Pasar) -> aktivitas belanja_tawar & TIDAK memicu false-STUCK
  const npcAktUji = {
    id: 'uji_aktivitas_12z',
    nama: 'Ibu',
    karakter: karAnimUji,
    sedangBerjalan: false,
    sedangBeraktivitas: true,
    sedangIstirahatMalam: false,
    animasiTujuan: 'belanja_tawar',
    tujuanAktif: 'pasar',
    rute: [],
    indeksRute: 0,
    jadwal: ['pasar', 'supermarket', 'perumahan'],
    navState: { timerStuck: 0 }
  };
  ctx.AI.DAFTAR_NPC_AI.push(npcAktUji);
  vm.runInContext('kumpulkanStatusRealtime({ waktu: 100 })', ctx);
  const snapSt = vm.runInContext('kumpulkanStatusRealtime({ waktu: 120 })', ctx);
  const entSt = snapSt && Array.isArray(snapSt.daftar) ? snapSt.daftar.find(e => e.id === 'npc_uji_aktivitas_12z') : null;
  ctx.AI.DAFTAR_NPC_AI.pop();
  if (!entSt || entSt.tingkat !== 'normal' || !String(entSt.status).includes('belanja_tawar')) {
    throw new Error('12z: NPC beraktivitas tujuan salah ditandai stuck/status: ' + JSON.stringify(entSt));
  }

  // I. Preset LOD & Animation Rate LOD & Face Rig LOD
  const prBefore = ctx.LD.ATURAN_LOD.presetAktif;
  vm.runInContext('aturPresetLOD("performa")', ctx);
  const stLodJauh = vm.runInContext('evaluasiLODAnimasiAktor', ctx)(karAnimUji, 0.016, { posisiKamera: { x: 400, z: 400 } });
  if (stLodJauh.tier !== 'cull' || karAnimUji.visible !== false) {
    throw new Error('12z: Animation LOD gagal meng-cull aktor di jarak jauh');
  }
  vm.runInContext('evaluasiLODAnimasiAktor', ctx)(karAnimUji, 0.016, { posisiKamera: { x: 0, z: 0 } });
  vm.runInContext(`aturPresetLOD("${prBefore}")`, ctx);

  // J. Cek UI baru hadir di index.html
  const html12z = fs.readFileSync('index.html', 'utf8');
  for (const idUi of ['panelSkenarioDunia', 'panelKatalogProyek', 'badgeFpsLod', 'wadahPresetLod', 'infoPerformaWebGL']) {
    if (!html12z.includes(`id="${idUi}"`)) throw new Error('12z: elemen UI baru hilang dari index.html: ' + idUi);
  }
  console.log('12z OK: role:', semuaRole.length, '(0 duplikat), skenario:', ctx.SK.DAFTAR_SKENARIO.length, 'properti:', Object.keys(ctx.PR).length, 'pintu:', ctx.PT.DAFTAR_PINTU.length, 'file:', rgKat.total);
}

// 12aa. Uji menyeluruh 7 sistem simulasi dunia nyata (SPBU, Bengkel Mobil/Motor + Resepsionis,
//       Tambal Ban 1 lubang = 5d + Ranjau Paku, 4 Tukang Parkir, Kebakaran + Isi Air Sungai + Hangus Terisolasi + Tukang Bangunan 24d)
{
  const SIM = ctx.SIM;
  // A. Role (46, 0 duplikat), skenario (34, cakupan 100%), 15 properti baru + LOD, 16 animasi baru NaN-free
  const semuaRoleAA = ctx.RL.ambilSemuaRole();
  if (semuaRoleAA.length < 46) throw new Error('12aa: jumlah role kurang dari 46: ' + semuaRoleAA.length);
  if (ctx.SK.DAFTAR_SKENARIO.length < 34) throw new Error('12aa: jumlah skenario kurang dari 34: ' + ctx.SK.DAFTAR_SKENARIO.length);
  for (const rBaru of ['tukang_parkir', 'tukang_bangunan', 'resepsionis_bengkel', 'supir_damkar']) {
    if (!ctx.RL.DAFTAR_ROLE[rBaru]) throw new Error('12aa: role baru hilang: ' + rBaru);
  }
  const propBaruAA = [
    'stikParkir', 'ranjauPaku', 'banDalamBocor', 'alatPressTambal', 'selangDamkar',
    'selangHisapAir', 'paluTukang', 'kuasCatRoll', 'dongkrakMobil', 'corongOli',
    'papanAntrianServis', 'kerucutParkir', 'puingKebakaran', 'perancahBangunan', 'rambuPakuBahaya'
  ];
  for (const pk of propBaruAA) {
    if (!ctx.PR[pk]) throw new Error('12aa: properti baru belum terdaftar: ' + pk);
    if (!ctx.LD.ATURAN_LOD.jarakProperti[pk]) throw new Error('12aa: properti baru belum ada di ATURAN_LOD.jarakProperti: ' + pk);
  }
  const animBaruAA = [
    'antri_bensin', 'buka_tangki_bensin', 'isi_bensin_nozzle', 'bayar_bensin',
    'daftar_resepsionis', 'layani_antrian_bengkel', 'perbaiki_mobil_kap', 'perbaiki_mobil_kolong', 'perbaiki_motor_mesin',
    'tebar_paku', 'dorong_motor_bocor', 'tambal_ban_detail',
    'atur_parkir', 'sedot_air_damkar', 'semprot_api_damkar', 'renovasi_bangunan'
  ];
  const karAA = ctx.buatKarakter(THREE, ctx.T[0]);
  for (const an of animBaruAA) {
    if (!vm.runInContext(`DAFTAR_ANIMASI["${an}"]`, ctx)) throw new Error('12aa: animasi baru hilang: ' + an);
    ctx.animasikan(karAA, an, 2.35, 0.05);
    const s = karAA.userData.sendi;
    if (!Number.isFinite(s.pinggul.position.y) || !Number.isFinite(s.badan.rotation.x) || !Number.isFinite(s.kepala.rotation.y)) {
      throw new Error('12aa: animasi menghasilkan NaN: ' + an);
    }
  }

  // B. Cek tiang tengah penghalang tx=0 sudah DIHAPUS di bangunan/tambal_ban.js
  const srcTambal = fs.readFileSync('bangunan/tambal_ban.js', 'utf8');
  if (srcTambal.includes('[-4.36, 0, 4.36]')) {
    throw new Error('12aa: tiang tengah penghalang tx=0 masih ada di bangunan/tambal_ban.js');
  }

  // C. Uji aturan presisi 1 lubang bocor = 5.0 detik (press = 5, 10, 15, 20d; total = 16, 21, 26, 31d)
  if (SIM.ATURAN_TAMBAL_BAN.detikPerLubang !== 5.0) throw new Error('12aa: detikPerLubang harus 5.0');
  for (const n of [1, 2, 3, 4]) {
    const d = SIM.hitungDurasiTambal(n);
    if (d.pressPanas !== n * 5 || d.total !== 11 + n * 5) {
      throw new Error(`12aa: durasi tambal ${n} lubang salah: ` + JSON.stringify(d));
    }
  }

  // Bangun ulang peta bersih & traffic AI untuk uji alur penuh end-to-end
  if (!THREE.RingGeometry) THREE.RingGeometry = THREE.CircleGeometry;
  if (!THREE.DodecahedronGeometry) THREE.DodecahedronGeometry = THREE.SphereGeometry;
  if (!THREE.OctahedronGeometry) THREE.OctahedronGeometry = THREE.SphereGeometry;
  if (!THREE.ShapeGeometry) THREE.ShapeGeometry = THREE.PlaneGeometry;
  if (typeof THREE.Group.prototype.remove !== 'function') {
    THREE.Group.prototype.remove = function (...anak) {
      for (const c of anak) {
        const idx = this.children.indexOf(c);
        if (idx >= 0) this.children.splice(idx, 1);
        if (c && c.parent === this) c.parent = null;
      }
      return this;
    };
  }
  const gUjiAA = new THREE.Group();
  vm.runInContext('buatBangunan', ctx)(THREE, gUjiAA);
  const trListAA = vm.runInContext('typeof inisialisasiTrafficAI === "function" ? inisialisasiTrafficAI : null', ctx);
  if (!trListAA) {
    vm.runInContext(fs.readFileSync('sistem/traffic.js','utf8'), ctx);
  }
  const daftarTrAA = vm.runInContext('inisialisasiTrafficAI', ctx)(THREE, gUjiAA, {});
  if (!daftarTrAA || daftarTrAA.length < 4) throw new Error('12aa: armada traffic AI tidak terbentuk');

  // D. Uji 4 Tukang Parkir & respons aba-aba dinamis
  if (SIM.DAFTAR_TUKANG_PARKIR.length !== 4) {
    throw new Error('12aa: jumlah Tukang Parkir harus 4, dapat: ' + SIM.DAFTAR_TUKANG_PARKIR.length);
  }
  SIM.perbaruiTukangParkir(0.05, 1.0, {
    kendaraanPemain: { position: { x: 130.0, y: 0.2, z: -14.2 }, rotation: { y: Math.PI } },
    kecepatanPemain: 0.2
  });
  const tpSuper = SIM.DAFTAR_TUKANG_PARKIR.find(t => t.lokasi === 'Supermarket');
  if (!tpSuper || tpSuper.aba !== 'stop') {
    throw new Error('12aa: Tukang Parkir Supermarket tidak memberi aba STOP saat mobil berhenti dekat: ' + JSON.stringify(tpSuper && tpSuper.aba));
  }

  // E. Uji SPBU: picu NPC isi bensin -> antri -> isi sampai 100% -> keluar kembali berkendara
  const rSpbu = SIM.picuNPCIsiBensin({ dekat: true, bbmAwal: 20 });
  if (!rSpbu.ok) throw new Error('12aa: gagal picu NPC SPBU: ' + JSON.stringify(rSpbu));
  const entSpbu = rSpbu.tiket.entri;
  for (let i = 0; i < 320; i++) SIM.perbaruiSistemSPBU(0.1, i * 0.1);
  if (entSpbu.bbm !== 100 || entSpbu.status !== 'berkendara' || SIM.ambilRingkasanSPBU().totalTerlayani < 1) {
    throw new Error('12aa: alur isi bensin SPBU tidak tuntas: bbm=' + entSpbu.bbm + ' st=' + entSpbu.status);
  }

  // F. Uji Bengkel Mobil: daftar ke Resepsionis Bengkel -> perbaikan -> kondisi 100% -> keluar
  const rBM = SIM.picuMobilRusak({ dekat: true, jenis: 'overheat_mesin', kondisiAwal: 20 });
  if (!rBM.ok) throw new Error('12aa: gagal picu mobil rusak: ' + JSON.stringify(rBM));
  const entBM = rBM.tiket.entri;
  let pernahDaftarBM = false;
  for (let i = 0; i < 480; i++) {
    SIM.perbaruiBengkelMobil(0.1, i * 0.1);
    if (rBM.tiket.terdaftarResepsionis) pernahDaftarBM = true;
  }
  if (!pernahDaftarBM || entBM.kondisi !== 100 || entBM.status !== 'berkendara') {
    throw new Error('12aa: alur bengkel mobil gagal: daftar=' + pernahDaftarBM + ' kond=' + entBM.kondisi + ' st=' + entBM.status);
  }

  // G. Uji Bengkel Motor: daftar ke Resepsionis Bengkel -> bike lift -> kondisi 100% -> keluar
  const rBMtr = SIM.picuMotorRusak({ dekat: true, jenis: 'ganti_oli_servis', kondisiAwal: 22 });
  if (!rBMtr.ok) throw new Error('12aa: gagal picu motor rusak: ' + JSON.stringify(rBMtr));
  const entBMtr = rBMtr.tiket.entri;
  let pernahDaftarMtr = false;
  for (let i = 0; i < 420; i++) {
    SIM.perbaruiBengkelMotor(0.1, i * 0.1);
    if (rBMtr.tiket.terdaftarResepsionis) pernahDaftarMtr = true;
  }
  if (!pernahDaftarMtr || entBMtr.kondisi !== 100 || entBMtr.status !== 'berkendara') {
    throw new Error('12aa: alur bengkel motor gagal: daftar=' + pernahDaftarMtr + ' kond=' + entBMtr.kondisi + ' st=' + entBMtr.status);
  }

  // H. Uji Ranjau Paku -> kendaraan melindas -> ban bocor -> tambal 5 tahap (2 lubang = press 10d!) -> pulih
  SIM.bersihkanSemuaRanjauPaku();
  const paku = SIM.tebarRanjauPaku(165, -8.0, { pelaku: 'Penjahat' });
  if (!paku || SIM.DAFTAR_RANJAU_PAKU.length !== 1) throw new Error('12aa: gagal tebar ranjau paku');
  const entPaku = daftarTrAA.find(e => e.status === 'berkendara' && e.jenis !== 'mobil');
  entPaku.kendaraan.position.set(165, 0.2, -8.0);
  entPaku._cooldownPaku = 0;
  const tiketKena = SIM.periksaRanjauPakuKendaraan(entPaku);
  if (!tiketKena || !entPaku.banBocor || tiketKena.durasi.pressPanas !== tiketKena.jumlahLubang * 5) {
    throw new Error('12aa: kendaraan melindas paku tidak bocor sesuai aturan: ' + JSON.stringify(tiketKena));
  }
  for (let i = 0; i < 650; i++) SIM.perbaruiSistemTambalBan(0.1, i * 0.1);
  if (entPaku.banBocor || entPaku.status !== 'berkendara' || SIM.ambilRingkasanTambalBan().totalDitambal < 1) {
    throw new Error('12aa: proses tambal ban tidak tuntas: bocor=' + entPaku.banBocor + ' st=' + entPaku.status);
  }
  SIM.bersihkanSemuaRanjauPaku();

  // I. Uji Pengecualian KETAT Kebakaran (Masjid, Pemakaman, Kuburan, semua tempat berair DILARANG!)
  const dilarang = ['Masjid', 'Pemakaman', 'Kuburan', 'Danau', 'Pantai', 'Air terjun', 'Jembatan', 'Jembatan pemakaman', 'Sawah & kebun sayur', 'Pemadam kebakaran'];
  for (const nm of dilarang) {
    if (SIM.apakahLokasiBolehTerbakar(nm)) throw new Error('12aa: lokasi terlarang lolos terbakar: ' + nm);
    const tol = SIM.picuKebakaran(nm, 'korsleting_listrik');
    if (tol.ok || !tol.ditolak) throw new Error('12aa: picuKebakaran tidak menolak lokasi terlarang: ' + nm);
  }
  if (SIM.apakahLokasiBolehTerbakar('Titik Sungai', 0, ctx.M.sungaiZ(0))) {
    throw new Error('12aa: koordinat tengah sungai lolos terbakar');
  }
  for (const nmOk of ['Warung', 'Supermarket', 'Pabrik', 'Pusat kota']) {
    if (!SIM.apakahLokasiBolehTerbakar(nmOk)) throw new Error('12aa: lokasi darat valid ditolak terbakar: ' + nmOk);
  }
  if (Object.keys(SIM.PENYEBAB_KEBAKARAN).length !== 7) {
    throw new Error('12aa: jumlah penyebab kebakaran harus 7');
  }

  // J. Uji Penuh Kebakaran Warung: tangki awal 20% -> WAJIB isi air sungai dulu (100%) -> padamkan ->
  //    hangus TERISOLASI (material Supermarket tidak berubah!) -> Tukang Bangunan renovasi 24d -> pulih _matAsli!
  const grupMap = vm.runInContext('GRUP_BANGUNAN_PETA', ctx);
  const meshWarung = [];
  const kumpulM = (n, out) => { if (!n) return; if (n.geometry && n.material && !n.userData.abaikanHangus) out.push(n); if (n.children) n.children.forEach(c => kumpulM(c, out)); };
  (grupMap['Warung'] || []).forEach(g => kumpulM(g, meshWarung));
  const meshSuper = [];
  (grupMap['Supermarket'] || []).forEach(g => kumpulM(g, meshSuper));
  if (meshWarung.length === 0 || meshSuper.length === 0) throw new Error('12aa: GRUP_BANGUNAN_PETA Warung/Supermarket kosong');
  const matAsliWarung0 = meshWarung[0].material;
  const matAsliSuper0 = meshSuper[0].material;
  const warnaSuperSebelum = typeof matAsliSuper0.color === 'number' ? matAsliSuper0.color : (matAsliSuper0.color && matAsliSuper0.color.getHex ? matAsliSuper0.color.getHex() : null);

  const rApi = SIM.picuKebakaran('Warung', 'kompor_gas_bocor', { tangkiAwal: 20, intensitasAwal: 80 });
  if (!rApi.ok || rApi.fase !== 'damkar_menuju_air') {
    throw new Error('12aa: Damkar tangki 20% wajib menuju sungai/danau dulu, dapat: ' + JSON.stringify(rApi));
  }
  let pernahIsiAir = false, pernahSemprot = false, pernahHangus = false, pernahRenov = false;
  for (let i = 0; i < 1200; i++) {
    const t = i * 0.1;
    SIM.perbaruiSistemKebakaran(0.1, t, { izinkanAuto: false, cuaca: 'cerah' });
    SIM.perbaruiTukangBangunan(0.1, t);
    const rg = SIM.ambilRingkasanKebakaran();
    if (rg.kasus) {
      if (rg.kasus.fase === 'damkar_isi_air') pernahIsiAir = true;
      if (rg.kasus.fase === 'damkar_memadamkan') pernahSemprot = true;
      if (rg.kasus.fase === 'hangus_after') {
        pernahHangus = true;
        // Pastikan material Warung di-clone (berbeda dari _matAsli) & material Supermarket TETAP utuh!
        if (meshWarung[0].material === matAsliWarung0 || !(meshWarung[0].userData._hangusFaktor > 0.5)) {
          throw new Error('12aa: efek hangus Warung tidak memakai material clone terisolasi');
        }
        const warnaSuperSaatApi = typeof matAsliSuper0.color === 'number' ? matAsliSuper0.color : (matAsliSuper0.color && matAsliSuper0.color.getHex ? matAsliSuper0.color.getHex() : null);
        if (meshSuper[0].material !== matAsliSuper0 || warnaSuperSaatApi !== warnaSuperSebelum) {
          throw new Error('12aa: material shared Supermarket ikut berubah saat Warung terbakar!');
        }
      }
      if (rg.kasus.fase === 'renovasi') pernahRenov = true;
    } else if (pernahRenov) {
      break;
    }
  }
  if (!pernahIsiAir || !pernahSemprot || !pernahHangus || !pernahRenov) {
    throw new Error(`12aa: siklus kebakaran tidak lengkap: air=${pernahIsiAir} semprot=${pernahSemprot} hangus=${pernahHangus} renov=${pernahRenov}`);
  }
  if (meshWarung[0].material !== matAsliWarung0 || meshWarung[0].userData._matAsli) {
    throw new Error('12aa: material asli Warung tidak dipulihkan pasca renovasi Tukang Bangunan');
  }
  if (SIM.ambilRingkasanRenovasi().totalSelesai < 1) {
    throw new Error('12aa: penghitung renovasi selesai Tukang Bangunan masih 0');
  }

  // K. Cek elemen UI panel baru di index.html & katalog 547 file
  const htmlAA = fs.readFileSync('index.html', 'utf8');
  for (const idUi of ['panelLayananDanDarurat', 'tombolAutoKejadian', 'btnPicuSpbu', 'btnPicuBengkelMobil', 'btnPicuBengkelMotor', 'btnTebarPaku', 'btnPicuKebakaran', 'pilihLokasiKebakaran', 'pilihPenyebabKebakaran', 'btnFokusDamkar']) {
    if (!htmlAA.includes(`id="${idUi}"`)) throw new Error('12aa: elemen UI hilang di index.html: ' + idUi);
  }
  console.log('12aa OK: 7 sistem simulasi lulus! role:', semuaRoleAA.length, 'skenario:', ctx.SK.DAFTAR_SKENARIO.length, 'SPBU/B.Mobil/B.Motor/Tambal(5d/lubang)/Parkir(4)/Kebakaran(isi air->padam->hangus terisolasi->renovasi 24d->pulih)');
}

// 12ab. Uji Evakuasi Penghuni Kebakaran (anti-hangus!) & Prosesi Pemakaman Lengkap 14 Fase + Global Constraint + Outfit Hitam Terisolasi
{
  const PMK = ctx.PMK;
  const SIM = ctx.SIM;

  // A. Role (51, 0 duplikat), skenario (36), 23 properti baru + LOD, 12 animasi baru NaN-free, pintu Ruang Jenazah RS
  const roleAB = ctx.RL.ambilSemuaRole();
  if (roleAB.length < 51) throw new Error('12ab: jumlah role kurang dari 51: ' + roleAB.length);
  if (ctx.SK.DAFTAR_SKENARIO.length < 36) throw new Error('12ab: jumlah skenario kurang dari 36: ' + ctx.SK.DAFTAR_SKENARIO.length);
  for (const rB of ['pengurus_jenazah', 'pak_rt', 'tukang_gali_kubur', 'tukang_ukir_nisan', 'supir_jenazah']) {
    if (!ctx.RL.DAFTAR_ROLE[rB]) throw new Error('12ab: role baru hilang: ' + rB);
  }
  const propBaruAB = [
    'mobilJenazah', 'benderaKuningTangan', 'payungHitam', 'emberGayungJenazah', 'sekopKubur',
    'pahatNisan', 'keranjangBungaTabur', 'kacamataHitamDuka',
    'mejaJenazah', 'lemariPendinginJenazah', 'benderaKuning', 'tendaDuka', 'kursiPelayat',
    'karanganBungaDuka', 'mejaMandikanJenazah', 'jenazahKafan', 'kerandaJenazah',
    'kainKerandaHijau', 'rangkaianBungaKeranda', 'lubangKuburan', 'papanLiangLahat',
    'nisanUkiran', 'taburanBungaMakam'
  ];
  for (const pk of propBaruAB) {
    if (!ctx.PR[pk]) throw new Error('12ab: properti baru belum terdaftar: ' + pk);
    if (!ctx.LD.ATURAN_LOD.jarakProperti[pk]) throw new Error('12ab: properti baru hilang dari LOD: ' + pk);
  }
  const animBaruAB = [
    'panik_kebakaran', 'menangis_duka', 'menenangkan_duka', 'pegang_payung_hitam',
    'mandikan_jenazah', 'kafani_jenazah', 'sholat_jenazah', 'kibar_bendera_kuning',
    'gotong_keranda', 'gali_kubur', 'ukir_nisan', 'tabur_bunga'
  ];
  const karTestAB = ctx.buatKarakter(THREE, ctx.T[0]);
  for (const an of animBaruAB) {
    if (!vm.runInContext(`DAFTAR_ANIMASI["${an}"]`, ctx)) throw new Error('12ab: animasi baru hilang: ' + an);
    ctx.animasikan(karTestAB, an, 3.1, 0.05);
    const s = karTestAB.userData.sendi;
    if (!Number.isFinite(s.pinggul.position.y) || !Number.isFinite(s.badan.rotation.x) || !Number.isFinite(s.kepala.rotation.y)) {
      throw new Error('12ab: animasi menghasilkan NaN: ' + an);
    }
  }
  if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === 'Pintu Ruang Jenazah RS')) {
    throw new Error('12ab: Pintu Ruang Jenazah RS belum terdaftar di DAFTAR_PINTU');
  }
  if (ctx.KAT.DAFTAR_FILE_PROYEK.length < 593) {
    throw new Error('12ab: jumlah file katalog_proyek kurang dari 593: ' + ctx.KAT.DAFTAR_FILE_PROYEK.length);
  }

  // B. Uji Evakuasi Ibu Warung saat Warung terbakar: TIDAK ikut hangus, lari keluar, menangis/panik, lalu kembali masuk!
  vm.runInContext('bersihkanEvakuasiKebakaran()', ctx);
  const semuaAktorAB = vm.runInContext('AKTOR_BANGUNAN', ctx);
  const ibuWarung = semuaAktorAB.find(a => a && a.userData && (a.userData.namaTokoh === 'Ibu Warung' || a.userData.nama === 'Ibu Warung'));
  if (!ibuWarung) throw new Error('12ab: aktor Ibu Warung tidak ditemukan di AKTOR_BANGUNAN');
  const asalIbu = { x: ibuWarung.position.x, z: ibuWarung.position.z };
  const meshIbu = [];
  const kumpulIbu = (n) => { if (!n) return; if (n.geometry && n.material) meshIbu.push(n); if (n.children) n.children.forEach(kumpulIbu); };
  kumpulIbu(ibuWarung);

  const rApiEv = SIM.picuKebakaran('Warung', 'kompor_gas_bocor', { paksa: true, tangkiAwal: 20, intensitasAwal: 80 });
  if (!rApiEv.ok) throw new Error('12ab: gagal picu kebakaran Warung untuk uji evakuasi');
  // Paksa terapkan hangus berat 0.9 ke grup Warung & pastikan 0 mesh Ibu Warung ikut di-clone/hangus!
  const gWarung = vm.runInContext('GRUP_BANGUNAN_PETA["Warung"]', ctx);
  SIM.terapkanHangusBangunan(gWarung, 0.9, true, 0, 1.0);
  if (meshIbu.some(m => m.userData && (m.userData._matAsli || m.userData._hangusFaktor))) {
    throw new Error('12ab: BUG! Mesh Ibu Warung ikut terbakar/dihitamkan oleh terapkanHangusBangunan');
  }
  for (let i = 0; i < 120; i++) PMK.perbaruiEvakuasiKebakaran(0.1, i * 0.1);
  const evIbu = PMK.DAFTAR_EVAKUASI_API.find(e => e.aktor === ibuWarung);
  const pIbuInd = ibuWarung.parent && ibuWarung.parent.position ? ibuWarung.parent.position : { x: 0, z: 0 };
  const jarakIbu = Math.hypot((pIbuInd.x + ibuWarung.position.x) - (-50), (pIbuInd.z + ibuWarung.position.z) - (-35));
  if (!evIbu || evIbu.fase !== 'menonton_panik' || jarakIbu < 7.0 || (ibuWarung.userData._mimikPaksa !== 'menangis' && ibuWarung.userData._mimikPaksa !== 'panik')) {
    throw new Error('12ab: Ibu Warung tidak lari keluar & menonton panik/menangis: jarak=' + jarakIbu.toFixed(1) + ' fase=' + (evIbu && evIbu.fase));
  }
  // Akhiri kebakaran & evakuasi -> Ibu Warung kembali masuk ke posisi counter semula
  PMK.akhiriEvakuasiKebakaran('Warung');
  for (let i = 0; i < 160; i++) PMK.perbaruiEvakuasiKebakaran(0.1, 12 + i * 0.1);
  if (PMK.apakahAktorEvakuasiApi(ibuWarung) || Math.hypot(ibuWarung.position.x - asalIbu.x, ibuWarung.position.z - asalIbu.z) > 0.35) {
    throw new Error('12ab: Ibu Warung gagal kembali ke posisi counter semula pasca renovasi');
  }
  SIM.pulihkanMaterialBangunan(gWarung);
  vm.runInContext('if (_stateApi && _stateApi.kasus) { if (_stateApi.kasus.vfxApi && _stateApi.kasus.vfxApi.hapus) _stateApi.kasus.vfxApi.hapus(); if (_stateApi.kasus.puing && typeof hapusPuingKebakaran === "function") hapusPuingKebakaran(_stateApi.kasus.puing); _stateApi.kasus = null; _stateApi.trukPulang = false; _stateApi.statusPulang = "siaga"; _stateApi.transisiPulang = null; }', ctx);

  // C. Uji Penuh 14 Fase Pemakaman + Global Constraint + Outfit Serba Hitam Terisolasi & Restore!
  const npcSample = ctx.AI.DAFTAR_NPC_AI[0];
  if (!npcSample || !npcSample.karakter || !npcSample.karakter.userData.meshPakaian || !npcSample.karakter.userData.meshPakaian.length) {
    throw new Error('12ab: NPC AI tidak memiliki metadata meshPakaian untuk outfit duka');
  }
  const meshBaju0 = npcSample.karakter.userData.meshPakaian[0].mesh;
  const matBajuAsli0 = meshBaju0.material;
  const karNetralLain = ctx.buatKarakter(THREE, ctx.T[0]);
  const matNetralSebelum = karNetralLain.userData.meshPakaian[0].mesh.material;

  const rPmk = PMK.picuSkenarioPemakaman({ nama: 'Bapak Budi', alasan: 'Uji 12ab', skalaDurasi: 0.25, paksa: true });
  if (!rPmk.ok || !PMK.apakahSedangProsesPemakaman() || !PMK.apakahAktivitasNPCDipauseDuka()) {
    throw new Error('12ab: prosesi pemakaman atau global mourning constraint gagal aktif: ' + JSON.stringify(rPmk));
  }
  // Verifikasi constraint: perbaruiSemuaAI wajib mem-pause aktivitas rutin NPC!
  ctx.AI.perbaruiSemuaAI(0.1, { waktu: 1.0, waktuHari: 'siang' });
  if (npcSample.sedangBerjalan || !String(npcSample.kegiatanSaatIni || '').includes('Melayat pemakaman')) {
    throw new Error('12ab: global mourning constraint gagal mem-pause NPC AI: ' + npcSample.kegiatanSaatIni);
  }

  let cekHitamOk = false;
  let cekKacamataOk = false;
  let cekPapan6 = false;
  let cekGaliPenuh = false;
  let cekTaburOk = false;
  let riwayatTerlihat = [];
  for (let i = 0; i < 600; i++) {
    PMK.perbaruiSistemPemakaman(0.1, i * 0.1);
    const rg = PMK.ambilRingkasanPemakaman();
    if (rg.riwayatFase.length > riwayatTerlihat.length) riwayatTerlihat = rg.riwayatFase.slice();
    if (rg.fase === 'pasang_bendera_kuning_dan_melayat') {
      if (meshBaju0.material !== matBajuAsli0 && karNetralLain.userData.meshPakaian[0].mesh.material === matNetralSebelum) {
        cekHitamOk = true;
      }
      if (npcSample.karakter.userData._kacamataDuka) cekKacamataOk = true;
    }
    if (rg.progresGali >= 100) cekGaliPenuh = true;
    if (rg.jumlahPapan >= 6) cekPapan6 = true;
    if (rg.progresTabur >= 85) cekTaburOk = true;
    if (!rg.aktif) break;
  }
  if (PMK.apakahSedangProsesPemakaman() || riwayatTerlihat.length !== 14) {
    throw new Error('12ab: tidak semua 14 fase pemakaman selesai! aktif=' + PMK.apakahSedangProsesPemakaman() + ' fase=' + riwayatTerlihat.length + ' (' + riwayatTerlihat.join(',') + ')');
  }
  if (!cekHitamOk || !cekKacamataOk || !cekGaliPenuh || !cekPapan6 || !cekTaburOk) {
    throw new Error('12ab: detail prosesi pemakaman tidak lengkap: ' + JSON.stringify({ cekHitamOk, cekKacamataOk, cekGaliPenuh, cekPapan6, cekTaburOk }));
  }
  if (PMK.jumlahAktorBeroutfitDuka() !== 0 || meshBaju0.material !== matBajuAsli0 || npcSample.karakter.userData._kacamataDuka) {
    throw new Error('12ab: outfit duka NPC tidak dipulihkan bersih kembali ke baju biasa pasca pemakaman');
  }
  if (PMK.ambilRingkasanPemakaman().totalPemakaman < 1) {
    throw new Error('12ab: totalPemakaman masih 0');
  }

  // D. Cek UI kontrol pemakaman di index.html
  const htmlAB = fs.readFileSync('index.html', 'utf8');
  for (const idU of ['pilihKorbanPemakaman', 'btnPicuPemakaman', 'btnLompatFasePemakaman', 'btnFokusPemakaman', 'tombolAutoPemakaman', 'statusPemakamanUi']) {
    if (!htmlAB.includes(`id="${idU}"`)) throw new Error('12ab: elemen UI pemakaman hilang: ' + idU);
  }
  console.log('12ab OK: Evakuasi kebakaran (0 karakter hangus!) & Pemakaman 14/14 fase lulus! role:', roleAB.length, 'skenario:', ctx.SK.DAFTAR_SKENARIO.length, 'file:', ctx.KAT.DAFTAR_FILE_PROYEK.length);
}

// 12ac. Uji Regresi Bug Tukang Parkir:
//       - Spawn langsung di koordinat dunia (bukan lokal 0,0,0), menapak aspal Barbershop >= 0.18m & Supermarket >= 0.17m
//       - Kolisi 3D solid (pemain tidak tembus Tukang Parkir)
//       - Saat 'tewas' berhenti total dari atur_parkir (pose terbaring datar -PI/2, pinggul.y <= 0.28, rotasi beku, tidak tembus aspal)
//       - Staf layanan lain (SPBU) juga berhenti beranimasi saat 'tewas'
//       - Penjahat dapat mendeteksi/menyerang Tukang Parkir sehat (dan mengabaikan yang tewas)
//       - Tukang Parkir aktif melawan balik Penjahat (mengurangi HP Penjahat) lalu kembali ke pos parkir & berdiri tegak
{
  const SIM = ctx.SIM;
  const tpDaftar = SIM.DAFTAR_TUKANG_PARKIR;
  const tpBarber = tpDaftar.find(t => t.lokasi === 'Barbershop');
  const tpSuper = tpDaftar.find(t => t.lokasi === 'Supermarket');
  if (!tpBarber || !tpSuper) throw new Error('12ac: Tukang Parkir Barbershop/Supermarket tidak ditemukan');

  // 1. Posisi dunia langsung (bukan bersarang di wrap lokal 0,0,0) & ketinggian aspal akurat
  for (const tp of tpDaftar) {
    if (tp.aktor.parent === tp.grup) {
      throw new Error('12ac: aktor Tukang Parkir masih bersarang di grup wrap lokal: ' + tp.lokasi);
    }
    if (Math.hypot(tp.aktor.position.x - tp.x, tp.aktor.position.z - tp.z) > 0.5) {
      throw new Error('12ac: posisi awal aktor Tukang Parkir bukan koordinat dunia: ' + tp.lokasi);
    }
  }
  if (tpBarber.aktor.position.y < 0.175) {
    throw new Error('12ac: Tukang Parkir Barbershop tenggelam di bawah aspal 0.18m: y=' + tpBarber.aktor.position.y);
  }
  if (tpSuper.aktor.position.y < 0.165) {
    throw new Error('12ac: Tukang Parkir Supermarket tenggelam di bawah aspal 0.17m: y=' + tpSuper.aktor.position.y);
  }

  // 2. Uji kolisi 3D solid pemain terhadap Tukang Parkir Barbershop (tidak tembus)
  const resKolTP = ctx.KL.gerakDenganKolisi3D({
    x: tpBarber.x, y: tpBarber.y, z: tpBarber.z + 1.1,
    nx: tpBarber.x, nz: tpBarber.z - 0.1,
    skala: 0.72,
    konteks: { aktor: [tpBarber.aktor] }
  });
  if (Math.hypot(resKolTP.x - tpBarber.x, resKolTP.z - tpBarber.z) < 0.35) {
    throw new Error('12ac: pemain masih tembus kolisi 3D Tukang Parkir Barbershop! z=' + resKolTP.z.toFixed(2));
  }

  // 3. Uji status TEWAS: perbaruiPertarungan + perbaruiTukangParkir bersama-sama -> TIDAK boleh miring / melambai / tembus aspal
  const daftarTargetAC = vm.runInContext('DAFTAR_TARGET_PERTARUNGAN', ctx);
  vm.runInContext('sinkronDaftarTargetAktor([SIM.DAFTAR_TUKANG_PARKIR.find(t => t.lokasi === "Barbershop").aktor])', ctx);
  const stBarber = daftarTargetAC.find(t => t.karakter === tpBarber.aktor);
  if (!stBarber) throw new Error('12ac: Tukang Parkir Barbershop belum terdaftar di DAFTAR_TARGET_PERTARUNGAN');

  stBarber.status = 'tewas';
  stBarber.hp = 0;
  stBarber.sudahPanggilMedis = true; // hindari side-effect panggilan ambulan di uji singkat ini
  tpBarber.aktor.position.y = 0.10; // simulasi sempat turun di bawah aspal 0.18m
  const rotAwalTewas = 0.42;
  tpBarber.aktor.rotation.y = rotAwalTewas;
  const mobilDekat = { position: { x: tpBarber.x + 2.5, y: 0.18, z: tpBarber.z + 1.5 }, rotation: { y: 0 } };
  for (let i = 0; i < 45; i++) {
    const wt = 10 + i * 0.05;
    vm.runInContext(`perbaruiPertarungan(0.05, { waktu: ${wt}, kolisi3D: false })`, ctx);
    SIM.perbaruiTukangParkir(0.05, wt, { kendaraanPemain: mobilDekat, kecepatanPemain: 0 });
  }
  const sB = tpBarber.aktor.userData.sendi;
  const rotXTewas = sB.pinggul.rotation.x;
  const pinggulYTewas = sB.pinggul.position.y;
  if (tpBarber.aba !== 'tewas' || tpBarber.sedangMelawan || tpBarber.aktor.userData._abaParkir !== null) {
    throw new Error('12ac: Tukang Parkir tewas masih beraktifitas! aba=' + tpBarber.aba + ' _abaParkir=' + tpBarber.aktor.userData._abaParkir);
  }
  if (rotXTewas > -1.45 || pinggulYTewas > 0.28) {
    throw new Error(`12ac: pose tewas Tukang Parkir masih tertimpa atur_parkir (miring/tembus)! rotX=${rotXTewas.toFixed(3)} pinggulY=${pinggulYTewas.toFixed(3)}`);
  }
  if (Math.abs(tpBarber.aktor.rotation.y - rotAwalTewas) > 0.01) {
    throw new Error('12ac: Tukang Parkir tewas masih menoleh/berputar! rotY=' + tpBarber.aktor.rotation.y.toFixed(3));
  }
  if (tpBarber.aktor.position.y < 0.175) {
    throw new Error('12ac: Tukang Parkir tewas tenggelam ke dalam aspal Barbershop! y=' + tpBarber.aktor.position.y.toFixed(3));
  }

  // 4. Uji guard serupa pada staf layanan lain (Pegawai Pom Bensin) saat tewas
  const akSPBU = vm.runInContext('AKTOR_BANGUNAN.find(a => a && a.userData && a.userData.nama === "Pegawai Pom Bensin")', ctx);
  if (akSPBU) {
    vm.runInContext('sinkronDaftarTargetAktor([AKTOR_BANGUNAN.find(a => a && a.userData && a.userData.nama === "Pegawai Pom Bensin")])', ctx);
    const stSpbu = daftarTargetAC.find(t => t.karakter === akSPBU);
    if (stSpbu) {
      stSpbu.status = 'tewas';
      stSpbu.hp = 0;
      stSpbu.sudahPanggilMedis = true;
      for (let i = 0; i < 40; i++) {
        const wt = 20 + i * 0.05;
        vm.runInContext(`perbaruiPertarungan(0.05, { waktu: ${wt}, kolisi3D: false })`, ctx);
        SIM.perbaruiSistemSPBU(0.05, wt);
      }
      if (akSPBU.userData.sendi.pinggul.rotation.x > -1.45) {
        throw new Error('12ac: Pegawai Pom Bensin tewas masih tertimpa animasi SPBU! rotX=' + akSPBU.userData.sendi.pinggul.rotation.x.toFixed(3));
      }
      stSpbu.status = 'sehat'; stSpbu.hp = stSpbu.hpMaks; stSpbu.sudahPanggilMedis = false; stSpbu.memar = false; stSpbu.terluka = false;
    }
  }

  // 5. Uji Penjahat mengabaikan Tukang Parkir tewas, lalu menargetkan saat sehat
  const uPolAC = ctx.AI.DAFTAR_UNIT_POLISI_AI[0];
  if (!uPolAC || !uPolAC.penjahat) throw new Error('12ac: unit Polisi/Penjahat tidak ditemukan');
  const cadJahObjAC = uPolAC.penjahat;
  const jahAC = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Penjahat'));
  jahAC.scale.setScalar(0.72);
  uPolAC.penjahat = jahAC;
  const snapJah = {
    faseJah: uPolAC.faseJah, targetKorban: uPolAC.targetKorban,
    jumlahHitWarga: uPolAC.jumlahHitWarga, kalah: uPolAC.penjahatAkanKalahKaliIni
  };
  jahAC.position.set(tpBarber.x, tpBarber.y, tpBarber.z + 1.15);
  const deteksiSaatTewas = vm.runInContext('_cariNPCSentuhKolisiPenjahat(DAFTAR_UNIT_POLISI_AI[0].penjahat)', ctx);
  if (deteksiSaatTewas === tpBarber.aktor) {
    throw new Error('12ac: Penjahat tidak boleh menargetkan Tukang Parkir yang sudah tewas');
  }

  // Pulihkan Tukang Parkir -> sehat, lalu uji deteksi & perlawanan terhadap Penjahat
  stBarber.status = 'sehat';
  stBarber.hp = stBarber.hpMaks;
  stBarber.hitCount = 0;
  stBarber.hitJatuhCount = 0;
  stBarber.memar = false;
  stBarber.terluka = false;
  stBarber.timerFlinch = 0;
  stBarber.sudahPanggilMedis = false;
  tpBarber.aktor.position.x = tpBarber.x;
  tpBarber.aktor.position.y = tpBarber.y;
  tpBarber.aktor.position.z = tpBarber.z;

  const deteksiSaatSehat = vm.runInContext('_cariNPCSentuhKolisiPenjahat(DAFTAR_UNIT_POLISI_AI[0].penjahat)', ctx);
  const pilihTerdekat = vm.runInContext(`_pilihKorbanUntukPenjahat({ x: ${tpBarber.x}, z: ${tpBarber.z + 0.5} })`, ctx);
  if (deteksiSaatSehat !== tpBarber.aktor || pilihTerdekat !== tpBarber.aktor) {
    throw new Error('12ac: Penjahat gagal mendeteksi Tukang Parkir sehat sebagai target serangan!');
  }

  // 6. Simulasikan Penjahat menyerang Tukang Parkir -> Tukang Parkir WAJIB melawan balik & mengurangi HP Penjahat!
  vm.runInContext('sinkronDaftarTargetAktor([DAFTAR_UNIT_POLISI_AI[0].penjahat])', ctx);
  const stJahAC = daftarTargetAC.find(t => t.karakter === jahAC);
  const snapStJah = stJahAC ? { hp: stJahAC.hp, status: stJahAC.status, memar: stJahAC.memar, terluka: stJahAC.terluka, hit: stJahAC.hitCount, hitJ: stJahAC.hitJatuhCount, sudahMedis: stJahAC.sudahPanggilMedis } : null;
  if (stJahAC) {
    stJahAC.status = 'sehat'; stJahAC.hp = 100; stJahAC.hitCount = 0; stJahAC.hitJatuhCount = 0;
    stJahAC.memar = false; stJahAC.terluka = false; stJahAC.timerFlinch = 0; stJahAC.sudahPanggilMedis = true;
  }
  uPolAC.faseJah = 'serang';
  uPolAC.targetKorban = tpBarber.aktor;
  uPolAC.jumlahHitWarga = 0;
  uPolAC.penjahatAkanKalahKaliIni = true;
  let pernahMelawan = false;
  for (let i = 0; i < 18; i++) {
    const wt = 30 + i * 0.05;
    SIM.perbaruiTukangParkir(0.05, wt, { kolisi3D: false });
    if (tpBarber.sedangMelawan && tpBarber.aba === 'melawan') pernahMelawan = true;
  }
  if (!pernahMelawan || (uPolAC.jumlahHitWarga || 0) < 1 || (stJahAC && stJahAC.hp >= 100)) {
    throw new Error(`12ac: Tukang Parkir gagal melawan balik Penjahat! melawan=${pernahMelawan} hits=${uPolAC.jumlahHitWarga} hpJah=${stJahAC && stJahAC.hp}`);
  }

  // 7. Setelah ancaman selesai, Tukang Parkir kembali ke pos parkir & berdiri tegak (rotX ~ 0)
  uPolAC.faseJah = snapJah.faseJah === 'serang' ? 'patroli' : snapJah.faseJah;
  uPolAC.targetKorban = snapJah.targetKorban;
  uPolAC.jumlahHitWarga = snapJah.jumlahHitWarga;
  uPolAC.penjahatAkanKalahKaliIni = snapJah.kalah;
  uPolAC.penjahat = cadJahObjAC;
  if (stJahAC) {
    const idxJahTemp = daftarTargetAC.indexOf(stJahAC);
    if (idxJahTemp >= 0) daftarTargetAC.splice(idxJahTemp, 1);
  }
  tpBarber.aktor.position.x = tpBarber.x + 2.2;
  tpBarber.aktor.position.y = tpBarber.y;
  tpBarber.aktor.position.z = tpBarber.z + 1.0;
  for (let i = 0; i < 40; i++) {
    SIM.perbaruiTukangParkir(0.08, 40 + i * 0.08, { kolisi3D: false });
  }
  const jPulangTP = Math.hypot(tpBarber.aktor.position.x - tpBarber.x, tpBarber.aktor.position.z - tpBarber.z);
  if (tpBarber.sedangMelawan || jPulangTP > 0.4 || Math.abs(tpBarber.aktor.userData.sendi.pinggul.rotation.x) > 0.15) {
    throw new Error(`12ac: Tukang Parkir gagal kembali ke pos & berdiri tegak! jarak=${jPulangTP.toFixed(2)} rotX=${tpBarber.aktor.userData.sendi.pinggul.rotation.x.toFixed(3)}`);
  }
  console.log('12ac OK: Tukang Parkir anti-animasi saat tewas (rotX=' + rotXTewas.toFixed(2) + ' pinggulY=' + pinggulYTewas.toFixed(2) + ' y=' + tpBarber.y.toFixed(2) + '), kolisi 3D solid, bisa diserang Penjahat & melawan balik lalu pulang ke pos!');
}

// 12ad. Uji Larangan NPC Masuk Area Kebakaran/Renovasi, Kantor Tukang Bangunan + Mobil Molen Bisa Dikendarai,
//       Desain Realistis Mobil Pemadam, & Skenario Kru Naik-Turun Kabin Lalu Mengemudi Pulang (TIDAK Lari!)
{
  const SIM = ctx.SIM;
  const htmlAD = fs.readFileSync('index.html', 'utf8');

  // 1. Verifikasi Kantor Tukang Bangunan, akses jalan, properti baru, LOD, & katalog 599 file
  if (!ctx.M.LOKASI_PETA.some(l => l.nama === 'Kantor tukang bangunan')) {
    throw new Error('12ad: Kantor tukang bangunan belum terdaftar di LOKASI_PETA');
  }
  if (!ctx.BE.DAFTAR_BANGUNAN.some(b => b.nama === 'Kantor tukang bangunan')) {
    throw new Error('12ad: Kantor tukang bangunan belum terdaftar di DAFTAR_BANGUNAN');
  }
  if (!ctx.PT.DAFTAR_PINTU.some(p => p.nama === 'Pintu Kantor Tukang Bangunan') || !ctx.PT.DAFTAR_PINTU.some(p => p.nama === 'Gerbang Gudang Konstruksi')) {
    throw new Error('12ad: pintu/gerbang Kantor Tukang Bangunan belum terdaftar di DAFTAR_PINTU');
  }
  if (!ctx.JL_DATA.DAFTAR_JALAN.some(j => j.id === 'setapak_konstruksi')) {
    throw new Error('12ad: akses jalan setapak_konstruksi belum terdaftar');
  }
  for (const pk of ['mobilMolen', 'mejaGambarProyek', 'tumpukanSemenBata']) {
    if (!ctx.PR[pk]) throw new Error('12ad: properti baru hilang: ' + pk);
    if (!ctx.LD.ATURAN_LOD.jarakProperti[pk]) throw new Error('12ad: LOD properti baru hilang: ' + pk);
  }
  if (!htmlAD.includes('id="btnFokusKonstruksi"')) {
    throw new Error('12ad: tombol UI btnFokusKonstruksi hilang di index.html');
  }

  // 2. Verifikasi Mobil Molen & Mobil Pemadam realistis + bisa dikendarai pemain dengan animasi pintu kabin!
  const mobilMolenPeta = ctx.B.DAFTAR_KENDARAAN.find(m => m && m.userData && m.userData.kendaraan && m.userData.kendaraan.subJenis === 'mobil_molen');
  const mobilDamkarPeta = ctx.B.DAFTAR_KENDARAAN.find(m => m && m.userData && m.userData.kendaraan && m.userData.kendaraan.subJenis === 'mobil_pemadam');
  if (!mobilMolenPeta) throw new Error('12ad: Mobil Molen tidak terdaftar di DAFTAR_KENDARAAN (harus bisa dikendarai!)');
  if (!mobilDamkarPeta) throw new Error('12ad: Mobil Pemadam realistis tidak terdaftar di DAFTAR_KENDARAAN');
  const kdMolen = mobilMolenPeta.userData.kendaraan;
  const kdDamkar = mobilDamkarPeta.userData.kendaraan;
  if (!kdMolen.pintu || !kdMolen.pintu.kanan || !kdMolen.pintu.kiri || !kdMolen.drumMolen || kdMolen.rodaSemua.length < 6) {
    throw new Error('12ad: struktur Mobil Molen kurang lengkap (pintu kabin / drumMolen / 6 roda)');
  }
  if (!kdDamkar.pintu || !kdDamkar.pintu.kanan || !kdDamkar.pintu.kiri || !mobilDamkarPeta.userData.damkar || mobilDamkarPeta.userData.damkar.sirine.length < 5) {
    throw new Error('12ad: desain ulang Mobil Pemadam belum lengkap (pintu kabin / strobo / sirine)');
  }

  // Uji mengendarai Mobil Molen layaknya mobil dengan transisi masuk/keluar pintu kabin realistis!
  const mobilMolenUjiAD = ctx.buatProperti('mobilMolen', THREE, null, { x: 144.2, y: 0.14, z: 116.2, putarY: 0 });
  const kdMolenUji = mobilMolenUjiAD.userData.kendaraan;
  const snapMolen = { x: 144.2, y: 0.14, z: 116.2, ry: 0 };
  const ctrlMolen = ctx.CR.buatControllerKarakter();
  const karPemainAD = ctx.buatKarakter(THREE, ctx.T[0]);
  karPemainAD.scale.setScalar(0.72);
  karPemainAD.position.set(snapMolen.x - 1.9, snapMolen.y, snapMolen.z + 2.3);
  const dekatMolen = ctrlMolen.cariMobilTerdekat(karPemainAD.position, [mobilMolenUjiAD]);
  if (dekatMolen !== mobilMolenUjiAD) {
    throw new Error('12ad: cariMobilTerdekat gagal mendeteksi Mobil Molen dari sisi pintu kabin');
  }
  ctrlMolen.masukMobil(mobilMolenUjiAD, karPemainAD);
  let pintuSempatBukaMasuk = false;
  for (let i = 0; i < 30; i++) {
    ctrlMolen.perbaruiMobil(0.05, karPemainAD, { pijakanDasar: ctx.M.tinggiPermukaanPeta, kolisi3D: false });
    if (kdMolenUji.pintu.kanan.progres > 0.35) pintuSempatBukaMasuk = true;
  }
  if (!pintuSempatBukaMasuk || !ctrlMolen.state.sedangMengemudi || kdMolenUji.pintu.kanan.progres > 0.05) {
    throw new Error(`12ad: animasi masuk kabin Mobil Molen gagal! buka=${pintuSempatBukaMasuk} mengemudi=${ctrlMolen.state.sedangMengemudi} pintu=${kdMolenUji.pintu.kanan.progres}`);
  }
  // Gas maju -> Mobil Molen melaju & drum molen berputar!
  const drumAwal = kdMolenUji.drumMolen.rotation.z || 0;
  const posMolenAwalZ = mobilMolenUjiAD.position.z;
  ctrlMolen.padaKeyDown({ code: 'KeyW', key: 'w' });
  for (let i = 0; i < 20; i++) {
    ctrlMolen.perbaruiMobil(0.05, karPemainAD, { pijakanDasar: ctx.M.tinggiPermukaanPeta, kolisi3D: false });
  }
  ctrlMolen.padaKeyUp({ code: 'KeyW', key: 'w' });
  if (Math.hypot(mobilMolenUjiAD.position.x - snapMolen.x, mobilMolenUjiAD.position.z - posMolenAwalZ) < 1.0 || (kdMolenUji.drumMolen.rotation.z || 0) <= drumAwal) {
    throw new Error('12ad: Mobil Molen gagal dikendarai maju atau drum molen tidak berputar');
  }
  // Keluar Mobil Molen -> pintu kabin terbuka & tertutup kembali dengan realistis!
  ctrlMolen.keluarMobil(karPemainAD, { pijakanDasar: ctx.M.tinggiPermukaanPeta, kolisi3D: false });
  let pintuSempatBukaKeluar = false;
  for (let i = 0; i < 30; i++) {
    ctrlMolen.perbaruiMobil(0.05, karPemainAD, { pijakanDasar: ctx.M.tinggiPermukaanPeta, kolisi3D: false });
    if (kdMolenUji.pintu.kanan.progres > 0.35) pintuSempatBukaKeluar = true;
  }
  if (!pintuSempatBukaKeluar || ctrlMolen.state.sedangMengemudi || kdMolenUji.pintu.kanan.progres > 0.05) {
    throw new Error(`12ad: animasi keluar kabin Mobil Molen gagal! buka=${pintuSempatBukaKeluar} mengemudi=${ctrlMolen.state.sedangMengemudi}`);
  }

  // 3. Uji Larangan NPC Masuk Area Kebakaran + Skenario Damkar & Molen Pulang Mengemudi (TIDAK Lari!)
  const rApiAD = SIM.picuKebakaran('Warung', 'kompor_gas_bocor', { paksa: true, tangkiAwal: 95, intensitasAwal: 35, durasiRenovasi: 8.0 });
  if (!rApiAD.ok) throw new Error('12ad: gagal memicu kebakaran Warung: ' + JSON.stringify(rApiAD));
  if (!SIM.apakahLokasiSedangKebakaran('Warung') || !SIM.apakahLokasiSedangKebakaran('warung') || !SIM.apakahTitikDiAreaKebakaran(-50, -32)) {
    throw new Error('12ad: zona terlarang kebakaran Warung tidak aktif');
  }
  // Uji buatRuteAI tidak boleh merencanakan rute masuk ke Warung yang terbakar
  const ruteBlok = ctx.AI.buatRuteAI({ x: 0, z: -8 }, 'warung', 0);
  const ujungBlok = ruteBlok[ruteBlok.length - 1];
  if (ujungBlok && SIM.apakahTitikDiAreaKebakaran(ujungBlok.x, ujungBlok.z, -2.0)) {
    throw new Error('12ad: buatRuteAI masih mengarahkan NPC masuk ke Warung yang terbakar!');
  }
  // Letakkan 1 NPC tepat di dalam Warung & 1 NPC menuju Warung -> keduanya wajib lari keluar & dialihkan!
  const karDalamAD = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pemudi'));
  karDalamAD.scale.setScalar(0.72);
  karDalamAD.position.set(-50.0, 0.14, -31.0);
  const karMenujuAD = ctx.buatKarakter(THREE, ctx.T.find(tk => tk.nama === 'Pemuda'));
  karMenujuAD.scale.setScalar(0.72);
  karMenujuAD.position.set(0.0, 0.14, -8.5);
  const npcDalam = ctx.AI.daftarkanNPCAI(karDalamAD, { id: 'uji_12ad_dalam', nama: 'Pemudi', jadwal: ['warung', 'pasar', 'supermarket'], timerAwal: 99 });
  const npcMenuju = ctx.AI.daftarkanNPCAI(karMenujuAD, { id: 'uji_12ad_menuju', nama: 'Pemuda', jadwal: ['warung', 'pasar', 'supermarket'], timerAwal: 0 });
  npcDalam.tujuanAktif = 'warung';
  npcDalam.sedangBeraktivitas = true;
  npcMenuju.tujuanAktif = 'warung';
  npcMenuju.sedangBerjalan = true;
  npcMenuju.rute = [{ x: -50.0, z: -29.8 }];
  npcMenuju.indeksRute = 0;
  for (let i = 0; i < 45; i++) {
    ctx.AI.perbaruiSemuaAI(0.1, { waktu: 50 + i * 0.1, waktuHari: 'siang', kolisi3D: false, pijakanDasar: ctx.M.tinggiPermukaanPeta });
  }
  const dNpcKeluar = Math.hypot(npcDalam.karakter.position.x - (-50), npcDalam.karakter.position.z - (-32));
  const tujuanMenujuAkhir = npcMenuju.tujuanAktif;
  for (const rmN of [npcDalam, npcMenuju]) {
    const idxRm = ctx.AI.DAFTAR_NPC_AI.indexOf(rmN);
    if (idxRm >= 0) ctx.AI.DAFTAR_NPC_AI.splice(idxRm, 1);
  }
  if (dNpcKeluar < 11.0) {
    throw new Error('12ad: NPC di dalam Warung gagal dievakuasi keluar dari area kebakaran! dist=' + dNpcKeluar.toFixed(1));
  }
  if (tujuanMenujuAkhir === 'warung') {
    throw new Error('12ad: NPC yang menuju Warung terbakar tidak dialihkan ke lokasi aman!');
  }

  // Jalankan sampai Damkar padam -> naik truk -> mengemudi pulang ke markas, & Tukang Bangunan naik Mobil Molen -> renovasi -> pulang ke kantor!
  const kruDamkarAD = vm.runInContext('[_stateApi.supir, ..._stateApi.pemadam].filter(Boolean)', ctx);
  let damkarNaikPulang = false, damkarMengemudiPulang = false, damkarTurunMarkas = false;
  let molenBerangkat = false, molenPulang = false, molenTibaKantor = false;
  for (let i = 0; i < 2000; i++) {
    const wt = 60 + i * 0.1;
    SIM.perbaruiSistemKebakaran(0.1, wt, { izinkanAuto: false, cuaca: 'cerah' });
    SIM.perbaruiTukangBangunan(0.1, wt);
    const rgK = SIM.ambilRingkasanKebakaran();
    const rgR = SIM.ambilRingkasanRenovasi();
    if (rgK.statusPulang === 'naik_truk') damkarNaikPulang = true;
    if (rgK.statusPulang === 'mengemudi_pulang') {
      damkarMengemudiPulang = true;
      // WAJIB: saat pulang mengemudi, SELURUH kru Damkar harus menempel di dalam truk (TIDAK berlari tertinggal!)
      for (const kr of kruDamkarAD) {
        const jKr = Math.hypot(kr.position.x - mobilDamkarPeta.position.x, kr.position.z - mobilDamkarPeta.position.z);
        if (jKr > 3.2) {
          throw new Error('12ad: BUG! Kru Damkar tertinggal/berlari di luar truk saat pulang! dist=' + jKr.toFixed(1));
        }
      }
    }
    if (rgK.statusPulang === 'turun_truk') damkarTurunMarkas = true;
    if (rgR.proyek[0] && (rgR.proyek[0].faseArmada === 'naik_molen' || rgR.proyek[0].faseArmada === 'menuju_lokasi')) {
      molenBerangkat = true;
    }
    if (rgR.statusPulangMolen === 'mengemudi_pulang') molenPulang = true;
    if (molenPulang && rgR.statusPulangMolen === 'siaga' && !rgK.kasus && !rgK.trukPulang) {
      molenTibaKantor = true;
      break;
    }
  }
  if (!damkarNaikPulang || !damkarMengemudiPulang || !damkarTurunMarkas) {
    throw new Error(`12ad: kru Damkar gagal naik truk & mengemudi pulang ke markas! naik=${damkarNaikPulang} mengemudi=${damkarMengemudiPulang} turun=${damkarTurunMarkas}`);
  }
  if (!molenBerangkat || !molenPulang || !molenTibaKantor) {
    throw new Error(`12ad: armada Mobil Molen Tukang Bangunan gagal siklus penuh berangkat->renovasi->pulang! brk=${molenBerangkat} plg=${molenPulang} tiba=${molenTibaKantor}`);
  }
  if (SIM.apakahLokasiSedangKebakaran('Warung')) {
    throw new Error('12ad: zona larangan kebakaran Warung belum dibersihkan setelah renovasi selesai');
  }
  console.log('12ad OK: NPC dilarang masuk area kebakaran/renovasi, Kantor Tukang Bangunan + Mobil Molen bisa dikendarai realistis, & Damkar/Molen naik-turun pintu kabin serta mengemudi pulang!');
}

// 12ae. Uji VFX Api Partikel Organik & Asap Hitam Pekat (TANPA kerucut merah!),
//       Sistem Langit 3D (dunia/matahari.js, dunia/bulan.js, dunia/awan.js),
//       Siklus 7 Fase Waktu (Dini Hari, Sunrise, Pagi, Siang, Sore, Sunset, Malam),
//       & CONSTRAINT_WAKTU_HARIAN + UI 7 Fase / Auto 24 Jam
{
  const SIM = ctx.SIM;
  const SKY = ctx.SKY;
  const WK = ctx.WK;
  const CT = ctx.CT;
  const htmlAE = fs.readFileSync('index.html', 'utf8');

  // 1. VFX Kebakaran realistis: TANPA ConeGeometry, ada partikel lidah api organik + asap hitam pekat + bara!
  const vfxSrc = fs.readFileSync('sistem/vfx/vfx_kebakaran.js', 'utf8');
  if (vfxSrc.includes('ConeGeometry')) {
    throw new Error('12ae: vfx_kebakaran.js masih memakai ConeGeometry kaku (harus partikel lidah api realistis!)');
  }
  const adeganApiAE = new THREE.Group();
  const vfxApiAE = SIM.buatVfxKebakaran(THREE, adeganApiAE, { radius: 5.5, tinggi: 4.2 });
  if (!vfxApiAE || !vfxApiAE.grup || vfxApiAE.grup.userData.tipeVfx !== 'partikel_api_asap_hitam_realistis') {
    throw new Error('12ae: tipeVfx kebakaran realistis tidak sesuai');
  }
  if (!vfxApiAE.infoPartikel || vfxApiAE.infoPartikel.jumlahLidah < 30 || vfxApiAE.infoPartikel.jumlahAsapHitam < 36 || vfxApiAE.infoPartikel.jumlahBara < 20) {
    throw new Error('12ae: jumlah pool partikel api/asap hitam/bara kurang: ' + JSON.stringify(vfxApiAE.infoPartikel));
  }
  for (let i = 0; i < 20; i++) vfxApiAE.perbarui(0.08, 1.0 + i * 0.08, 1.0, { jarakKamera: 18 });
  const lidahAktifAE = vfxApiAE.poolLidahApi.filter(p => p.aktif).length;
  const asapAktifAE = vfxApiAE.poolAsap.filter(p => p.aktif).length;
  const baraAktifAE = vfxApiAE.poolBara.filter(p => p.aktif).length;
  const asapHitamPekat = vfxApiAE.poolAsap.every(p => p.warnaDasar <= 0x222630);
  if (lidahAktifAE < 8 || asapAktifAE < 6 || baraAktifAE < 4 || !asapHitamPekat) {
    throw new Error(`12ae: partikel lidah api / asap hitam pekat / bara tidak aktif optimal: lidah=${lidahAktifAE} asap=${asapAktifAE} bara=${baraAktifAE} hitam=${asapHitamPekat}`);
  }
  vfxApiAE.hapus();

  // 2. Uji 7 Fase Waktu + Matahari 3D + Bulan 3D & 110 Bintang + Awan 3D (Cerah vs Hujan) + Siklus Auto 24 Jam
  const urutanWajib7 = ['dini_hari', 'sunrise', 'pagi', 'siang', 'sore', 'sunset', 'malam'];
  if (WK.DAFTAR_WAKTU.length !== 7 || urutanWajib7.some((f, i) => WK.DAFTAR_WAKTU[i] !== f)) {
    throw new Error('12ae: DAFTAR_WAKTU harus tepat 7 fase: ' + JSON.stringify(WK.DAFTAR_WAKTU));
  }
  const adeganLangitAE = new THREE.Group();
  const sisCahayaAE = ctx.LT.buatSistemLighting(THREE, adeganLangitAE, { shadowMap: { enabled: false, type: 0 }, toneMapping: 0 });
  if (!sisCahayaAE.sistemMatahari || !sisCahayaAE.sistemBulan || !sisCahayaAE.sistemAwan) {
    throw new Error('12ae: lighting.js belum memasang sistemMatahari / sistemBulan / sistemAwan');
  }
  const hasilFase = {};
  for (const fase of urutanWajib7) {
    sisCahayaAE.aturWaktu(fase);
    hasilFase[fase] = sisCahayaAE.perbarui({ dt: 0.05, diPeta: true, hujan: false, fokus: { x: 0, y: 0, z: 0 } });
  }
  // Validasi astronomis: Matahari muncul di Timur saat sunrise (x > 0), puncak siang (elevasi > 60), terbenam Barat saat sunset (x < 0), hilang saat malam & dini_hari
  if (!hasilFase.sunrise.langit.matahari.terlihat || hasilFase.sunrise.langit.matahari.posisi.x <= 0) {
    throw new Error('12ae: Matahari gagal terbit di ufuk timur saat sunrise: ' + JSON.stringify(hasilFase.sunrise.langit.matahari));
  }
  if (!hasilFase.siang.langit.matahari.terlihat || hasilFase.siang.langit.matahari.elevasiDerajat < 60) {
    throw new Error('12ae: Matahari siang gagal berada di puncak tinggi: ' + JSON.stringify(hasilFase.siang.langit.matahari));
  }
  if (!hasilFase.sunset.langit.matahari.terlihat || hasilFase.sunset.langit.matahari.posisi.x >= 0) {
    throw new Error('12ae: Matahari gagal terbenam di ufuk barat saat sunset: ' + JSON.stringify(hasilFase.sunset.langit.matahari));
  }
  if (hasilFase.malam.langit.matahari.terlihat || hasilFase.dini_hari.langit.matahari.terlihat) {
    throw new Error('12ae: Matahari seharusnya tidak tampil saat malam atau dini_hari');
  }
  // Validasi Bulan & 110 Bintang: aktif saat malam & dini_hari, tersembunyi saat siang
  if (!hasilFase.malam.langit.bulan.terlihat || !hasilFase.malam.langit.bulan.bintangAktif || hasilFase.malam.langit.bulan.jumlahBintang < 100) {
    throw new Error('12ae: Bulan & bintang malam tidak aktif: ' + JSON.stringify(hasilFase.malam.langit.bulan));
  }
  if (!hasilFase.dini_hari.langit.bulan.terlihat || !hasilFase.dini_hari.langit.bulan.bintangAktif) {
    throw new Error('12ae: Bulan & bintang dini_hari tidak aktif');
  }
  if (hasilFase.siang.langit.bulan.terlihat || hasilFase.siang.langit.bulan.bintangAktif) {
    throw new Error('12ae: Bulan & bintang seharusnya tersembunyi saat siang');
  }
  // Validasi Awan bergerak mengikuti angin + melaju 2x & menggelap saat hujan!
  const aw0 = sisCahayaAE.sistemAwan.daftarAwan[0];
  const awX0 = aw0.grup.position.x;
  sisCahayaAE.aturWaktu('siang');
  const stAwanCerah = sisCahayaAE.perbarui({ dt: 0.1, diPeta: true, hujan: false, fokus: { x: 0, y: 0, z: 0 } }).langit.awan;
  const awX1 = aw0.grup.position.x;
  const stAwanHujan = sisCahayaAE.perbarui({ dt: 0.1, diPeta: true, hujan: true, fokus: { x: 0, y: 0, z: 0 } }).langit.awan;
  if (stAwanCerah.jumlahAwan < 36 || Math.abs(awX1 - awX0) < 0.05 || stAwanHujan.kecepatanAngin <= stAwanCerah.kecepatanAngin || stAwanHujan.warnaAtas === stAwanCerah.warnaAtas) {
    throw new Error('12ae: mekanisme gerak & perubahan awan cerah/hujan di dunia/awan.js tidak berjalan');
  }
  // Validasi Auto Siklus 24 Jam memajukan jam & berpindah fase otomatis
  sisCahayaAE.aturJam(17.20);
  sisCahayaAE.aturSiklusOtomatis(true, 1.0);
  for (let i = 0; i < 12; i++) sisCahayaAE.perbarui({ dt: 0.1, diPeta: true, hujan: false, fokus: { x: 0, y: 0, z: 0 } });
  if (sisCahayaAE.ambilWaktu() !== 'sunset' || sisCahayaAE.ambilJam() <= 17.5) {
    throw new Error(`12ae: Auto Siklus 24 Jam gagal berpindah sore->sunset: jam=${sisCahayaAE.ambilJam()} fase=${sisCahayaAE.ambilWaktu()}`);
  }
  sisCahayaAE.aturSiklusOtomatis(false);

  // 3. Validasi CONSTRAINT_WAKTU_HARIAN, Skenario Siklus 7 Fase, Katalog 603 file, & UI index.html
  if (!CT.apakahWaktuIstirahatWarga('malam') || !CT.apakahWaktuIstirahatWarga('dini_hari') || CT.apakahWaktuIstirahatWarga('siang')) {
    throw new Error('12ae: apakahWaktuIstirahatWarga salah');
  }
  if (!CT.cekConstraintWaktuAktivitas('sekolah', 'pagi').diizinkan || CT.cekConstraintWaktuAktivitas('sekolah', 'malam').diizinkan || CT.cekConstraintWaktuAktivitas('sekolah', 'sunset').diizinkan) {
    throw new Error('12ae: constraint operasional sekolah tidak akurat');
  }
  if (!CT.cekConstraintWaktuAktivitas('pemadamkebakaran', 'dini_hari').diizinkan || !CT.cekConstraintWaktuAktivitas('rumahsakit', 'malam').diizinkan) {
    throw new Error('12ae: layanan darurat 24 jam seharusnya tetap aktif saat malam/dini_hari');
  }
  if (!CT.cekConstraintWaktuAktivitas('hutankeramat', 'malam').diizinkan || CT.cekConstraintWaktuAktivitas('hutankeramat', 'siang').diizinkan) {
    throw new Error('12ae: constraint mistis_malam Hutan Keramat tidak akurat');
  }
  if (!ctx.SK.DAFTAR_SKENARIO.some(s => s && s.id === 'skenario_siklus_waktu_langit_7_fase') || ctx.SK.DAFTAR_SKENARIO.length < 37) {
    throw new Error('12ae: skenario_siklus_waktu_langit_7_fase belum terdaftar di DAFTAR_SKENARIO');
  }
  if (ctx.KAT.DAFTAR_FILE_PROYEK.length < 603) {
    throw new Error('12ae: jumlah file katalog_proyek.js kurang dari 603: ' + ctx.KAT.DAFTAR_FILE_PROYEK.length);
  }
  for (const tokenUi of ['statusWaktuLangit', 'tombolAutoWaktu', "'dini_hari'", "'sunrise'", "'sunset'", 'dunia/matahari.js', 'dunia/bulan.js', 'dunia/awan.js']) {
    if (!htmlAE.includes(tokenUi)) throw new Error('12ae: elemen/skrip UI langit 7 fase hilang di index.html: ' + tokenUi);
  }
  console.log('12ae OK: VFX partikel api organik & asap hitam pekat (0 kerucut!), Matahari/Bulan+110 Bintang/42 Awan 3D, 7 Fase + Auto 24 Jam, & CONSTRAINT_WAKTU_HARIAN lulus! file:', ctx.KAT.DAFTAR_FILE_PROYEK.length);
}

// 12af. Uji Bentuk Pohon 3D Realistis (dunia/pohon.js + seluruh dunia/properti)
//       & Optimasi Render FPS Tinggi (Spatial Hash Grid kolisi.js, InstancedMesh
//       awan/bintang/sungai/hutan_keramat, sistem/render_optimasi.js, & index.html)
{
  const PHN = ctx.PHN;
  const RO = ctx.RO;
  const KL = ctx.KL;
  const htmlAF = fs.readFileSync('index.html', 'utf8');

  // 1. Geometri pohon organik berlapis dengan vertexColors (BUKAN kerucut tunggal!)
  const gBatCem = PHN.buatGeometriBatangCemara(THREE);
  const gDauCem = PHN.buatGeometriDaunCemara(THREE);
  const gBatRin = PHN.buatGeometriBatangRindang(THREE);
  const gDauRin = PHN.buatGeometriDaunRindang(THREE);
  const gKer = PHN.buatGeometriPohonKering(THREE);
  for (const [nm, g] of [['batangCemara', gBatCem], ['daunCemara', gDauCem], ['batangRindang', gBatRin], ['daunRindang', gDauRin], ['kering', gKer]]) {
    if (!g || !g.userData || !g.userData.adalahGeometriPohonRealistis || !g.attributes.position || !g.attributes.color) {
      throw new Error('12af: geometri pohon tidak valid/tidak punya vertex color: ' + nm);
    }
  }
  if (gDauCem.userData.jumlahSegitiga < 120 || gDauRin.userData.jumlahSegitiga < 120) {
    throw new Error(`12af: detail tajuk pohon terlalu rendah: cemara=${gDauCem.userData.jumlahSegitiga} rindang=${gDauRin.userData.jumlahSegitiga}`);
  }
  const grupPohonUji = new THREE.Group();
  const instUji = PHN.buatInstancedPohonRealistis(THREE, grupPohonUji, Array.from({ length: 20 }, (_, i) => ({ x: i * 4, y: 0, z: i * 2, s: 1 + (i % 3) * 0.2 })), { jenis: 'cemara' });
  if (!instUji || instUji.jumlah !== 20 || grupPohonUji.children.length !== 2 || !instUji.batang.isInstancedMesh || !instUji.daun.isInstancedMesh) {
    throw new Error('12af: buatInstancedPohonRealistis harus merender 20 pohon dalam tepat 2 InstancedMesh');
  }

  // Pastikan dunia/alam.js, dunia/dunia.js, bangunan/hutan_keramat.js, dan properti pohon sudah memakai geometri organik
  const alamSrcAF = fs.readFileSync('dunia/alam.js', 'utf8');
  const duniaSrcAF = fs.readFileSync('dunia/dunia.js', 'utf8');
  const hkSrcAF = fs.readFileSync('bangunan/hutan_keramat.js', 'utf8');
  const pJlnSrcAF = fs.readFileSync('properti/alam/pohon_jalan.js', 'utf8');
  if (alamSrcAF.includes('ConeGeometry(2.1, 6.2') || !alamSrcAF.includes('buatGeometriDaunCemara')) {
    throw new Error('12af: dunia/alam.js masih memakai kerucut tunggal lama untuk pohon hutan');
  }
  if (!duniaSrcAF.includes('buatGeometriDaunRindang') || !hkSrcAF.includes('buatInstancedPohonRealistis') || !pJlnSrcAF.includes('buatGeometriDaunRindang')) {
    throw new Error('12af: dunia.js / hutan_keramat.js / pohon_jalan.js belum memakai generator pohon realistis dunia/pohon.js');
  }
  if (!alamSrcAF.includes('daftarBatu') || !alamSrcAF.includes('meshGarisAir') || jml.length < 7 || jml[4] !== 44 || jml[5] !== 16 || jml[6] < 100) {
    throw new Error('12af: dunia/alam.js belum melakukan batching InstancedMesh untuk batu, buih dasar & garis air: ' + JSON.stringify(jml));
  }

  // 2. Uji InstancedMesh batching pada Awan & Bintang (menghemat ~380 Draw Call!)
  const adeganSkyAF = new THREE.Group();
  const sisAwAF = ctx.SKY.buatSistemAwan(THREE, adeganSkyAF);
  const stAwAF = sisAwAF.perbarui(0.05, 'siang', { hujan: false, fokus: { x: 0, y: 0, z: 0 } });
  if (!stAwAF.modeInstanced || sisAwAF.grup.children.length > 4) {
    throw new Error(`12af: dunia/awan.js gagal batching InstancedMesh: mode=${stAwAF.modeInstanced} children=${sisAwAF.grup.children.length}`);
  }
  const sisBulAF = ctx.SKY.buatSistemBulan(THREE, adeganSkyAF);
  if (!sisBulAF.kubahBintang || sisBulAF.kubahBintang.children.length !== 1 || !sisBulAF.kubahBintang.children[0].isInstancedMesh || sisBulAF.kubahBintang.children[0].count !== 110) {
    throw new Error('12af: dunia/bulan.js belum mem-batch 110 bintang ke 1 InstancedMesh');
  }

  // 3. Uji Spatial Hash Grid di sistem/kolisi.js
  const statGrid = KL.ambilStatistikGridKolisi();
  if (!statGrid || statGrid.jumlahSel < 20 || statGrid.totalBox !== KL.RINTANGAN_3D.length) {
    throw new Error('12af: Spatial Hash Grid sistem/kolisi.js tidak terindeks dengan benar: ' + JSON.stringify(statGrid));
  }

  // 4. Uji sistem/render_optimasi.js (shadow map adaptif, shadow frame-cadence, & actor shadow culling)
  const rendererAF = {
    dpr: 2,
    setPixelRatio(v) { this.dpr = v; },
    shadowMap: { enabled: true, autoUpdate: true, needsUpdate: false }
  };
  let mapSizeAF = 2048;
  const lightingAF = {
    matahari: { shadow: { mapSize: { set(w) { mapSizeAF = w; } }, map: { dispose() {} } } }
  };
  const optAF = RO.buatPengelolaOptimasiRender(rendererAF, lightingAF);
  optAF.terapkanPreset('seimbang', true);
  if (mapSizeAF !== 1024 || rendererAF.shadowMap.autoUpdate !== false) {
    throw new Error(`12af: preset seimbang gagal atur shadow 1024px & autoUpdate=false: size=${mapSizeAF} auto=${rendererAF.shadowMap.autoUpdate}`);
  }
  const akDekatAF = ctx.buatKarakter(THREE, ctx.T[0]); akDekatAF.position.set(3, 0, 2);
  const akJauhAF = ctx.buatKarakter(THREE, ctx.T[0]); akJauhAF.position.set(70, 0, 70);
  for (let i = 0; i < 10; i++) {
    optAF.sebelumRender({ dt: 0.1, diPeta: true, fokus: { x: 0, y: 0, z: 0 }, aktor: [akDekatAF, akJauhAF] });
  }
  const stOptAF = optAF.ambilStatistik();
  if (stOptAF.shadowPassDilewati < 3 || stOptAF.aktorBayanganAktif !== 1 || akDekatAF.userData._castShadowAktif !== true || akJauhAF.userData._castShadowAktif !== false) {
    throw new Error('12af: shadow frame-cadence atau distance shadow culling aktor gagal: ' + JSON.stringify(stOptAF));
  }
  optAF.terapkanPreset('tinggi', true);
  if (mapSizeAF !== 2048 || rendererAF.shadowMap.autoUpdate !== true) {
    throw new Error('12af: preset tinggi gagal memulihkan shadow 2048px & autoUpdate=true');
  }

  // 5. Validasi integrasi index.html & katalog 605 file
  if (!htmlAF.includes('dunia/pohon.js') || !htmlAF.includes('sistem/render_optimasi.js')) {
    throw new Error('12af: index.html belum memuat dunia/pohon.js atau sistem/render_optimasi.js');
  }
  if (!htmlAF.includes('preserveDrawingBuffer: false') || !htmlAF.includes("powerPreference: 'high-performance'")) {
    throw new Error('12af: WebGLRenderer index.html belum menerapkan preserveDrawingBuffer: false & high-performance');
  }
  if (htmlAF.includes('peta.lod.perbarui(kamera.position);')) {
    throw new Error('12af: duplikasi panggilan peta.lod.perbarui(kamera.position) tanpa throttle masih ada di index.html');
  }
  if (ctx.KAT.DAFTAR_FILE_PROYEK.length < 605) {
    throw new Error('12af: jumlah file katalog_proyek.js kurang dari 605: ' + ctx.KAT.DAFTAR_FILE_PROYEK.length);
  }
  console.log(`12af OK: Pohon 3D organik (cemara ${gDauCem.userData.jumlahSegitiga} tris, rindang ${gDauRin.userData.jumlahSegitiga} tris), InstancedMesh awan/bintang/sungai/hutan, Spatial Grid (${statGrid.jumlahSel} sel), & Optimasi Render (Shadow 1024px/2f, hemat ${stOptAF.shadowPassDilewati} pass) lulus! file: ${ctx.KAT.DAFTAR_FILE_PROYEK.length}`);
}

// 12ag. Uji Smartphone Virtual Controller Web (sistem/smartphone_controller_web.js)
//       + Dukungan Input Analog Joystick 360° & D-Pad WASD + Seluruh Shortcut Keyboard + Mode Mengemudi HP
{
  const SCW = ctx.SCW;
  const htmlAG = fs.readFileSync('index.html', 'utf8');

  // 1. Deteksi perangkat Smartphone vs Desktop
  const detAndroid = SCW.deteksiPerangkatSmartphone({
    window: { innerWidth: 390, innerHeight: 844, ontouchstart: null, matchMedia: () => ({ matches: true }) },
    navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36', maxTouchPoints: 5 }
  });
  const detDesktop = SCW.deteksiPerangkatSmartphone({
    window: { innerWidth: 1920, innerHeight: 1080, matchMedia: () => ({ matches: false }) },
    navigator: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0', maxTouchPoints: 0 }
  });
  if (!detAndroid.adalahSmartphone || detAndroid.orientasi !== 'portrait' || detDesktop.adalahSmartphone || detDesktop.orientasi !== 'landscape') {
    throw new Error('12ag: deteksiPerangkatSmartphone salah: ' + JSON.stringify({ detAndroid, detDesktop }));
  }

  // 2. Kalkulasi vektor joystick 360 derajat & deadzone
  const vDz = SCW.hitungVektorJoystick(2, -2, 46);
  const vAtas = SCW.hitungVektorJoystick(0, -46, 46);
  const vKanan = SCW.hitungVektorJoystick(46, 0, 46);
  if (vDz.aktif || vDz.maju !== 0 || !vAtas.aktif || vAtas.maju < 0.98 || !vKanan.aktif || vKanan.samping < 0.98) {
    throw new Error('12ag: hitungVektorJoystick tidak akurat: ' + JSON.stringify({ vDz, vAtas, vKanan }));
  }

  // 3. Integrasi penuh dengan sistem/controller.js (Analog Joystick + D-Pad WASD + seluruh shortcut Q/R/Space/E/X/Z/J/T/L/?/Esc)
  let trInteraksi = 0, trSerang = 0, trDuduk = 0;
  const evGlobal = [];
  const ctrlHp = ctx.CR.buatControllerKarakter({
    padaTriggerInteraksi: () => { trInteraksi++; },
    padaTriggerSerang: () => { trSerang++; },
    padaTriggerDuduk: () => { trDuduk++; }
  });
  const scHp = SCW.buatSmartphoneControllerWeb({
    controller: ctrlHp,
    aktifAwal: true,
    lewatWindow: false,
    padaEventShortcut: (jenis, info) => { if (jenis === 'keydown') evGlobal.push(info.code); }
  });

  // 3a. Analog Joystick 360 menggerakkan karakter maju-kanan
  const karHp = { position: { x: 0, y: 0, z: -8, set(x, y, z) { Object.assign(this, { x, y, z }); } }, rotation: { y: 0 } };
  scHp.aturJoystick(32, -32, 46);
  const resJoy = ctrlHp.perbarui(0.15, karHp, { sudutKamera: 0, pijakan: () => 0, kolisi3D: false });
  if (!resJoy.bergerak || karHp.position.z >= -8 || karHp.position.x <= 0) {
    throw new Error('12ag: joystick analog gagal menggerakkan karakter: ' + JSON.stringify({ resJoy, pos: karHp.position }));
  }
  scHp.resetJoystick();
  if (ctrlHp.arahInput().bergerak) throw new Error('12ag: resetJoystick gagal menghentikan input analog');

  // 3b. Mode D-Pad WASD
  scHp.aturModeGerak('dpad');
  scHp.tekanShortcut('KeyW');
  scHp.tekanShortcut('KeyA');
  const arDPad = ctrlHp.arahInput();
  if (arDPad.maju !== 1 || arDPad.samping !== -1) {
    throw new Error('12ag: tombol D-Pad W+A gagal terbaca di controller: ' + JSON.stringify(arDPad));
  }
  scHp.lepasSemua();
  if (ctrlHp.arahInput().bergerak) throw new Error('12ag: lepasSemua gagal mereset tombol D-Pad (anti-stuck)');

  // 3c. Seluruh shortcut aksi & pose
  scHp.ketukShortcut('KeyR');
  if (!ctrlHp.sedangLari()) throw new Error('12ag: tombol HP [R] Lari gagal aktif');
  scHp.ketukShortcut('KeyQ');
  if (!ctrlHp.sedangJalan()) throw new Error('12ag: tombol HP [Q] Jalan Auto gagal aktif');
  scHp.ketukShortcut('KeyJ');
  if (!ctrlHp.state.sedangJongkok) throw new Error('12ag: tombol HP [J] Jongkok gagal aktif');
  scHp.ketukShortcut('KeyT');
  if (!ctrlHp.state.sedangTiarap) throw new Error('12ag: tombol HP [T] Tiarap gagal aktif');
  scHp.ketukShortcut('KeyT'); // matikan tiarap
  scHp.ketukShortcut('KeyZ');
  scHp.ketukShortcut('KeyE');
  scHp.ketukShortcut('KeyX');
  scHp.tekanShortcut('Space');
  const lompatOk = !ctrlHp.state.diTanah;
  scHp.lepasShortcut('Space');
  scHp.ketukShortcut('Slash');
  scHp.ketukShortcut('Escape');
  if (trInteraksi < 1 || trSerang < 1 || trDuduk < 1 || !lompatOk || !evGlobal.includes('Slash') || !evGlobal.includes('Escape')) {
    throw new Error('12ag: shortcut E/X/Z/Space/?/Esc gagal dipicu: ' + JSON.stringify({ trInteraksi, trSerang, trDuduk, lompatOk, evGlobal }));
  }

  // 3d. Mode mengemudi otomatis & Lampu [L] + Turbo [Space]
  ctrlHp.state.sedangMengemudi = true;
  ctrlHp.state.lampuAktif = true;
  scHp.perbaruiStatus({ sedangMengemudi: true, paksa: true });
  scHp.ketukShortcut('KeyL');
  scHp.tekanShortcut('KeyW');
  scHp.tekanShortcut('Space');
  const driveOk = scHp.state.modeMengemudi && !ctrlHp.state.lampuAktif && ctrlHp.tombol.has('w') && ctrlHp.tombol.has('space');
  scHp.lepasSemua();
  if (!driveOk || ctrlHp.tombol.size !== 0) {
    throw new Error('12ag: mode mengemudi HP (Gas/Turbo/Lampu/Anti-stuck) gagal');
  }

  // 4. Validasi integrasi index.html & katalog 606 file
  const idxCtrl = htmlAG.indexOf('sistem/controller.js');
  const idxHp = htmlAG.indexOf('sistem/smartphone_controller_web.js');
  if (idxCtrl < 0 || idxHp < 0 || idxHp < idxCtrl) {
    throw new Error('12ag: sistem/smartphone_controller_web.js harus dimuat di index.html setelah sistem/controller.js');
  }
  for (const tk of ['tombolKontrolHP', 'buatSmartphoneControllerWeb', 'panel-hp-tutup']) {
    if (!htmlAG.includes(tk)) throw new Error('12ag: integrasi UI HP hilang di index.html: ' + tk);
  }
  if (ctx.KAT.DAFTAR_FILE_PROYEK.length < 606 || !ctx.KAT.DAFTAR_FILE_PROYEK.some(f => f.path === 'sistem/smartphone_controller_web.js')) {
    throw new Error('12ag: katalog_proyek.js belum mencatat sistem/smartphone_controller_web.js (total: ' + ctx.KAT.DAFTAR_FILE_PROYEK.length + ')');
  }
  console.log(`12ag OK: Smartphone Controller Web (Joystick 360° + D-Pad WASD + Mode Mengemudi + 16 Shortcut + Anti-Stuck) lulus! file: ${ctx.KAT.DAFTAR_FILE_PROYEK.length}`);
}

// 12ah. Uji Optimasi FPS Smartphone & WebGL (Cache kurva jalan & heightmap Float64 terrain,
//       Universal Actor & Vehicle Distance LOD, Pembekuan Matriks Statis, Dynamic Shader Light Culling,
//       Zero backdrop-filter di HP, & Auto-Profil Performa + antialias:false di Smartphone)
{
  const LD = ctx.LD;
  const RO = ctx.RO;
  const htmlAH = fs.readFileSync('index.html', 'utf8');
  const hpSrcAH = fs.readFileSync('sistem/smartphone_controller_web.js', 'utf8');
  const jlnSrcAH = fs.readFileSync('dunia/jalan.js', 'utf8');
  const terSrcAH = fs.readFileSync('dunia/terrain.js', 'utf8');

  // 1. Cache ruas jalan & heightmap terrain Float64Array aktif dan konsisten
  if (!jlnSrcAH.includes('_cacheRuasHalus') || !terSrcAH.includes('_cacheGridTerrain')) {
    throw new Error('12ah: cache kurva jalan (_cacheRuasHalus) atau heightmap terrain (_cacheGridTerrain) hilang');
  }
  const h1 = M.tinggiPeta(0, -8);
  const h2 = M.tinggiPeta(0, -8);
  const h3 = M.tinggiPeta(-196, -196);
  const h4 = M.tinggiPeta(-196, -196);
  if (!Number.isFinite(h1) || h1 !== h2 || h3 !== h4) {
    throw new Error('12ah: hasil cache heightmap terrain tidak konsisten');
  }

  // 2. Universal Actor & Vehicle LOD culling
  const prSimpanAH = LD.ATURAN_LOD.presetAktif;
  vm.runInContext('aturPresetLOD("performa")', ctx);
  const akDekatAH = ctx.buatKarakter(THREE, ctx.T[0]); akDekatAH.position.set(5, 0, 5);
  const akJauhAH = ctx.buatKarakter(THREE, ctx.T[0]); akJauhAH.position.set(220, 0, 220);
  const vAkD = LD.perbaruiVisibilitasLODAktor(akDekatAH, { x: 0, y: 2, z: 0 });
  const vAkJ = LD.perbaruiVisibilitasLODAktor(akJauhAH, { x: 0, y: 2, z: 0 });
  if (!vAkD || !akDekatAH.visible || vAkJ || akJauhAH.visible) {
    throw new Error('12ah: perbaruiVisibilitasLODAktor gagal menyembunyikan aktor jauh di preset performa');
  }
  const mobDekatAH = { position: new V(10, 0, 10), visible: true };
  const mobJauhAH = { position: new V(260, 0, 260), visible: true };
  const mobWajibAH = { position: new V(260, 0, 260), visible: true };
  const stKendAH = LD.perbaruiVisibilitasLODKendaraan([mobDekatAH, mobJauhAH, mobWajibAH], { x: 0, y: 2, z: 0 }, { kendaraanWajib: mobWajibAH });
  if (stKendAH.terlihat !== 2 || !mobDekatAH.visible || mobJauhAH.visible || !mobWajibAH.visible) {
    throw new Error('12ah: perbaruiVisibilitasLODKendaraan gagal menyaring kendaraan jauh: ' + JSON.stringify(stKendAH));
  }
  vm.runInContext(`aturPresetLOD("${prSimpanAH}")`, ctx);

  // 3. Pembekuan matriks statis (bekukanMatriksStatis) membekukan mesh statis & tetap menyisakan mesh dinamis/pintu/karakter
  const rootBeku = new THREE.Group();
  const mStatis = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial());
  mStatis.matrixAutoUpdate = true;
  const mPintuDin = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial());
  mPintuDin.matrixAutoUpdate = true;
  mPintuDin.userData.dinamis = true;
  rootBeku.add(mStatis, mPintuDin, akDekatAH);
  const jmlBeku = RO.bekukanMatriksStatis(rootBeku);
  if (jmlBeku !== 1 || mStatis.matrixAutoUpdate !== false || mPintuDin.matrixAutoUpdate !== true) {
    throw new Error(`12ah: bekukanMatriksStatis tidak akurat: beku=${jmlBeku} statis=${mStatis.matrixAutoUpdate} pintu=${mPintuDin.matrixAutoUpdate}`);
  }

  // 4. Lampu shader mati saat siang (`visible = false` bila intensity === 0)
  const scLightAH = new THREE.Group();
  const ltAH = ctx.LT.buatSistemLighting(THREE, scLightAH, { shadowMap: { enabled: false, type: 0 } });
  ltAH.aturWaktu('siang');
  ltAH.perbarui({ dt: 0.05, diPeta: true, hujan: false, fokus: { x: 0, y: 0, z: 0 } });
  const lampuJalanNyalaSiang = ltAH.poolLampuJalan.some(l => l.visible);
  if (lampuJalanNyalaSiang || ltAH.lampuDepanSpot.visible || ltAH.lampuRemPoint.visible) {
    throw new Error('12ah: PointLight/SpotLight nonaktif seharusnya visible=false agar keluar dari loop shader GPU');
  }

  // 5. Smartphone bebas backdrop-filter blur & auto-profil mobile di index.html
  if (hpSrcAH.includes('backdrop-filter')) {
    throw new Error('12ah: sistem/smartphone_controller_web.js masih memakai backdrop-filter (penyebab lag GPU HP!)');
  }
  for (const tk of ['_adalahPerangkatHP', 'antialias: !_adalahPerangkatHP', 'bekukanAdegan(peta.grup)', 'backdrop-filter: none !important']) {
    if (!htmlAH.includes(tk)) throw new Error('12ah: optimasi HP belum terpasang di index.html: ' + tk);
  }
  console.log(`12ah OK: Optimasi FPS Smartphone (Cache Jalan/Terrain Float64, Actor/Vehicle/Building LOD, Freeze Matriks Statis, Culling Lampu Shader, 0 backdrop-filter HP, & Auto-Profil Performa Mobile) lulus!`);
}

console.log('kolisi.js & kamera_ruangan.js jalan, kotak 3D:', ctx.KL.RINTANGAN_3D.length, 'bangunan:', statKolisi.bangunan, 'objek:', statKolisi.objek, 'alam:', statKolisi.alam, 'jalan:', statKolisi.jalan, 'lantai:', statKolisi.lantai, 'bagianHumanoid:', bagHuman.length, 'jarakCamRuang:', jarakCamKeKar.toFixed(2), 'puncak kepala pintu:', maksKepalaPintu.toFixed(2));
