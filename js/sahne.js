import * as THREE from 'three';
import { GLTFLoader } from 'addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'addons/loaders/RGBELoader.js';
import { OrbitControls } from 'addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'addons/environments/RoomEnvironment.js';

const ARAC_UZUNLUK = 4.6;

function radyal(boyut, duraklar) {
  const c = document.createElement('canvas');
  c.width = c.height = boyut;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(boyut / 2, boyut / 2, 0, boyut / 2, boyut / 2, boyut / 2);
  duraklar.forEach(([o, renk]) => gr.addColorStop(o, renk));
  g.fillStyle = gr;
  g.fillRect(0, 0, boyut, boyut);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Zemin: yansımayı soldurup bırakan koyu bir örtü, ışık halesi ve gölge
function zeminKur() {
  const grup = new THREE.Group();
  const ortu = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26),
    new THREE.MeshBasicMaterial({
      map: radyal(512, [[0, 'rgba(14,15,19,.80)'], [0.35, 'rgba(14,15,19,.90)'], [0.7, 'rgba(14,15,19,.97)'], [1, 'rgba(14,15,19,1)']]),
      transparent: true, depthWrite: false, toneMapped: false,
    }),
  );
  ortu.rotation.x = -Math.PI / 2;
  ortu.position.y = 0.0005;
  ortu.renderOrder = 1;
  const isik = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({
      map: radyal(512, [[0, 'rgba(255,255,255,.09)'], [0.45, 'rgba(255,255,255,.025)'], [1, 'rgba(255,255,255,0)']]),
      transparent: true, depthWrite: false, toneMapped: false,
    }),
  );
  isik.rotation.x = -Math.PI / 2;
  isik.position.y = 0.001;
  isik.renderOrder = 2;
  const golge = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 6.2),
    new THREE.MeshBasicMaterial({
      map: radyal(512, [[0, 'rgba(0,0,0,.95)'], [0.5, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,0)']]),
      transparent: true, depthWrite: false, toneMapped: false,
    }),
  );
  golge.rotation.x = -Math.PI / 2;
  golge.position.y = 0.002;
  golge.renderOrder = 3;
  grup.add(ortu, isik, golge);
  return grup;
}

