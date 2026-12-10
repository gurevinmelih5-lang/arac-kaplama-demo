import { AYAR } from './ayarlar.js';
import { sahneKur } from './sahne.js';

const $ = (s, k = document) => k.querySelector(s);
const durum = {
  fabrika: 'kirmizi', hizmet: 'renk', renk: 'nardo', yuzey: 'saten',
  kapsam: 'full', cam: 'yok', koruma: true,
};

// ---- Panel ----
function swatchlar(liste, grup, secili, alan) {
  return liste.map((o) => `<button class="swatch" data-grup="${grup}" data-deger="${o.id}" style="--c:${o[alan]}" title="${o.ad}" aria-label="${o.ad}" aria-pressed="${secili === o.id}"></button>`).join('');
}
function chipler(liste, grup, secili) {
  return liste.map((o) => `<button class="chip" data-grup="${grup}" data-deger="${o.id}" aria-pressed="${secili === o.id}">${o.ad}</button>`).join('');
}
function panelCiz() {
  $('#panelIc').innerHTML = `
    <section class="grup">
      <h2 class="grup__baslik">Aracının rengi <span class="grup__deger" id="degerFabrika"></span></h2>
      <div class="satir">${swatchlar(AYAR.fabrika, 'fabrika', durum.fabrika, 'p1')}</div>
    </section>

    <section class="grup">
      <h2 class="grup__baslik">Hizmet</h2>
      <div class="kart-satir">
        ${AYAR.hizmetler.map((h) => `<button class="kart" data-grup="hizmet" data-deger="${h.id}" aria-pressed="${durum.hizmet === h.id}"><span class="kart__ad">${h.ad}</span><span class="kart__not">${h.not}</span></button>`).join('')}
      </div>
      <div class="anahtar" id="korumaAnahtar" hidden>
        <span>Korunan alanları vurgula</span>
        <button id="korumaBtn" aria-pressed="${durum.koruma}" aria-label="Korunan alanları vurgula"></button>
      </div>
    </section>

    <section class="grup" id="renkGrup">
      <h2 class="grup__baslik">Renk <span class="grup__deger" id="degerRenk"></span></h2>
      <div class="satir">${swatchlar(AYAR.renkler, 'renk', durum.renk, 'hex')}</div>
      <h2 class="grup__baslik">Yüzey</h2>
      <div class="satir">${chipler(AYAR.yuzeyler, 'yuzey', durum.yuzey)}</div>
    </section>

    <section class="grup">
      <h2 class="grup__baslik">Kapsam</h2>
      <div class="satir">${chipler(AYAR.kapsamlar, 'kapsam', durum.kapsam)}</div>
    </section>

    <section class="grup">
      <h2 class="grup__baslik">Cam filmi <span class="grup__deger">${AYAR.camNot}</span></h2>
      <div class="satir">${chipler(AYAR.cam, 'cam', durum.cam)}</div>
    </section>

    <section class="grup">
      <h2 class="grup__baslik">Seçimlerin</h2>
      <div class="ozet">
        <p class="ozet__metin" id="ozetMetin"></p>
        <div class="ozet__satir">
          <button class="btn" id="kopyaBtn">Özeti kopyala</button>
          <a class="btn btn--ikincil" id="waBtn" target="_blank" rel="noopener">WhatsApp'ta aç</a>
          <button class="btn btn--ikincil" id="kaydetBtn">Görseli kaydet</button>
        </div>
      </div>
      <p class="uyari">${AYAR.uyari}<br>${AYAR.kaynak}</p>
    </section>`;
}

function adi(liste, id) { return (liste.find((o) => o.id === id) || {}).ad || ''; }

function ozetMetni() {
  const s = [
    'Merhaba, aracım için şu uygulamayı düşünüyorum:',
    `• Aracın rengi: ${adi(AYAR.fabrika, durum.fabrika)}`,
    `• Hizmet: ${adi(AYAR.hizmetler, durum.hizmet)}`,
  ];
  if (durum.hizmet === 'renk') s.push(`• Renk: ${adi(AYAR.renkler, durum.renk)}, ${adi(AYAR.yuzeyler, durum.yuzey).toLowerCase()}`);
  s.push(`• Kapsam: ${adi(AYAR.kapsamlar, durum.kapsam)}`);
  if (durum.cam !== 'yok') s.push(`• Cam filmi: ${adi(AYAR.cam, durum.cam)} (yan ve arka cam)`);
  s.push('Uygun bir gün ve fiyat için dönüş yapabilir misiniz?');
  return s.join('\n');
}

