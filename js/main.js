import { initKit } from '../kit/kit.js?v=1';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const html = document.documentElement;
const TZ = 'America/Argentina/Buenos_Aires';
const ahoraBA = () => new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));

/* ---------- fecha y estado del día ---------- */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const SEDES = {
  vdp: {
    nombre: 'Villa del Parque', dir: 'Tinogasta 3174, entre Cuenca y Helguera', lat: -34.6005482, lng: -58.4953934,
    wa: '5491166083174', tel: 'Teléfono 5253-7817 · 5253-7794 · WhatsApp 11 6608-3174',
    franjas: d => (d === 0 || d === 6) ? [[720, 930], [1170, 1410]] : [[1170, 1410]],
  },
  nunez: {
    nombre: 'Núñez', dir: 'Manuel Ugarte 1699, esquina Arribeños', lat: -34.5524422, lng: -58.4546974,
    wa: '5491135205591', tel: 'Solo WhatsApp: 11 3520-5591',
    franjas: () => [[720, 930], [1170, 1410]],
  },
};
const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
function estadoSede(s) {
  const a = ahoraBA(), d = a.getDay(), m = a.getHours() * 60 + a.getMinutes();
  const hoy = s.franjas(d), ab = hoy.find(([x, y]) => m >= x && m < y);
  if (ab) return { abierto: true, txt: `Abierto ahora · cierra ${hhmm(ab[1])} hs` };
  const prox = hoy.find(([x]) => m < x);
  if (prox) return { abierto: false, txt: `Hoy abre ${hhmm(prox[0])} hs` };
  return { abierto: false, txt: `Mañana abre ${hhmm(s.franjas((d + 1) % 7)[0][0])} hs` };
}
{
  const a = ahoraBA();
  $$('.fecha').forEach(e => e.textContent = `${DIAS[a.getDay()]} ${a.getDate()} de ${MESES[a.getMonth()]}`);
  const e = estadoSede(SEDES.vdp);
  $$('.tapa .estado').forEach(x => { x.classList.toggle('abierto', e.abierto); x.querySelector('span').textContent = e.txt; });
  // signo del mes para la promo cumple
  const SIG = [[120, 'Capricornio'], [219, 'Acuario'], [320, 'Piscis'], [420, 'Aries'], [521, 'Tauro'], [621, 'Géminis'], [722, 'Cáncer'], [823, 'Leo'], [923, 'Virgo'], [1023, 'Libra'], [1122, 'Escorpio'], [1222, 'Sagitario'], [1232, 'Capricornio']];
  const k = (a.getMonth() + 1) * 100 + a.getDate();
  $('#signo').textContent = SIG.find(([lim]) => k < lim)[1];
}

/* ---------- intro (firma: sello) ---------- */
const intro = $('#intro');
const terminar = () => {
  html.classList.add('listo'); intro.classList.add('fuera'); document.body.style.overflow = '';
  setTimeout(() => { intro.remove(); html.classList.remove('con-intro'); }, 700);
};
if (html.classList.contains('con-intro')) {
  document.body.style.overflow = 'hidden';
  const dur = innerWidth < 768 ? 1250 : 1600;
  const img = $('.foto-tapa img');
  const espera = Promise.race([
    Promise.all([document.fonts.ready, img && !img.complete ? new Promise(r => { img.onload = img.onerror = r; }) : 0]),
    new Promise(r => setTimeout(r, 1400)),
  ]);
  espera.then(() => { intro.classList.add('go'); setTimeout(terminar, dur); });
} else { html.classList.add('listo'); intro.remove(); }

/* ---------- cintillo después de la tapa ---------- */
new IntersectionObserver(([e]) => $('#cintillo').classList.toggle('ver', !e.isIntersecting), { rootMargin: '-60px 0px 0px 0px' }).observe($('#tapa'));

