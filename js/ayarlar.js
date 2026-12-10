// Firmaya göre değişen her şey burada. Yeni bir stüdyo için yalnız bu dosya düzenlenir.
export const AYAR = {
  // Araç modeli ve parça eşleşmesi. Başka bir model için yalnız bu blok değişir.
  model: {
    dosya: 'model/AudiRS5.glb',
    hdri: 'hdri/studio_small_09_2k.hdr',
    ileri: '+z',                       // otomatik | '+z' | '-z' | '+x' | '-x'
    farAdi: null,                      // ön yönü bulmak için (otomatik)
    stopAdi: null,
    boya: [/^Paint$/],                 // malzeme adları: ana boya, ikinci boya
    // Gövde tek parça olduğundan kapsam bölgeleri: aracın boyuna (z) ve yüksekliğine (y) oranla, 0 arka/alt, 1 ön/üst
    bolge: { kaput: { z: 0.64, y: 0.45 }, on: { z: 0.58 } },
    camParca: [],
    camMalzeme: /^Glass$/, onCam: null,
    gizle: [],
    kaputAdi: /^$/,
    aynaAdi: /^$/,
  },

  marka: {
    ad: 'Aracını Gör',
    alt: 'PPF · Renk değişimi · Cam filmi',
    slogan: 'Kaplamayı yaptırmadan önce aracının nasıl duracağını gör.',
  },

  // Aracın fabrika boyası (model temsilidir)
  fabrika: [
    { id: 'kirmizi', ad: 'Kırmızı', p1: '#b3151d', p2: '#1b1b1d' },
    { id: 'inci',    ad: 'İnci beyaz', p1: '#d9d7d1', p2: '#b4b4b4' },
    { id: 'grafit',  ad: 'Grafit', p1: '#3d3f44', p2: '#2a2c30' },
  ],

  hizmetler: [
    { id: 'ppf-seffaf', ad: 'Şeffaf PPF', not: 'Boyayı taş ve çiziğe karşı korur, görünümü değiştirmez.' },
    { id: 'ppf-mat',    ad: 'Mat PPF',    not: 'Parlak boyayı mata çevirir ve korur. Geri alınabilir.' },
    { id: 'renk',       ad: 'Renk değişimi', not: 'Aracın rengini değiştirir. Fabrika boyası altında kalır.' },
  ],

  renkler: [
    { id: 'siyah',   ad: 'Siyah',        hex: '#16171a' },
    { id: 'nardo',   ad: 'Nardo gri',    hex: '#8a8c90' },
    { id: 'beyaz',   ad: 'Beyaz',        hex: '#eeede9' },
    { id: 'mavi',    ad: 'Gece mavisi',  hex: '#1c3a8c' },
    { id: 'yesil',   ad: 'Zümrüt',       hex: '#0f5a45' },
    { id: 'turuncu', ad: 'Turuncu',      hex: '#dd5f18' },
    { id: 'mor',     ad: 'Mor',          hex: '#5a2a86' },
    { id: 'sampanya',ad: 'Şampanya',     hex: '#b9996a' },
  ],

  yuzeyler: [
    { id: 'parlak',  ad: 'Parlak',  roughness: 0.14, metalness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.04 },
    { id: 'saten',   ad: 'Saten',   roughness: 0.38, metalness: 0.2,  clearcoat: 0.25, clearcoatRoughness: 0.35 },
    { id: 'mat',     ad: 'Mat',     roughness: 0.72, metalness: 0.1,  clearcoat: 0.0, clearcoatRoughness: 0.6 },
    { id: 'metalik', ad: 'Metalik', roughness: 0.24, metalness: 0.9,  clearcoat: 0.6, clearcoatRoughness: 0.08 },
  ],

  kapsamlar: [
    { id: 'kaput', ad: 'Kaput' },
    { id: 'on',    ad: 'Ön takım' },
    { id: 'full',  ad: 'Tüm araç' },
  ],

  camNot: 'önizlemede tüm camlar',
  // Önizlemede model tek cam parçası olduğundan ön cam da kararır; özet mesajında yalnız yan ve arka cam yazar
  cam: [
    { id: 'yok', ad: 'Yok',  gecirgenlik: 1.0 },
    { id: '35',  ad: '%35',  gecirgenlik: 0.35 },
    { id: '20',  ad: '%20',  gecirgenlik: 0.20 },
    { id: '05',  ad: '%5',   gecirgenlik: 0.05 },
  ],

  uyari: 'Ekrandaki renkler yaklaşıktır; kesin renk için film numune kitabına bakılır. Araç modeli temsilidir.',
  kaynak: 'Araç modeli: "Audi RS5", WillisChiejina, CC BY (Sketchfab). Işık: Poly Haven, CC0.',
};