export async function sahneKur(canvas, { ayar, ilerleme }) {
  const M = ayar.model;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // Telefonda 4 kopya çizildiği için çözünürlük sınırı daha düşük tutulur
  const telefon = window.matchMedia('(max-width: 860px), (pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.setScissorTest(true);
  renderer.localClippingEnabled = true;

  // ---- Işık: gerçek stüdyo HDRI, olmazsa yerleşik oda ----
  const pmrem = new THREE.PMREMGenerator(renderer);
  let env;
  try {
    const hdr = await new RGBELoader().loadAsync(M.hdri);
    env = pmrem.fromEquirectangular(hdr).texture;
    hdr.dispose();
  } catch (e) {
    console.warn('HDRI yüklenemedi, yerleşik ışık kullanılıyor', e);
    env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  }

  const sahneA = new THREE.Scene();
  const sahneB = new THREE.Scene();
  sahneA.environment = env;
  sahneB.environment = env;

  const kamera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  kamera.position.set(5.6, 1.7, 6.6);
  const kontrol = new OrbitControls(kamera, canvas);
  kontrol.target.set(0, 0.6, 0);
  kontrol.enableDamping = true;
  kontrol.dampingFactor = 0.07;
  kontrol.enablePan = false;
  kontrol.minDistance = 4.6;
  kontrol.maxDistance = 12;
  kontrol.minPolarAngle = Math.PI * 0.27;
  kontrol.maxPolarAngle = Math.PI * 0.51;
  kontrol.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  kontrol.autoRotateSpeed = 0.7;
  kontrol.update();

  // ---- Model ----
  const gltf = await new GLTFLoader().loadAsync(M.dosya, (e) => {
    ilerleme?.(e.total ? e.loaded / e.total : 0.5);
  });
  const arac = gltf.scene;

  // Ölçekle, ortala, zemine oturt
  let kutu = new THREE.Box3().setFromObject(arac);
  let boy = kutu.getSize(new THREE.Vector3());
  arac.scale.setScalar(ARAC_UZUNLUK / Math.max(boy.x, boy.z));
  arac.updateMatrixWorld(true);
  kutu = new THREE.Box3().setFromObject(arac);
  const merkez = kutu.getCenter(new THREE.Vector3());
  arac.position.set(-merkez.x, -kutu.min.y, -merkez.z);
  arac.updateMatrixWorld(true);

  // Ön tarafı +Z'ye çevir
  let donus = 0;
  if (M.ileri && M.ileri !== 'otomatik') {
    donus = { '+z': 0, '-z': Math.PI, '+x': -Math.PI / 2, '-x': Math.PI / 2 }[M.ileri] ?? 0;
  } else {
    const bul = (re) => { let o = null; arac.traverse((n) => { if (!o && re.test(n.name || '')) o = n; }); return o; };
    const on = bul(M.farAdi), arka = bul(M.stopAdi);
    if (on && arka) {
      const c = (n) => new THREE.Box3().setFromObject(n).getCenter(new THREE.Vector3());
      const ileri = c(on).sub(c(arka));
      donus = -Math.atan2(ileri.x, ileri.z);
    }
  }

  const aracB = arac.clone(true);
  const aynaA = arac.clone(true);
  const aynaB = arac.clone(true);
  const kok = (...cocuklar) => { const g = new THREE.Group(); g.rotation.y = donus; g.add(...cocuklar); return g; };
  const kokA = kok(arac);
  const kokB = kok(aracB);
  const yansA = new THREE.Group(); yansA.scale.y = -1; yansA.add(kok(aynaA));
  const yansB = new THREE.Group(); yansB.scale.y = -1; yansB.add(kok(aynaB));
  sahneA.add(yansA, zeminKur(), kokA);
  sahneB.add(yansB, zeminKur(), kokB);
  kokA.updateMatrixWorld(true);

  const uzunluk = new THREE.Box3().setFromObject(kokA).getSize(new THREE.Vector3()).z;

  // Parçaları eşle
  const liste = (k) => { const l = []; k.traverse((o) => o.isMesh && l.push(o)); return l; };
  const lA = liste(arac), lB = liste(aracB), lyA = liste(aynaA), lyB = liste(aynaB);

  const matAdi = (m) => (Array.isArray(m) ? (m[0] && m[0].name) : m.name) || '';
  const parcalar = [];
  lA.forEach((a, i) => {
    const b = lB[i], ya = lyA[i], yb = lyB[i];
    const adi = a.name || '';
    const mat = matAdi(a.material);
    if (M.gizle.some((re) => re.test(adi) || re.test(mat))) { [a, b, ya, yb].forEach((x) => { x.visible = false; }); return; }
    let rol = null;
    const bi = M.boya.findIndex((re) => re.test(mat));
    if (bi >= 0) rol = 'p' + Math.min(bi + 1, 2);
    else if (M.camParca.some((re) => re.test(adi)) || (M.camMalzeme && M.camMalzeme.test(mat) && !(M.onCam && M.onCam.test(adi)))) rol = 'cam';
    if (!rol) return;
    const c = new THREE.Box3().setFromObject(a).getCenter(new THREE.Vector3());
    const cd = c.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), donus);
    parcalar.push({ a, b, ya, yb, rol, adi, mat, onde: cd.z > uzunluk * 0.18 });
  });
  const boyalilar = parcalar.filter((p) => p.rol === 'p1' || p.rol === 'p2');
  const camlar = parcalar.filter((p) => p.rol === 'cam');

  const kapsamSetleri = {
    kaput: new Set(boyalilar.filter((p) => M.kaputAdi.test(p.adi)).map((p) => p.b)),
    on: new Set(boyalilar.filter((p) => M.kaputAdi.test(p.adi) || M.aynaAdi.test(p.adi) || p.onde).map((p) => p.b)),
    full: new Set(boyalilar.map((p) => p.b)),
  };

  // Parçalara bölünmemiş modellerde kapsam, kırpma düzlemleriyle bölgeye ayrılır
  const bolgeli = !!M.bolge;
  const kokKutu = new THREE.Box3().setFromObject(kokA);
  const zmn = kokKutu.min.z, zmx = kokKutu.max.z, ymn = kokKutu.min.y, ymx = kokKutu.max.y;
  const duzlemler = (b, ayna) => {
    const pl = [];
    if (b.z !== undefined) pl.push(new THREE.Plane(new THREE.Vector3(0, 0, 1), -(zmn + b.z * (zmx - zmn))));
    if (b.y !== undefined) {
      const yc = ymn + b.y * (ymx - ymn);
      pl.push(new THREE.Plane(new THREE.Vector3(0, ayna ? -1 : 1, 0), -yc));
    }
    return pl;
  };
  if (bolgeli) {
    boyalilar.forEach((p) => {
      p.ob = p.b.clone(); p.b.parent.add(p.ob); p.ob.visible = false;
      p.yob = p.yb.clone(); p.yb.parent.add(p.yob); p.yob.visible = false;
    });
  }

  // ---- Malzemeler ----
  const boya = (hex, o = {}) => new THREE.MeshPhysicalMaterial({
    color: hex, metalness: 0.25, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.8, ...o,
  });
  const camOrijinal = camlar.length ? camlar[0].a.material : null;
  const camMat = camOrijinal && !Array.isArray(camOrijinal) ? camOrijinal.clone() : null;

  function uygula(d) {
    const fab = ayar.fabrika.find((f) => f.id === d.fabrika) || ayar.fabrika[0];
    const taban = { p1: boya(fab.p1), p2: boya(fab.p2, { metalness: 0.15 }) };
    boyalilar.forEach((p) => { p.a.material = taban[p.rol]; p.ya.material = taban[p.rol]; });

    const yuzey = ayar.yuzeyler.find((y) => y.id === d.yuzey) || ayar.yuzeyler[0];
    const renk = ayar.renkler.find((r) => r.id === d.renk) || ayar.renkler[0];
    let film;
    if (d.hizmet === 'ppf-mat') {
      film = {
        p1: boya(fab.p1, { roughness: 0.62, metalness: 0.12, clearcoat: 0, clearcoatRoughness: 0.6 }),
        p2: boya(fab.p2, { roughness: 0.62, metalness: 0.08, clearcoat: 0, clearcoatRoughness: 0.6 }),
      };
    } else if (d.hizmet === 'renk') {
      const m = boya(renk.hex, {
        roughness: yuzey.roughness, metalness: yuzey.metalness,
        clearcoat: yuzey.clearcoat, clearcoatRoughness: yuzey.clearcoatRoughness,
      });
      film = { p1: m, p2: m };
    } else {
      const tint = new THREE.Color('#2fd6c6');
      const koru = (hex) => {
        const m = boya(hex, { clearcoat: 1, clearcoatRoughness: 0.02, roughness: 0.2 });
        if (d.koruma) { m.color.lerp(tint, 0.07); m.emissive = tint.clone(); m.emissiveIntensity = 0.022; }
        return m;
      };
      film = { p1: koru(fab.p1), p2: koru(fab.p2) };
    }
    if (bolgeli) {
      const tam = d.kapsam === 'full' || !M.bolge[d.kapsam];
      const kirp = (m, ayna) => {
        const c = m.clone();
        c.clippingPlanes = duzlemler(M.bolge[d.kapsam], ayna);
        c.polygonOffset = true; c.polygonOffsetFactor = -2; c.polygonOffsetUnits = -2;
        return c;
      };
      boyalilar.forEach((p) => {
        if (tam) {
          p.b.material = film[p.rol]; p.yb.material = film[p.rol];
          p.ob.visible = false; p.yob.visible = false;
        } else {
          p.b.material = taban[p.rol]; p.yb.material = taban[p.rol];
          p.ob.material = kirp(film[p.rol], false); p.yob.material = kirp(film[p.rol], true);
          p.ob.visible = true; p.yob.visible = true;
        }
      });
    } else {
      const kapsam = kapsamSetleri[d.kapsam] || kapsamSetleri.full;
      boyalilar.forEach((p) => {
        const m = kapsam.has(p.b) ? film[p.rol] : taban[p.rol];
        p.b.material = m; p.yb.material = m;
      });
    }

    // Cam filmi
    if (camMat) {
      const c = ayar.cam.find((x) => x.id === d.cam) || ayar.cam[0];
      const m = camMat.clone();
      m.color.setScalar(Math.pow(c.gecirgenlik, 0.6));
      if (m.transparent) m.opacity = Math.min(1, m.opacity + (1 - c.gecirgenlik) * 0.6);
      camlar.forEach((p) => { p.b.material = m; p.yb.material = m; p.a.material = camOrijinal; p.ya.material = camOrijinal; });
    }
  }

  // ---- Önce/sonra ve çizim ----
  let bolme = 0.5;
  const durumCam = { anim: null };

  function boyutla() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.fov = w / h < 0.9 ? 40 : 30;
    kamera.updateProjectionMatrix();
  }
  new ResizeObserver(boyutla).observe(canvas);
  boyutla();

  function kare() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    kontrol.update();
    const x = Math.round(w * bolme);
    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    renderer.clear();
    if (x > 0) { renderer.setScissor(0, 0, x, h); renderer.render(sahneA, kamera); }
    if (x < w) { renderer.setScissor(x, 0, w - x, h); renderer.render(sahneB, kamera); }
  }

  const GORUNUMLER = {
    on:   [0.0, 1.35, 7.4],
    uc:   [5.6, 1.7, 6.6],
    yan:  [7.6, 1.2, 0.0],
    arka: [0.0, 1.45, -7.4],
  };
  function gorunum(ad) {
    const hedef = GORUNUMLER[ad];
    if (!hedef) return;
    kontrol.autoRotate = false;
    durumCam.anim = { t0: performance.now(), sure: 800, from: kamera.position.clone(), to: new THREE.Vector3(...hedef) };
  }

  function animAdim(simdi) {
    const a = durumCam.anim;
    if (!a) return;
    const k = Math.min((simdi - a.t0) / a.sure, 1);
    const e = 1 - Math.pow(1 - k, 4);
    kamera.position.lerpVectors(a.from, a.to, e);
    if (k >= 1) durumCam.anim = null;
  }

  function dongu(simdi) {
    animAdim(simdi);
    kare();
    requestAnimationFrame(dongu);
  }
  requestAnimationFrame(dongu);

  kontrol.addEventListener('start', () => { kontrol.autoRotate = false; durumCam.anim = null; });

  function png() {
    kare();
    return canvas.toDataURL('image/png');
  }

  return {
    uygula,
    bolmeAyarla: (v) => { bolme = Math.min(Math.max(v, 0), 1); },
    gorunum,
    dondur: (acik) => { kontrol.autoRotate = acik; },
    donuyorMu: () => kontrol.autoRotate,
    png,
    // Yeni bir model eklerken parça eşleşmesini görmek için
    _parcalar: parcalar,
    _arac: arac,
    _bilgi: () => ({
      parca: parcalar.length, boyali: boyalilar.length, cam: camlar.length,
      kaput: kapsamSetleri.kaput.size, on: kapsamSetleri.on.size, full: kapsamSetleri.full.size,
      boyalar: boyalilar.map((p) => `${p.adi} | ${p.mat} | ${p.rol} | ${p.onde ? 'on' : '-'}`),
      tumMalzemeler: [...new Set(lA.map((m) => matAdi(m.material)))],
      tumParcalar: lA.map((m) => m.name),
    }),
  };
}