/* ---------- píldora del panel: oculta sobre la tapa y el WOW ---------- */
{ const vis = new Set(); const obs = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); html.classList.toggle('pill-off', vis.size > 0); }, { threshold: 0.05 });
  obs.observe($('#tapa')); obs.observe($('#escena')); }

/* ---------- entradas al scrollear ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
$$('.rv').forEach(e => io.observe(e));

/* ---------- arrastre con el mouse en filas deslizables ---------- */
function arrastre(el) {
  let x0 = 0, s0 = 0, on = false, movio = false;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    on = true; movio = false; x0 = e.clientX; s0 = el.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!on) return; const dx = e.clientX - x0;
    if (!movio && Math.abs(dx) > 5) { movio = true; el.classList.add('arrastrando'); }
    if (movio) { el.scrollLeft = s0 - dx; e.preventDefault(); }
  });
  addEventListener('pointerup', () => {
    if (!on) return; on = false;
    if (movio) {
      el.classList.remove('arrastrando');
      const bloq = ev => { ev.stopPropagation(); ev.preventDefault(); };
      el.addEventListener('click', bloq, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', bloq, true), 50);
    }
  });
  el.addEventListener('dragstart', e => e.preventDefault());
}
arrastre($('#tira'));

/* ---------- kit ---------- */
const N = new Map();
const kit = await initKit({
  config: 'cliente.json',
  imagenes: { lqip: 'img/lqip.json' },
  carrito: { label: 'Tu antojo' },
  cartas: {
    vidriera: {
      itemClass: 'clasif',
      template: (p, ctx) => {
        const precio = ctx.money(p.precio) ?? 'A confirmar';
        return `<div class="ft">${p.foto ? `<img src="${ctx.asset(p.foto)}" width="760" height="533" alt="Milanesa ${p.nombre}" loading="lazy">` : ''}<span class="n">${String(ctx.index + 1).padStart(2, '0')}</span></div>
          <div class="tx"><h3>${p.nombre} ${(p.etiquetas || []).map(ctx.etiquetaHTML).join('')}</h3><p>${(p.descripcion || '').replace(/ XL para compartir, con papas fritas\.$/, '')}</p>
          <span class="pr">${precio}</span><div data-kit-qty="${p.id}"></div></div>`;
      },
    },
  },
});
document.addEventListener('kit:carta', e => { if (e.detail.el.id === 'vidriera') { const p = e.detail.el.querySelector('.kit-carta__panel'); if (p && !p.dataset.arr) { p.dataset.arr = 1; arrastre(p); } } });
{ const p = $('#vidriera .kit-carta__panel'); if (p) { p.dataset.arr = 1; arrastre(p); p.scrollLeft = 0; addEventListener('load', () => { p.scrollLeft = 0; }); } }

/* reserva de cumple: abre el popup del kit con 6 personas y la casilla de cumple marcada */
function reservarCumple(texto) {
  if (!kit?.reservas) return;
  kit.reservas.abrir({ personas: 6 });
  requestAnimationFrame(() => setTimeout(() => {
    const pop = document.querySelector('.kit-pop--resv') || document;
    const casilla = [...pop.querySelectorAll('input[type=checkbox]')].find(c => /cumple/i.test(c.value + c.name + (c.closest('label')?.textContent || '')));
    if (casilla && !casilla.checked) casilla.click();
    if (texto) {
      const per = [...pop.querySelectorAll('input[type=checkbox]')].find(c => /personalizada/i.test(c.closest('label')?.textContent || ''));
      if (per && !per.checked) per.click();
      const ta = pop.querySelector('textarea[name=comentario]');
      if (ta) { ta.value = `Mila personalizada que diga: ${texto}`; ta.dispatchEvent(new Event('input', { bubbles: true })); }
    }
  }, 60));
}
$('#reservar-cumple').addEventListener('click', () => reservarCumple());