let sahne = null;
function yansit() {
  $('#renkGrup').hidden = durum.hizmet !== 'renk';
  $('#korumaAnahtar').hidden = durum.hizmet !== 'ppf-seffaf';
  $('#degerFabrika').textContent = adi(AYAR.fabrika, durum.fabrika);
  $('#degerRenk').textContent = adi(AYAR.renkler, durum.renk);
  document.querySelectorAll('[data-grup]').forEach((b) => {
    b.setAttribute('aria-pressed', String(durum[b.dataset.grup] === b.dataset.deger));
  });
  $('#korumaBtn')?.setAttribute('aria-pressed', String(durum.koruma));
  const metin = ozetMetni();
  $('#ozetMetin').textContent = metin;
  $('#waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(metin);
  sahne?.uygula(durum);
}

function bildir(metin) {
  let el = $('.bildirim');
  if (!el) { el = document.createElement('div'); el.className = 'bildirim'; document.body.append(el); }
  el.textContent = metin;
  el.classList.add('goster');
  clearTimeout(bildir.t);
  bildir.t = setTimeout(() => el.classList.remove('goster'), 1800);
}

// ---- Başlat ----
$('#markaAd').textContent = AYAR.marka.ad;
$('#markaAlt').textContent = AYAR.marka.alt;
$('#slogan').textContent = AYAR.marka.slogan;
panelCiz();

$('#panel').addEventListener('click', (e) => {
  const b = e.target.closest('[data-grup]');
  if (b) { durum[b.dataset.grup] = b.dataset.deger; yansit(); return; }
  if (e.target.closest('#korumaBtn')) { durum.koruma = !durum.koruma; yansit(); return; }
  if (e.target.closest('#kopyaBtn')) {
    navigator.clipboard?.writeText(ozetMetni()).then(() => bildir('Özet kopyalandı'), () => bildir('Kopyalanamadı'));
    return;
  }
  if (e.target.closest('#kaydetBtn') && sahne) {
    const a = document.createElement('a');
    a.href = sahne.png();
    a.download = 'aracini-gor.png';
    a.click();
    bildir('Görsel kaydedildi');
  }
});

// Önce/sonra kaydırıcı
const bolme = $('#bolme');
const tut = $('#bolmeTut');
function bolmeYaz(f) {
  f = Math.min(Math.max(f, 0.03), 0.97);
  bolme.style.setProperty('--x', (f * 100).toFixed(2) + '%');
  tut.setAttribute('aria-valuenow', String(Math.round(f * 100)));
  sahne?.bolmeAyarla(f);
}
tut.addEventListener('pointerdown', (e) => {
  tut.setPointerCapture(e.pointerId);
  tut.classList.add('tutuluyor');
  const r = $('#alan').getBoundingClientRect();
  const hareket = (ev) => bolmeYaz((ev.clientX - r.left) / r.width);
  const bitir = () => { tut.classList.remove('tutuluyor'); tut.removeEventListener('pointermove', hareket); tut.removeEventListener('pointerup', bitir); tut.removeEventListener('pointercancel', bitir); };
  tut.addEventListener('pointermove', hareket);
  tut.addEventListener('pointerup', bitir);
  tut.addEventListener('pointercancel', bitir);
});
tut.addEventListener('keydown', (e) => {
  const mevcut = Number(tut.getAttribute('aria-valuenow')) / 100;
  if (e.key === 'ArrowLeft') { bolmeYaz(mevcut - 0.04); e.preventDefault(); }
  if (e.key === 'ArrowRight') { bolmeYaz(mevcut + 0.04); e.preventDefault(); }
});

// Görünüm çubuğu
document.querySelector('.gorunum').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || !sahne) return;
  if (b.id === 'donBtn') {
    const yeni = !sahne.donuyorMu();
    sahne.dondur(yeni);
    b.setAttribute('aria-pressed', String(yeni));
    return;
  }
  if (b.dataset.gorunum) { sahne.gorunum(b.dataset.gorunum); $('#donBtn').setAttribute('aria-pressed', 'false'); }
});

sahneKur($('#sahne'), {
  ayar: AYAR,
  ilerleme: (f) => { $('#yuklemeBar').style.width = Math.round(f * 100) + '%'; },
}).then((s) => {
  sahne = s;
  window.__sahne = s;
  $('#donBtn').setAttribute('aria-pressed', String(s.donuyorMu()));
  yansit();
  bolmeYaz(0.5);
  $('#yukleme').classList.add('bitti');
}).catch((err) => {
  console.error(err);
  $('.yukleme__ad').textContent = 'Araç yüklenemedi. Sayfayı yenileyin.';
});
