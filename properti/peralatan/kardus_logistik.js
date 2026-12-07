// Properti Kardus Logistik Pabrik (properti/peralatan/kardus_logistik.js)
tambahProperti('kardusLogistik', (g, opsi, { kotak }) => {
  const w = opsi.w ?? 0.44;
  const h = opsi.h ?? 0.34;
  const d = opsi.d ?? 0.38;
  const karton = opsi.warna ?? 0xc2935b;
  const lakban = 0x9a6d3a;
  kotak(g, w, h, d, karton, 0, h / 2, 0);
  kotak(g, w + 0.008, 0.014, 0.07, lakban, 0, h + 0.002, 0);
  kotak(g, 0.014, 0.08, 0.07, lakban, w / 2 + 0.002, h - 0.036, 0);
  kotak(g, 0.014, 0.08, 0.07, lakban, -w / 2 - 0.002, h - 0.036, 0);
  // Label pengiriman putih & barcode
  kotak(g, w * 0.42, h * 0.34, 0.008, 0xf8fafc, -w * 0.14, h * 0.62, d / 2 + 0.003);
  kotak(g, w * 0.28, 0.026, 0.004, 0x1e293b, -w * 0.14, h * 0.56, d / 2 + 0.007);
  kotak(g, 0.06, 0.06, 0.008, 0x15803d, w * 0.28, h * 0.28, d / 2 + 0.003); // stempel teh hijau
}, { tipe: 'peralatan' });