/* ---------- WOW: tu mila, con tu nombre ---------- */
function textura(frita) {
  const c = document.createElement('canvas'); c.width = 840; c.height = 580; const g = c.getContext('2d');
  g.fillStyle = frita ? '#C7852C' : '#E9D7AE'; g.fillRect(0, 0, 840, 580);
  let s = frita ? 7 : 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gr = g.createRadialGradient(420, 260, 60, 420, 290, 520);
  gr.addColorStop(0, frita ? 'rgba(255,214,140,.35)' : 'rgba(255,255,255,.25)'); gr.addColorStop(1, frita ? 'rgba(110,52,8,.35)' : 'rgba(160,130,80,.15)');
  g.fillStyle = gr; g.fillRect(0, 0, 840, 580);
  for (let i = 0; i < 9000; i++) {
    const x = rnd() * 840, y = rnd() * 580, r = .8 + rnd() * (frita ? 3.4 : 2.4), l = rnd();
    g.fillStyle = frita ? (l < .45 ? `rgba(120,58,10,${.25 + rnd() * .35})` : l < .8 ? `rgba(255,205,120,${.3 + rnd() * .4})` : `rgba(80,35,5,${.3 + rnd() * .3})`) : (l < .5 ? `rgba(190,160,110,${.3 + rnd() * .3})` : `rgba(255,248,230,${.4 + rnd() * .4})`);
    g.beginPath(); g.ellipse(x, y, r, r * (.6 + rnd() * .6), rnd() * 3, 0, 7); g.fill();
  }
  return c.toDataURL('image/jpeg', .82);
}
const NS = 'http://www.w3.org/2000/svg';
const svg = $('#mila'), cruda = svg.querySelector('.cruda'), frita = svg.querySelector('.frita');
const texFrita = textura(true);
cruda.setAttribute('href', textura(false)); frita.setAttribute('href', texFrita);
{
  const pat = document.createElementNS(NS, 'pattern'); pat.id = 'empanado';
  for (const [k, v] of Object.entries({ patternUnits: 'userSpaceOnUse', x: 80, y: 60, width: 840, height: 580 })) pat.setAttribute(k, v);
  const pim = document.createElementNS(NS, 'image');
  for (const [k, v] of Object.entries({ href: texFrita, width: 840, height: 580, preserveAspectRatio: 'none' })) pim.setAttribute(k, v);
  pat.appendChild(pim); svg.querySelector('defs').appendChild(pat);
  const bur = $('#burbujas');
  for (let i = 0; i < 26; i++) {
    const c = document.createElementNS(NS, 'circle'), a = Math.random() * 6.28, r = Math.random();
    c.setAttribute('cx', 500 + Math.cos(a) * r * 330); c.setAttribute('cy', 350 + Math.sin(a) * r * 200); c.setAttribute('r', 4 + Math.random() * 7);
    c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#FFF2D4'); c.setAttribute('stroke-width', '2.5');
    c.style.setProperty('--bd', (Math.random() * .6).toFixed(2) + 's'); c.style.transformBox = 'fill-box'; bur.appendChild(c);
  }
}
const letras = $('#letras'), comanda = $('#comanda'), inp = $('#txt');
function partir(t) {
  t = t.trim().toUpperCase().replace(/\s+/g, ' ');
  if (t.length <= 8) return [t]; const p = t.split(' '); if (p.length === 1) return [t];
  let best = [t], bd = 1e9;
  for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), d = Math.abs(a.length - b.length); if (d < bd) { bd = d; best = [a, b]; } }
  return best;
}
function grabar(t) {
  letras.innerHTML = ''; const ls = partir(t); if (!ls[0]) return;
  const g = document.createElementNS(NS, 'g'), h = ls.length === 1 ? 250 : 190, y0 = ls.length === 1 ? [350] : [262, 452];
  ls.forEach((l, i) => {
    const tx = document.createElementNS(NS, 'text'); tx.textContent = l;
    for (const [k, v] of Object.entries({ x: 500, y: y0[i], 'font-size': h, fill: 'url(#empanado)', stroke: '#7a3d0c', 'stroke-width': 3, 'stroke-opacity': .55, filter: 'url(#relieve)' })) tx.setAttribute(k, v);
    g.appendChild(tx);
  });
  letras.appendChild(g);
  const bb = g.getBBox(), k = Math.min(1, (ls.length === 1 ? 600 : 640) / bb.width, (ls.length === 1 ? 300 : 400) / bb.height);
  g.setAttribute('transform', `translate(500 350) scale(${k}) translate(-500 -350)`);
  letras.classList.remove('estampa'); void letras.getBBox(); letras.classList.add('estampa');
}
let friendo = false, ultimo = '';
function freir(t) {
  t = (t || inp.value || '').trim();
  if (!t) { inp.focus(); inp.placeholder = 'Escribí algo primero'; return; }
  if (friendo) return; friendo = true; ultimo = t.toUpperCase();
  comanda.classList.remove('hecha'); letras.innerHTML = '';
  frita.style.transition = 'none'; frita.style.opacity = 0; svg.classList.add('friendo');
  requestAnimationFrame(() => requestAnimationFrame(() => { frita.style.transition = 'opacity 1.1s ease'; frita.style.opacity = 1; }));
  setTimeout(() => grabar(t), 700);
  setTimeout(() => { svg.classList.remove('friendo'); friendo = false; $('#ficha-t').textContent = `«${ultimo}»`; comanda.classList.add('hecha'); }, 2000);
}
$('#freir').addEventListener('click', () => freir());
inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); freir(); } });
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); inp.value = b.dataset.t; freir(b.dataset.t);
});
$('#wow-otra').addEventListener('click', () => { comanda.classList.remove('hecha'); inp.focus(); });
$('#wow-cumple').addEventListener('click', () => reservarCumple(ultimo));
$('#wow-sumar').addEventListener('click', () => {
  if (!kit?.carrito) return;
  kit.carrito.agregar('mila-personalizada', 1, { nota: `Que diga: ${ultimo}` });
  kit.carrito.abrir();
});
frita.style.opacity = 1;
document.fonts.ready.then(() => grabar('ANTOJO'));

/* ---------- cómo llegar: sedes ---------- */
const DN = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
function pintarSede(id) {
  const s = SEDES[id], e = estadoSede(s), hoy = ahoraBA().getDay();
  $('#sede-dir').textContent = s.dir;
  const est = $('#sede-estado'); est.classList.toggle('abierto', e.abierto); est.querySelector('span').textContent = e.txt;
  const filas = id === 'vdp'
    ? [['Lun a vie', 'Noche 19:30 a 23:30 hs', [1, 2, 3, 4, 5]], ['Sáb y dom', 'Mediodía 12:00 a 15:30 hs · Noche 19:30 a 23:30 hs', [0, 6]]]
    : [['Todos los días', 'Mediodía 12:00 a 15:30 hs · Noche 19:30 a 23:30 hs', [0, 1, 2, 3, 4, 5, 6]]];
  $('#sede-horas').innerHTML = filas.map(([d, h, ds]) => `<dt class="${ds.includes(hoy) ? 'hoy' : ''}">${d}</dt><dd class="${ds.includes(hoy) ? 'hoy' : ''}">${h}</dd>`).join('');
  $('#sede-wa').href = `https://wa.me/${s.wa}`;
  $('#sede-ir').href = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
  $('#sede-tel').textContent = s.tel;
  $$('.sedes button').forEach(b => b.setAttribute('aria-selected', b.dataset.sede === id));
  const m = $('#mapa').__kitMapa;
  if (m) m.irA({ lat: s.lat, lng: s.lng, nombre: `El Antojo · ${s.nombre}`, direccion: s.dir });
}
$$('.sedes button').forEach(b => b.addEventListener('click', () => pintarSede(b.dataset.sede)));
pintarSede('vdp');
