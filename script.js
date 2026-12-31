/* CHILITO BITES: menú, pedido por WhatsApp y movimiento de la página */
(() => {
  'use strict';
  const T0 = performance.now(); // para saber si el equipo es lento (ver intro)

  /* =====================================================================
     CONFIGURACIÓN · Para cambiar precios, productos u horario, edita aquí.
     Precios en pesos colombianos. Un precio en 0 significa "por confirmar".
     ===================================================================== */
  const WHATSAPP = '573216229216';

  // Horario en hora de Colombia. 0 = domingo, 1 = lunes … 6 = sábado. [abre, cierra] en horas (formato 24 h).
  // Domicilios y pagos (también están escritos en index.html: sección "domicilios", preguntas y datos para Google)
  // gratis: el domicilio no se cobra en compras MAYORES a ese valor
  const ENTREGA = { min: 6000, max: 9000, gratis: 100000, dir: 'Calle 18 #43-38, Pandiaco' };
  const PAGOS = 'efectivo, Nequi, Daviplata, Bre-B o transferencia';

  const HORARIO = { 0: [14, 19], 1: [14, 19], 2: [14, 19], 3: [14, 19], 4: [14, 19], 5: [14, 19], 6: [14, 19] };

  // Gomitas de la vitrina. picante y acido van de 1 a 5 (las bolitas de cada sabor).
  const GOMITAS = [
    {
      n: 'Gomitas enchiladas', word: 'ENCHILADAS', key: 'enchiladas',
      tag: 'dulce. ácido.<br>picantico.',
      d: 'Con un toque ligero de chamoy y Tajín: dulce, ácido y picantico en equilibrio.',
      picante: 2, acido: 2,
      o: [['Pequeñas', '100 g', 8000], ['Medianas', '200 g', 16000], ['Grandes', '400 g', 32000]],
      t: { bg: '#b5221b', ink: '#fff1d6', p1: '#a01d17', p2: '#c42f1e', p3: '#cf3a24', rib: '#fff1d6', ribO: '#4a0f09' }
    },
    {
      n: 'Gomitas ahogadas', word: 'AHOGADAS', key: 'ahogadas',
      tag: 'jugosas. bañadas.<br>intensas.',
      d: 'Con abundante chamoy y un toque de Tajín. Textura jugosa y sabor más concentrado.',
      picante: 3, acido: 3,
      o: [['Pequeñas', '100 g', 8500], ['Medianas', '200 g', 16500], ['Grandes', '400 g', 32500]],
      t: { bg: '#6e1420', ink: '#fff1d6', p1: '#5e0f1b', p2: '#82192a', p3: '#8f2130', rib: '#f2d29b', ribO: '#2b0408' }
    },
    {
      n: 'Gomitas empanizadas', word: 'EMPANIZADAS', key: 'empanizadas',
      tag: 'más polvito.<br>más picante.',
      d: 'Con un toque de chamoy, cubiertas de polvos picantes, tamarindo y Tajín. El sabor más picante.',
      picante: 5, acido: 3,
      o: [['Pequeñas', '100 g', 9500], ['Medianas', '200 g', 18500], ['Grandes', '400 g', 36500]],
      t: { bg: '#5a2412', ink: '#fff1d6', p1: '#4c1d0e', p2: '#682c17', p3: '#76361f', rib: '#f2d29b', ribO: '#2b0d09' }
    },
    {
      n: 'Gomitas ácidas', word: 'ÁCIDAS', key: 'acidas',
      tag: 'ácidas. cítricas.<br>eléctricas.',
      d: 'Con abundante superhiperácido, limón, sal y pimienta. Jugosas, intensamente ácidas y cítricas.',
      picante: 1, acido: 5,
      o: [['Pequeñas', '100 g', 8500], ['Medianas', '200 g', 16500], ['Grandes', '400 g', 32500]],
      t: { bg: '#3a5a2c', ink: '#fff1d6', p1: '#314d25', p2: '#436636', p3: '#4d7140', rib: '#fff1d6', ribO: '#1c2c14' }
    }
  ];

  // Fotos de los tazones: tamaño y contorno real [alto, borde izquierdo, borde derecho], de 0 a 1
  const TAZON = {
    enchiladas: { w: 1100, h: 774, out: [[0,0.5,0.5],[0.01,0.469,0.516],[0.02,0.458,0.526],[0.035,0.322,0.629],[0.05,0.302,0.639],[0.075,0.225,0.638],[0.1,0.195,0.764],[0.15,0.161,0.836],[0.2,0.137,0.861],[0.25,0.079,0.919],[0.3,0.04,0.957],[0.35,0.016,0.982],[0.4,0.006,0.993],[0.45,0.007,0.993],[0.5,0.015,0.985],[0.55,0.028,0.973],[0.6,0.044,0.956],[0.65,0.066,0.934],[0.7,0.092,0.908],[0.75,0.122,0.879],[0.8,0.156,0.845],[0.85,0.199,0.802],[0.88,0.23,0.772],[0.91,0.269,0.736],[0.94,0.32,0.691],[0.96,0.362,0.654],[0.98,0.415,0.601],[0.99,0.452,0.565],[1,0.5,0.5]] },
    ahogadas: { w: 1100, h: 872, out: [[0,0.5,0.5],[0.01,0.399,0.43],[0.02,0.377,0.507],[0.035,0.356,0.54],[0.05,0.329,0.669],[0.075,0.297,0.689],[0.1,0.289,0.777],[0.15,0.175,0.835],[0.2,0.144,0.875],[0.25,0.079,0.92],[0.3,0.042,0.96],[0.35,0.016,0.986],[0.4,0.004,0.997],[0.45,0.005,0.997],[0.5,0.013,0.988],[0.55,0.023,0.98],[0.6,0.043,0.961],[0.65,0.065,0.938],[0.7,0.087,0.915],[0.75,0.115,0.888],[0.8,0.148,0.854],[0.85,0.189,0.813],[0.88,0.219,0.782],[0.91,0.256,0.746],[0.94,0.301,0.7],[0.96,0.338,0.662],[0.98,0.393,0.608],[0.99,0.429,0.573],[1,0.5,0.5]] },
    empanizadas: { w: 1100, h: 789, out: [[0,0.477,0.507],[0.01,0.454,0.546],[0.02,0.445,0.679],[0.035,0.342,0.694],[0.05,0.262,0.702],[0.075,0.234,0.772],[0.1,0.231,0.794],[0.15,0.153,0.809],[0.2,0.092,0.881],[0.25,0.068,0.931],[0.3,0.042,0.964],[0.35,0.018,0.985],[0.4,0.006,0.994],[0.45,0.006,0.992],[0.5,0.013,0.984],[0.55,0.023,0.974],[0.6,0.037,0.959],[0.65,0.057,0.939],[0.7,0.083,0.914],[0.75,0.112,0.884],[0.8,0.147,0.848],[0.85,0.194,0.803],[0.88,0.227,0.77],[0.91,0.266,0.73],[0.94,0.314,0.684],[0.96,0.351,0.646],[0.98,0.402,0.596],[0.99,0.442,0.555],[1,0.5,0.5]] },
    acidas: { w: 1100, h: 764, out: [[0,0.5,0.5],[0.01,0.422,0.465],[0.02,0.414,0.559],[0.035,0.308,0.678],[0.05,0.295,0.691],[0.075,0.265,0.789],[0.1,0.211,0.807],[0.15,0.135,0.853],[0.2,0.079,0.911],[0.25,0.041,0.951],[0.3,0.016,0.977],[0.35,0.003,0.994],[0.4,0.001,0.999],[0.45,0.008,0.995],[0.5,0.015,0.986],[0.55,0.027,0.975],[0.6,0.048,0.957],[0.65,0.073,0.931],[0.7,0.097,0.906],[0.75,0.126,0.878],[0.8,0.159,0.846],[0.85,0.202,0.804],[0.88,0.231,0.775],[0.91,0.269,0.739],[0.94,0.317,0.692],[0.96,0.359,0.652],[0.98,0.412,0.599],[0.99,0.448,0.563],[1,0.5,0.5]] }
  };

  // Dulces mexicanos. img: foto del producto. c: color de fondo de la tarjeta. k: color del círculo de atrás.
  const DULCES = [
    { n: 'Pulparindo', p: 3000, img: 'pulparindo', c: '#f2d29b', k: '#3a5a2c', wide: true },
    { n: 'Lucas panzón', p: 6000, img: 'lucas', c: '#f6e0b6', k: '#6b3420' },
    { n: 'Takis', p: 4500, img: 'takis', c: '#ecd3a5', k: '#b5221b' },
    { n: 'Paleta mango', p: 1500, img: 'paleta-mango', c: '#f2d29b', k: '#3a5a2c' },
    { n: 'Paleta sandía', p: 1500, img: 'paleta-sandia', c: '#f6e0b6', k: '#6b3420' },
    { n: 'Lucas muecas', p: 6000, img: 'lucas-muecas', c: '#ecd3a5', k: '#b5221b' },
    { n: 'Paleta Miguelito', p: 2500, img: 'paleta-miguelito', c: '#f2d29b', k: '#3a5a2c' },
    { n: 'Bombónbum Tajín', p: 2000, img: 'bombonbum-tajin', c: '#f6e0b6', k: '#6b3420' },
    { n: 'Flechazo', p: 2500, img: 'flechazo', c: '#ecd3a5', k: '#3a5a2c' },
    { n: 'Gomas mango', p: 4500, img: 'gomas-mango', c: '#f2d29b', k: '#b5221b' }
  ];

  // sep: qué trae cada combo (producto y tamaño: 0 = 100 g, 1 = 200 g), para calcular el ahorro
  const COMBOS = [
    { n: 'Triple antojo', p: 23000, it: ['100 g de gomitas enchiladas', '100 g de gomitas ahogadas', '100 g de gomitas empanizadas'], cc: '#b5221b', ct: '#fff1d6', vis: 'triple', sep: [['Gomitas enchiladas', 0], ['Gomitas ahogadas', 0], ['Gomitas empanizadas', 0]] },
    { n: 'Doble antojo', p: 31000, it: ['200 g de gomitas ahogadas', '200 g de gomitas empanizadas'], cc: '#f2d29b', ct: '#2b0d09', vis: 'doble', sep: [['Gomitas ahogadas', 1], ['Gomitas empanizadas', 1]] },
    { n: 'Antojito mexicano', p: 11000, it: ['100 g de gomitas enchiladas', '1 Pulparindo', '1 paleta de sandía'], cc: '#3a5a2c', ct: '#fff1d6', vis: 'mexicano', sep: [['Gomitas enchiladas', 0], ['Pulparindo'], ['Paleta sandía']] },
    { n: 'Antojito explosión', p: 14000, it: ['100 g de gomitas enchiladas', '1 Bombónbum Tajín', '1 paquete de Takis', '1 paleta Miguelito'], cc: '#6b3420', ct: '#fff1d6', vis: 'explosion', sep: [['Gomitas enchiladas', 0], ['Bombónbum Tajín'], ['Takis'], ['Paleta Miguelito']] }
  ];

  const FRUTA = {
    enchilada: {
      n: 'Fruta enchilada', img: 'img/fruta-enchilada.webp',
      d: 'Trocitos de fruta cubiertos con chamoy artesanal, Tajín, limón y polvos picantes.',
      o: [['Pequeño', '100 g', 7000], ['Mediano', '200 g', 12000]]
    },
    personalizable: {
      n: 'Fruta personalizable', img: 'img/fruta-personalizable.webp',
      d: 'Arma tu combinación: escoge la fruta y los acompañamientos que más te gusten.',
      o: [['Pequeño', '100 g', 6000], ['Mediano', '200 g', 10000]],
      tops: ['Lechera', 'Limón', 'Pimienta', 'Azúcar', 'Tajín', 'Sal']
    }
  };
  // Frutas y lo que suman al precio
  const FRUTAS = [['Mango', 0], ['Piña', 0], ['Fresa', 0], ['Uva', 2000]];

  // Gomitas para armar tu paquete. Todas valen lo mismo, como se arme: el precio es el del sabor y tamaño en GOMITAS.
  const PAQUETE = [
    { n: 'Nanos', s: 'Trululu con Nanos', img: 'nanos', w: 274 },
    { n: 'Tortugas', s: 'Trolli Ninja', img: 'tortugas', w: 277 },
    { n: 'Aros', s: 'Trululu aros', img: 'aros', w: 275 },
    { n: 'Tiburones', s: 'Trolli tiburones', img: 'tiburones', w: 267 },
    { n: 'Gusanos Grissly', s: 'Gusanos ácidos', img: 'grissly', w: 249 },
    { n: 'Gusanos Trululu', s: 'Gusanos ácidos', img: 'gusanos-trululu', w: 273 },
    { n: 'Banderas', s: 'Fini cintas', img: 'banderas', w: 166 }
  ];

  const ADICIONES = [
    { n: 'Chamoy', o: [['40 g', 6000], ['80 g', 12000], ['160 g', 24000]], c: '#7a1420', ico: 'botella', a: '#7a1420' },
    { n: 'Tajín', o: [['40 g', 5000], ['80 g', 10000], ['160 g', 20000]], c: '#f6e0b6', img: 'tajin-ico', iw: 66, ih: 180 },
    { n: 'Tamarindo en polvo', o: [['40 g', 4000], ['80 g', 8000], ['120 g', 12000]], c: '#8a4a1c', ico: 'tamarindo' },
    { n: 'Salsa ácida', o: [['40 g', 6000], ['80 g', 12000], ['160 g', 24000]], c: '#f2d29b', ico: 'botella', a: '#3a5a2c' }
  ];
  /* ===================================================================== */

  const doc = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const fmt = p => money.format(p).replace(/\s/g, '');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waLink = txt => `https://api.whatsapp.com/send?phone=${WHATSAPP}${txt ? '&text=' + encodeURIComponent(txt) : ''}`;
  const mqMobile = window.matchMedia('(max-width: 900px)');
  const isMobile = () => mqMobile.matches;

  // Al volver a dibujar una lista, el teclado se queda en el mismo botón
  function conFoco(box, draw) {
    const a = document.activeElement, sel = a && a !== box && box.contains(a)
      ? Object.entries(a.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}=${JSON.stringify(v)}]`).join('') : '';
    draw();
    if (sel && !document.contains(a)) { const b = $(sel, box); if (b) b.focus({ preventScroll: true }); }
  }

  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hasGsap) doc.classList.remove('motion');
  const motion = doc.classList.contains('motion');
  // Modo navideño: lo prende el <head> del 1 de diciembre al 3 de enero (?navidad=1 o 0 para probar)
  const XMAS = doc.classList.contains('xmas');
  const XT = (location.search.match(/[?&]xt=([a-z,]+)/) || [])[1] || ''; // solo para pruebas de fluidez
  const debounce = (fn, ms = 180) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    // Sin recálculo extra al terminar de leer la página: las secciones fijas ya piden uno al crearse,
    // y vuelve a hacerlo al cargar las fotos (cada recálculo cuesta en celulares lentos)
    ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,resize' });
  }

  // Números al azar pero siempre iguales (para que los dibujos no cambien en cada visita)
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------------------------------------------------------------
     DIBUJOS (gomitas, chiles, limones, hojas, paletas)
     --------------------------------------------------------------------- */
  function specks(pts, r, color, n, rand, jitter) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = pts(rand);
      const rr = r[0] + rand() * (r[1] - r[0]);
      s += `<circle cx="${(x + (rand() - .5) * jitter).toFixed(1)}" cy="${(y + (rand() - .5) * jitter).toFixed(1)}" r="${rr.toFixed(1)}" fill="${color}"/>`;
    }
    return s;
  }
  function sugar(pts, n, rand, jitter) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const [x, y] = pts(rand);
      const w = 2 + rand() * 2.4;
      s += `<rect x="${(x + (rand() - .5) * jitter).toFixed(1)}" y="${(y + (rand() - .5) * jitter).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" rx=".6" transform="rotate(${(rand() * 90).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="#fff" fill-opacity=".9"/>`;
    }
    return s;
  }
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
    ];
  };
  const wormPt = r => {
    const t = r();
    return t < .5 ? bez([18, 58], [45, 18], [78, 18], [102, 46], t * 2) : bez([102, 46], [126, 74], [158, 78], [182, 34], (t - .5) * 2);
  };
  const ringPt = r => { const a = r() * Math.PI * 2, d = 22 + r() * 18; return [50 + Math.cos(a) * d, 50 + Math.sin(a) * d]; };
  const bearPt = r => {
    const pick = r();
    if (pick < .3) { const a = r() * 6.28, d = r() * 19; return [50 + Math.cos(a) * d, 34 + Math.sin(a) * d]; }
    const a = r() * 6.28, d = Math.sqrt(r()); return [50 + Math.cos(a) * 24 * d, 78 + Math.sin(a) * 28 * d];
  };

  function buildDefs() {
    const r = rng(7);
    const SP = '#a3170c';
    const coat = (pts, jitter, nSp) => `
      <g style="opacity:var(--chamoy,0)">${''}</g>
      <g style="opacity:var(--speck,0)">${specks(pts, [1.2, 2.6], SP, nSp, r, jitter)}${specks(pts, [.8, 1.8], '#d9481f', Math.round(nSp * .6), r, jitter)}</g>
      <g style="opacity:var(--sugar,0)">${sugar(pts, Math.round(nSp * .7), r, jitter)}</g>`;

    const worm = 'M18 58 C45 18 78 18 102 46 S158 78 182 34';
    const wormHi = 'M18 51 C45 11 78 11 102 39 S158 71 182 27';
    const defs = `
    <symbol id="chili" viewBox="0 0 120 220">
      <path d="M62 40C86 42 96 66 92 100C88 140 70 182 40 212C34 218 26 213 30 205C46 170 44 130 40 100C36 66 40 40 62 40Z" fill="#d3261b"/>
      <path d="M62 40C86 42 96 66 92 100C88 140 70 182 40 212C60 176 72 140 74 100C76 70 72 50 62 40Z" fill="#9e150e" opacity=".55"/>
      <path d="M52 64C46 82 46 106 50 132" stroke="#ff9a7a" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>
      <path d="M38 46C46 30 78 30 88 46C80 42 72 49 64 42C56 49 47 42 38 46Z" fill="#3f8a2e"/>
      <path d="M63 38C62 24 66 13 79 7" stroke="#3f8a2e" stroke-width="7" stroke-linecap="round" fill="none"/>
    </symbol>

    <symbol id="g-worm" viewBox="0 0 200 90" overflow="visible">
      <path d="${worm}" transform="translate(0 3)" fill="none" stroke="#3c000a" stroke-opacity=".22" stroke-width="27" stroke-linecap="round"/>
      <path d="${worm}" fill="none" style="stroke:var(--a,#ff3d5a)" stroke-width="27" stroke-linecap="round"/>
      <path d="${wormHi}" fill="none" style="stroke:var(--b,#ffd23f)" stroke-width="12" stroke-linecap="round"/>
      <path d="M30 42C48 22 70 21 88 34" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
      <path d="M118 60C134 69 150 70 164 62" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
      <g style="opacity:var(--chamoy,0)">
        <path d="${worm}" fill="none" stroke="#6a0d14" stroke-opacity=".52" stroke-width="28" stroke-linecap="round"/>
        <path d="M34 40C50 24 68 23 84 33" fill="none" stroke="#ffd3c8" stroke-opacity=".9" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M122 62C136 69 150 70 160 64" fill="none" stroke="#ffd3c8" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
        <path d="M98 56q3 9 0 15" fill="none" stroke="#5e0a12" stroke-width="7" stroke-linecap="round"/><circle cx="98" cy="74" r="4" fill="#5e0a12"/>
      </g>
      ${coat(wormPt, 16, 46)}
    </symbol>

    <g id="ring-shape"><circle cx="50" cy="50" r="31" fill="none" stroke-width="25"/></g>
    <symbol id="g-ring" viewBox="0 0 100 100" overflow="visible">
      <circle cx="50" cy="53" r="31" fill="none" stroke="#3c000a" stroke-opacity=".2" stroke-width="25"/>
      <circle cx="50" cy="50" r="31" fill="none" style="stroke:var(--a,#ff7a2e)" stroke-width="25"/>
      <circle cx="50" cy="50" r="23" fill="none" style="stroke:var(--b,#ffe066)" stroke-width="10"/>
      <path d="M26 36A28 28 0 0 1 48 21" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
      <path d="M72 70A28 28 0 0 1 58 78" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
      <g style="opacity:var(--chamoy,0)">
        <circle cx="50" cy="50" r="31" fill="none" stroke="#6a0d14" stroke-opacity=".5" stroke-width="26"/>
        <path d="M27 35A28 28 0 0 1 47 22" fill="none" stroke="#ffd3c8" stroke-opacity=".9" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M44 80q2 8 0 13" fill="none" stroke="#5e0a12" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="95" r="3.6" fill="#5e0a12"/>
      </g>
      ${coat(ringPt, 4, 34)}
    </symbol>

    <g id="bear-shape">
      <circle cx="31" cy="16" r="9"/><circle cx="69" cy="16" r="9"/><circle cx="50" cy="33" r="22"/>
      <ellipse cx="50" cy="78" rx="26" ry="30"/><ellipse cx="25" cy="66" rx="9" ry="13" transform="rotate(25 25 66)"/>
      <ellipse cx="75" cy="66" rx="9" ry="13" transform="rotate(-25 75 66)"/><ellipse cx="33" cy="106" rx="12" ry="11"/><ellipse cx="67" cy="106" rx="12" ry="11"/>
    </g>
    <symbol id="g-bear" viewBox="0 0 100 120" overflow="visible">
      <use href="#bear-shape" transform="translate(0 3)" fill="#3c000a" fill-opacity=".2"/>
      <use href="#bear-shape" style="fill:var(--a,#3fbf5a)"/>
      <ellipse cx="50" cy="80" rx="15" ry="18" style="fill:var(--b,#bff06a)" opacity=".55"/>
      <ellipse cx="40" cy="25" rx="7" ry="4" fill="#fff" opacity=".55" transform="rotate(-25 40 25)"/>
      <ellipse cx="38" cy="66" rx="5" ry="9" fill="#fff" opacity=".35"/>
      <g style="opacity:var(--chamoy,0)">
        <use href="#bear-shape" fill="#6a0d14" fill-opacity=".48"/>
        <ellipse cx="41" cy="25" rx="7" ry="3.5" fill="#ffd3c8" opacity=".9" transform="rotate(-25 41 25)"/>
        <ellipse cx="39" cy="68" rx="4" ry="9" fill="#ffd3c8" opacity=".6"/>
        <path d="M62 104q2 7 0 11" fill="none" stroke="#5e0a12" stroke-width="6" stroke-linecap="round"/><circle cx="62" cy="117" r="3.5" fill="#5e0a12"/>
      </g>
      ${coat(bearPt, 3, 36)}
    </symbol>

    <symbol id="lime" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="48" fill="#3d8a26"/><circle cx="50" cy="50" r="43" fill="#eaf7b8"/><circle cx="50" cy="50" r="39" fill="#a6d43f"/>
      <g stroke="#eaf7b8" stroke-width="3.2" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="50" y1="50" x2="${(50 + Math.cos(a * Math.PI / 180) * 38).toFixed(1)}" y2="${(50 + Math.sin(a * Math.PI / 180) * 38).toFixed(1)}"/>`).join('')}</g>
      <circle cx="50" cy="50" r="5" fill="#eaf7b8"/>
      <path d="M22 34A33 33 0 0 1 40 18" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/>
    </symbol>

    <symbol id="mango" viewBox="0 0 60 60">
      <rect x="6" y="6" width="48" height="48" rx="12" fill="#ffb020"/>
      <rect x="6" y="6" width="48" height="48" rx="12" fill="#e8332a" opacity=".25"/>
      <path d="M16 16h18" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
      ${specks(() => [12 + r() * 36, 12 + r() * 36], [1, 2.2], '#a3160f', 18, r, 0)}
    </symbol>

    <symbol id="drop" viewBox="0 0 60 80">
      <path d="M30 2C30 2 6 36 6 52a24 24 0 0 0 48 0C54 36 30 2 30 2Z" fill="#7a1420"/>
      <path d="M30 2C30 2 46 30 52 44C50 66 34 76 22 74C40 64 44 44 30 2Z" fill="#4f0a12" opacity=".5"/>
      <ellipse cx="20" cy="50" rx="5" ry="10" fill="#ffb0a0" opacity=".55"/>
    </symbol>

    <symbol id="m-chili" viewBox="3 0 36 50" overflow="visible">
      <path d="M26 15C35 16 38 25 35 34C32 43 22 48 9 47C5 47 4 44 7 42C16 38 19 31 18 24C17 17 20 14 26 15Z"/>
      <path d="M16 18C18 11 32 10 36 18C32 15 29 19 26 16C23 19 20 15 16 18Z"/>
      <path d="M27 14C27 8 29 4 34 2" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
    </symbol>
    <symbol id="m-drop" viewBox="4 0 52 78" overflow="visible">
      <path d="M30 2C30 2 6 36 6 52a24 24 0 0 0 48 0C54 36 30 2 30 2Z"/>
    </symbol>

    <symbol id="spark" viewBox="0 0 40 40"><path d="M20 0C22 13 27 18 40 20C27 22 22 27 20 40C18 27 13 22 0 20C13 18 18 13 20 0Z" fill="currentColor"/></symbol>
    <symbol id="bolt" viewBox="0 0 40 70"><path d="M24 0L4 40h14l-6 30L36 26H21L28 0Z" fill="#fff1d6" stroke="#1c2c14" stroke-width="3" stroke-linejoin="round"/></symbol>

    <!-- Navidad -->
    <symbol id="x-hat" viewBox="0 0 100 84" overflow="visible">
      <path d="M10 62C12 36 30 12 58 8C74 6 86 13 92 27C84 23 75 24 71 30C79 40 85 51 88 62Z" fill="#c42a1f"/>
      <path d="M58 26C68 36 76 49 80 62H88C85 50 79 39 71 30C67 28 62 27 58 26Z" fill="#8f1812" opacity=".5"/>
      <path d="M22 52C26 36 36 22 52 14" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="90" cy="30" r="10.5" fill="#fff7ea"/><circle cx="87" cy="27" r="4" fill="#fff" opacity=".8"/>
      <rect x="3" y="56" width="94" height="22" rx="11" fill="#fff7ea"/>
      <path d="M9 72C36 76 64 76 91 72" stroke="#e6cfa6" stroke-width="4" fill="none" stroke-linecap="round"/>
    </symbol>
    <symbol id="x-orn" viewBox="0 0 60 78" overflow="visible">
      <circle cx="30" cy="6" r="4.5" fill="none" stroke="#d8b46a" stroke-width="2.5"/>
      <rect x="22" y="9" width="16" height="10" rx="2.5" fill="#d8b46a"/><rect x="22" y="15" width="16" height="2.5" fill="#a9823f"/>
      <circle cx="30" cy="48" r="28" style="fill:var(--a,#c42a1f)"/>
      <path d="M3 42C20 50 40 50 57 42L58 52C40 60 20 60 2 52Z" style="fill:var(--b,#f2d29b)" opacity=".95"/>
      <circle cx="16" cy="47" r="2.6" style="fill:var(--a,#c42a1f)"/><circle cx="30" cy="49" r="2.6" style="fill:var(--a,#c42a1f)"/><circle cx="44" cy="47" r="2.6" style="fill:var(--a,#c42a1f)"/>
      <circle cx="30" cy="48" r="28" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="3"/>
      <path d="M30 76A28 28 0 0 0 58 48" stroke="rgba(0,0,0,.14)" stroke-width="9" fill="none"/>
      <ellipse cx="19" cy="33" rx="5.5" ry="9" fill="#fff" opacity=".5" transform="rotate(35 19 33)"/>
    </symbol>
    <symbol id="x-cane" viewBox="0 0 54 116" overflow="visible">
      <path d="M15 108V36a16 16 0 0 1 32 0v8" stroke="#8f1812" stroke-opacity=".55" stroke-width="16" stroke-linecap="round" fill="none"/>
      <path d="M15 108V36a16 16 0 0 1 32 0v8" stroke="#fff7ea" stroke-width="12" stroke-linecap="round" fill="none"/>
      <path d="M15 108V36a16 16 0 0 1 32 0v8" stroke="#c42a1f" stroke-width="12" stroke-dasharray="7 8" fill="none"/>
      <path d="M11 100V38" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round" fill="none"/>
    </symbol>
    <symbol id="x-star" viewBox="0 0 60 58" overflow="visible">
      <path d="M30 2l8 17 18.6 2.4-13.6 12.9 3.4 18.4L30 43.8 13.6 52.7 17 34.3 3.4 21.4 22 19Z" fill="#f2d29b" stroke="#b8904f" stroke-width="3" stroke-linejoin="round"/>
      <path d="M30 12l4.6 10" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    </symbol>
    <symbol id="x-flake" viewBox="0 0 60 60" overflow="visible">
      <g stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none">
        <path id="x-arm" d="M30 30V4M30 12l-6-6M30 12l6-6M30 21l-7-5M30 21l7-5"/>
        <use href="#x-arm" transform="rotate(60 30 30)"/><use href="#x-arm" transform="rotate(120 30 30)"/>
        <use href="#x-arm" transform="rotate(180 30 30)"/><use href="#x-arm" transform="rotate(240 30 30)"/><use href="#x-arm" transform="rotate(300 30 30)"/>
      </g>
    </symbol>
    <symbol id="x-holly" viewBox="0 0 92 62" overflow="visible">
      <path d="M44 34C36 22 22 14 6 16C10 20 8 25 4 27C9 29 11 33 9 38C14 37 18 40 19 45C23 41 28 41 32 44C33 39 38 36 44 34Z" fill="#3a5a2c"/>
      <path d="M44 34C27 30 15 25 7 18" stroke="#2c4722" stroke-width="2" fill="none"/>
      <path d="M48 34C56 22 70 14 86 16C82 20 84 25 88 27C83 29 81 33 83 38C78 37 74 40 73 45C69 41 64 41 60 44C59 39 54 36 48 34Z" fill="#4b6e3b"/>
      <path d="M48 34C65 30 77 25 85 18" stroke="#2c4722" stroke-width="2" fill="none"/>
      <circle cx="40" cy="40" r="8" fill="#c42a1f"/><circle cx="53" cy="41" r="8" fill="#b5221b"/><circle cx="46" cy="51" r="8" fill="#d8402a"/>
      <circle cx="37.5" cy="37.5" r="2.4" fill="#fff" opacity=".6"/><circle cx="50.5" cy="38.5" r="2.4" fill="#fff" opacity=".6"/><circle cx="43.5" cy="48.5" r="2.4" fill="#fff" opacity=".6"/>
    </symbol>

    <symbol id="botella" viewBox="0 0 60 100">
      <path d="M24 2h12l2 14H22z" style="fill:var(--a,#7a1420)" opacity=".85"/>
      <rect x="18" y="14" width="24" height="12" rx="3" fill="#fff1d6"/>
      <rect x="10" y="24" width="40" height="72" rx="12" style="fill:var(--a,#7a1420)"/>
      <rect x="14" y="44" width="32" height="30" rx="6" fill="#fff1d6"/>
      <path d="M18 34v50" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>
    </symbol>
<symbol id="tamarindo" viewBox="0 0 100 60">
      <path d="M4 56C16 50 26 34 38 26C46 20 56 20 64 26C76 35 84 50 96 56Z" fill="#e0a05a"/>
      <path d="M52 21C60 21 66 27 72 33C80 42 88 52 96 56H58C66 46 62 32 52 21Z" fill="#b9732f" opacity=".6"/>
      <g fill="#7a3d14"><circle cx="34" cy="40" r="1.8"/><circle cx="46" cy="32" r="1.6"/><circle cx="50" cy="46" r="2"/><circle cx="62" cy="38" r="1.7"/><circle cx="26" cy="50" r="1.7"/><circle cx="40" cy="52" r="1.6"/><circle cx="72" cy="50" r="1.9"/></g>
      <path d="M14 14C16 5 28 4 33 10C39 3 50 4 53 11C59 5 70 8 71 17C71 24 62 26 54 24C44 27 32 27 24 24C17 24 13 20 14 14Z" fill="#8a4a1c" stroke="#5a2c0e" stroke-width="2"/>
      <path d="M71 13c5-3 8-6 9-11" stroke="#5a2c0e" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M22 13c3-3 7-3 9-1" stroke="#e0a05a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </symbol>

    <symbol id="p-leaf" viewBox="0 0 100 240">
      <path d="M50 0C94 62 98 162 50 240C2 162 6 62 50 0Z" fill="currentColor"/>
      <path d="M50 22V226" stroke="rgba(0,0,0,.16)" stroke-width="3"/>
      <path d="M50 70L28 52M50 70l22-18M50 110L24 90M50 110l26-20M50 150L26 132M50 150l24-18M50 188l-18-14M50 188l18-14" stroke="rgba(0,0,0,.12)" stroke-width="2.4" stroke-linecap="round"/>
    </symbol>
    <symbol id="p-chili" viewBox="0 0 120 220">
      <path d="M62 40C86 42 96 66 92 100C88 140 70 182 40 212C34 218 26 213 30 205C46 170 44 130 40 100C36 66 40 40 62 40Z" fill="currentColor"/>
      <path d="M38 46C46 30 78 30 88 46C80 42 72 49 64 42C56 49 47 42 38 46ZM63 38C62 24 66 13 79 7" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
      <path d="M52 64C46 82 46 106 50 132" stroke="rgba(255,255,255,.14)" stroke-width="6" stroke-linecap="round" fill="none"/>
    </symbol>
    <symbol id="p-lime" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="48" fill="currentColor"/><circle cx="50" cy="50" r="40" fill="rgba(255,255,255,.1)"/>
      <g stroke="rgba(0,0,0,.14)" stroke-width="3">${[0, 45, 90, 135].map(a => `<line x1="${(50 + Math.cos(a * Math.PI / 180) * 40).toFixed(1)}" y1="${(50 + Math.sin(a * Math.PI / 180) * 40).toFixed(1)}" x2="${(50 - Math.cos(a * Math.PI / 180) * 40).toFixed(1)}" y2="${(50 - Math.sin(a * Math.PI / 180) * 40).toFixed(1)}"/>`).join('')}</g>
    </symbol>
    <symbol id="p-burst" viewBox="0 0 100 100"><path d="M50 0l9 30 31-12-19 27 29 13-32 6 8 32-26-20-26 20 8-32-32-6 29-13L9 18l31 12Z" fill="currentColor"/></symbol>
    `;
    $('#defs').innerHTML = defs;
  }

  /* Fondos ilustrados (hojas, chiles, limones) */
  function makePattern(el, seed) {
    const r = rng(seed);
    const W = 1600, H = 1000;
    const shapes = [['p-leaf', 100, 240, 5], ['p-chili', 120, 220, 3], ['p-lime', 100, 100, 2], ['p-burst', 100, 100, 1]];
    const bag = [];
    shapes.forEach(s => { for (let i = 0; i < s[3]; i++) bag.push(s); });
    const layer = (cols, rows, scaleMin, scaleMax, colors) => {
      let g = '';
      const cw = W / cols, ch = H / rows;
      for (let y = -1; y <= rows; y++) {
        for (let x = -1; x <= cols; x++) {
          const s = bag[Math.floor(r() * bag.length)];
          const sc = scaleMin + r() * (scaleMax - scaleMin);
          const w = s[1] * sc, h = s[2] * sc;
          const cx = (x + .5 + (r() - .5) * .9) * cw, cy = (y + .5 + (r() - .5) * .9) * ch;
          const rot = Math.round(r() * 360);
          const col = colors[Math.floor(r() * colors.length)];
          g += `<use href="#${s[0]}" x="${(-w / 2).toFixed(0)}" y="${(-h / 2).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" transform="translate(${cx.toFixed(0)} ${cy.toFixed(0)}) rotate(${rot})" style="color:${col}"/>`;
        }
      }
      return g;
    };
    // El fondo se arma como una sola imagen (no cientos de piezas sueltas): la página carga y se mueve más liviana
    const cs = getComputedStyle(el), v = n => cs.getPropertyValue(n).trim() || '#000';
    const defs = ['p-leaf', 'p-chili', 'p-lime', 'p-burst'].map(id => { const sy = document.getElementById(id); return sy ? sy.outerHTML : ''; }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>`
      + `<g>${layer(7, 4, 1.1, 1.9, [v('--p1'), v('--p2')])}</g><g>${layer(6, 3, .7, 1.2, [v('--p2'), v('--p3')])}</g></svg>`;
    el.innerHTML = `<img alt="" decoding="async" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}">`;
  }

  /* Gomitas flotantes */
  const SYM = { worm: ['g-worm', 200, 90], ring: ['g-ring', 100, 100], bear: ['g-bear', 100, 120], lime: ['lime', 100, 100], chili: ['chili', 120, 220], drop: ['drop', 60, 80], spark: ['spark', 40, 40], bolt: ['bolt', 40, 70], mango: ['mango', 60, 60],
    orn: ['x-orn', 60, 78], cane: ['x-cane', 54, 116], star: ['x-star', 60, 58], flake: ['x-flake', 60, 60], holly: ['x-holly', 92, 62] };
  const GUM = [['#ff3d5a', '#ffd23f'], ['#ff7a2e', '#ffe066'], ['#3fbf5a', '#c6f36b'], ['#ffb020', '#ff3d5a'], ['#e8332a', '#3fbf5a'], ['#9b5de5', '#ffd23f'], ['#00b4d8', '#ff4f9a']];
  const PRESETS = {
    hero: { coat: { '--speck': .55 }, items: [['worm', 12, 30, 15, -20, 1.2], ['ring', 22, 62, 8, 10, .8], ['bear', 76, 58, 7, 18, 1.1], ['worm', 70, 24, 13, 30, .7], ['chili', 87, 34, 5, 35, .9], ['lime', 8, 50, 8, 0, .6], ['ring', 84, 78, 9, -10, 1.3], ['bear', 30, 82, 6, -25, 1], ['worm', 56, 86, 12, 8, 1.4], ['chili', 36, 22, 4, -30, .5]] },
    enchiladas: { coat: { '--speck': 1 }, items: [['worm', 26, 58, 13, -25, 1.2], ['ring', 72, 72, 9, 0, 1], ['bear', 66, 40, 7, 20, .8], ['chili', 33, 78, 5, -20, 1.1], ['worm', 70, 88, 11, 14, 1.4], ['ring', 30, 36, 6, 0, .6], ['chili', 76, 54, 4, 40, .7]] },
    ahogadas: { coat: { '--chamoy': 1 }, items: [['worm', 28, 62, 13, 20, 1.2], ['bear', 70, 64, 8, -15, 1], ['ring', 66, 36, 7, 0, .7], ['drop', 33, 40, 4, 0, .6], ['drop', 74, 84, 5, 0, 1.3], ['worm', 30, 86, 11, -10, 1.4], ['drop', 62, 22, 3, 0, .5]] },
    empanizadas: { coat: { '--speck': 1, '--sugar': .0 }, items: [['ring', 28, 60, 9, 0, 1.2], ['worm', 70, 68, 13, -20, 1], ['bear', 32, 34, 6, 12, .7], ['bear', 74, 40, 7, -14, .8], ['spark', 9, 47, 3, 0, 1.3], ['worm', 64, 88, 10, 16, 1.4], ['spark', 76, 26, 2.4, 0, .5]] },
    acidas: { coat: { '--sugar': 1 }, palette: [['#3fbf5a', '#fff36b'], ['#c6f36b', '#3fbf5a'], ['#ffe066', '#3fbf5a'], ['#00b4d8', '#c6f36b']], items: [['worm', 28, 60, 13, -18, 1.2], ['lime', 72, 70, 8, 0, 1], ['bolt', 32, 34, 3.4, -12, .7], ['ring', 70, 38, 7, 0, .8], ['bolt', 76, 86, 3, 14, 1.3], ['lime', 8, 50, 6, 0, 1.4], ['bear', 64, 22, 5, 10, .5]] },
    fruta: { coat: {}, items: [['lime', 8, 18, 12, 0, 1.2], ['chili', 84, 12, 6, 30, .9], ['mango', 86, 74, 9, 18, 1.3], ['mango', 12, 78, 7, -12, 1], ['drop', 78, 40, 5, 0, .7], ['lime', 90, 96, 8, 0, 1.4]] },
    final: { coat: { '--speck': .5 }, items: [['worm', 10, 70, 13, -20, 1.2], ['ring', 88, 64, 9, 0, 1.1], ['bear', 16, 30, 6, 18, .7], ['chili', 84, 24, 5, 30, .8], ['lime', 6, 46, 6, 0, .6], ['worm', 78, 86, 11, 12, 1.4], ['ring', 26, 90, 6, 0, 1.3]] }
  };
  if (XMAS) {
    const X = {
      hero: [['orn', 93, 50, 4.6, 8, 1.1, 30, 73], ['cane', 9, 27, 4, -22, 1.3, 90, 14], ['flake', 71, 13, 3, 0, .6, 9, 14], ['holly', 61, 91, 6, -8, 1.3], ['star', 33, 15, 2.6, 12, .5]],
      enchiladas: [['orn', 9, 36, 3.8, -8, 1.1], ['flake', 90, 15, 2.8, 0, .7]],
      ahogadas: [['cane', 8, 38, 3.6, -20, 1.2], ['star', 91, 14, 2.6, 10, .6]],
      empanizadas: [['orn', 9, 36, 3.8, 6, 1.1], ['holly', 90, 14, 5, 8, .7]],
      acidas: [['flake', 9, 36, 3, 0, 1], ['orn', 91, 15, 3.4, -6, .7]],
      final: [['orn', 92, 30, 4.4, 10, 1.1], ['holly', 8, 22, 6, -10, 1.2]]
    };
    Object.entries(X).forEach(([k, add]) => {
      const p = PRESETS[k]; if (!p) return;
      const keep = p.items.slice(0, Math.max(4, p.items.length - add.length)), out = [];
      for (let i = 0; i < Math.max(add.length, keep.length); i++) { if (add[i]) out.push(add[i]); if (keep[i]) out.push(keep[i]); }
      p.items = out;
    });
  }
  // Colores de los adornos: esferas en rojo, verde oscuro y beige de la marca
  const XPAL = [['#c42a1f', '#f2d29b'], ['#3a5a2c', '#f2d29b'], ['#f2d29b', '#c42a1f'], ['#8f1812', '#fff1d6']];
  function makeFloaters(el, key) {
    const p = PRESETS[key]; if (!p) return;
    const r = rng(key.length * 97 + 13);
    const pal = p.palette || GUM;
    const small = isMobile();
    el.innerHTML = p.items.filter((_, i) => !small || i < 6).map((it, i) => {
      const [k, x0, y0, s, rot, depth, mx, my] = it, x = small && mx != null ? mx : x0, y = small && my != null ? my : y0;
      const sym = SYM[k];
      const c = SYM[k][0].startsWith('x-') ? XPAL[i % XPAL.length] : pal[Math.floor(r() * pal.length)];
      const vars = Object.entries(p.coat).map(([a, b]) => `${a}:${b}`).join(';');
      const size = small ? s * 1.25 : s;
      return `<span class="fl" data-depth="${depth}" style="left:${x}%;top:${y}%;width:${size}vmin;aspect-ratio:${sym[1]}/${sym[2]};margin:-${(size * sym[2] / sym[1] / 2).toFixed(2)}vmin 0 0 -${(size / 2).toFixed(2)}vmin;rotate:${rot}deg;--a:${c[0]};--b:${c[1]};${vars};--dur:${(4 + r() * 4).toFixed(1)}s;--del:-${(r() * 4).toFixed(1)}s"><svg viewBox="0 0 ${sym[1]} ${sym[2]}"><use href="#${sym[0]}" style="color:${k === 'spark' ? '#ffd9a0' : k === 'flake' ? '#fff7ea' : 'inherit'}"/></svg></span>`;
    }).join('');
  }

  /* Cintas que se dibujan (paisaje y retrato) */
  const NUM = /-?\d+\.?\d*/g;

  /* ---------------------------------------------------------------------
     MEDIDAS: la bolsa siempre centrada y sin tapar letras; las tarjetas de
     dulces siempre debajo del título. Se recalcula al cambiar el tamaño.
     --------------------------------------------------------------------- */
  const RATIO = 579 / 900;
  let heroBox = null, slideBox = null;
  // Contorno real de la bolsa en la foto: [alto, borde izquierdo, borde derecho], de 0 a 1
  const OUT = [[0,.1934,.7081],[.0033,.0622,.8342],[.0067,.038,.9551],[.0111,.0276,.9655],[.0167,.019,.9741],[.0244,0,.9827],[.0333,.0035,.9931],[.0444,0,1],[.0611,.0069,.9948],[.0833,0,.9965],[.1111,0,1],[.1667,0,1],[.2222,.0035,.9931],[.3333,.0138,.9862],[.4444,.0207,.9758],[.5556,.0311,.9689],[.6667,.0397,.9603],[.7778,.0466,.9534],[.8667,.0535,.9499],[.9222,.057,.943],[.9556,.0984,.8946],[.9778,.2625,.7599],[.9889,.3575,.7064],[1,.5112,.6045]];
  const outlineAt = (v, O) => {
    O = O || OUT;
    if (v <= 0) return [O[0][1], O[0][2]];
    for (let i = 1; i < O.length; i++) if (v <= O[i][0]) { const a = O[i - 1], b = O[i], k = (v - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    const l = O[O.length - 1]; return [l[1], l[2]];
  };
  // Bolsa girada: de coordenadas de la bolsa (desde su centro) a la pantalla, y al revés
  const bagFrame = B => {
    const c = Math.cos(B.ang), s = Math.sin(B.ang);
    return { toS: (X, Y) => [B.cx + X * c - Y * s, B.cy + X * s + Y * c], toL: (x, y) => { const dx = x - B.cx, dy = y - B.cy; return [dx * c + dy * s, -dx * s + dy * c]; } };
  };
  const bagPoly = B => {
    const F = bagFrame(B), L = [], R = [];
    (B.out || OUT).forEach(([v, a, b]) => { L.push(F.toS((a - .5) * B.bw, (v - .5) * B.bh)); R.push(F.toS((b - .5) * B.bw, (v - .5) * B.bh)); });
    return L.concat(R.reverse());
  };
  // Lo que ocupa la bolsa a lo ancho entre dos alturas
  const bagSpan = (poly, y0, y1) => {
    let a = Infinity, b = -Infinity;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      for (let k = 0; k <= 10; k++) { const x = p[0] + (q[0] - p[0]) * k / 10, y = p[1] + (q[1] - p[1]) * k / 10; if (y >= y0 && y <= y1) { a = Math.min(a, x); b = Math.max(b, x); } }
    }
    return [a, b];
  };
  const bagExt = (ang, out = null, ratio = RATIO) => { const P = bagPoly({ cx: 0, cy: 0, bw: ratio, bh: 1, ang, out }); return [Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))]; };
  // Portada: la bolsa o uno de los tazones, al azar (lo escoge el <head> antes de pintar).
  // top: dónde arranca respecto a las letras de ENCHILADAS [celular, compu]; wide: ancho máximo [celular, compu].
  const PORTADA = (() => {
    const k = document.documentElement.dataset.portada, t = TAZON[k];
    if (!t) return { key: 'bolsa', ratio: RATIO, out: null, tilt: 11, top: [.7, .56], wide: [.8, .5], band: [.47, .975] };
    return { key: k, ratio: t.w / t.h, out: t.out, tilt: 7, top: [.9, .6], wide: [.94, .48], band: [.38, .96] };
  })();
  (() => {
    const hero = $('.hero'), img = $('#hero-img');
    if (!hero || !img) return;
    // La bolsa es de gomitas enchiladas; cada tazón es su sabor. "Ver las gomitas" lleva a ese sabor.
    const gi = Math.max(0, GOMITAS.findIndex(x => x.key === PORTADA.key)), g = GOMITAS[gi];
    const ver = $('.hero-copy a[href="#gomitas"]');
    if (ver) { ver.dataset.sabor = gi; ver.setAttribute('aria-label', `Ver las ${g.n.toLowerCase()}`); }
    if (PORTADA.key === 'bolsa') return; // la foto ya la puso index.html
    const t = TAZON[PORTADA.key], tag = $('.hero-tag'), sub = $('.hero-sub');
    if (tag) tag.innerHTML = g.tag.replace('<br>', ' <br>');
    if (sub) sub.textContent = g.d;
    hero.classList.add('is-tazon');
    hero.style.setProperty('--tilt', PORTADA.tilt + 'deg');
    hero.style.setProperty('--hero-ar', `${t.w} / ${t.h}`);
    img.width = t.w; img.height = t.h;
    img.sizes = '(max-width: 760px) 94vw, 48vw';
    img.srcset = `img/tazon-${PORTADA.key}-800.webp 800w, img/tazon-${PORTADA.key}.webp 1100w`;
    img.src = `img/tazon-${PORTADA.key}.webp`;
    img.alt = `Tazón de ${g.n.toLowerCase()} Chilito Bites`;
  })();

  // Dónde quedan el techo y la base de las mayúsculas dentro de cada letra
  const capK = () => {
    try {
      const c = document.createElement('canvas').getContext('2d');
      c.font = `100px ${getComputedStyle($('.hero-title .giant')).fontFamily}`;
      const m = c.measureText('E'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent, cap = m.actualBoundingBoxAscent;
      if (a && cap) { const base = (.86 - (a + d) / 100) / 2 + a / 100; return { base, top: base - cap / 100 }; }
    } catch (e) {}
    return { base: .855, top: 0 };
  };

  function layout() {
    // Portada: la bolsa va de ladito, metida entre las letras de ENCHI·LADAS.
    // En pantallas angostas queda debajo, asomada detrás de las letras.
    const hero = $('.hero'), H = hero.clientHeight, W = hero.clientWidth;
    const copy = $('.hero-copy'), lines = $$('.hero-title .fit'), l2 = lines[1];
    const chars2 = $('.chars', l2), gapEl = $('.ch-gap', l2), ch1 = $$('.ch', lines[0]), ch2 = $$('.ch', l2);
    const ang = (parseFloat(getComputedStyle(hero).getPropertyValue('--tilt')) || 0) * Math.PI / 180;
    const [e0, e1] = bagExt(ang, PORTADA.out, PORTADA.ratio), K = capK();
    const fs0 = parseFloat(l2.style.getPropertyValue('--fs')) || parseFloat(getComputedStyle(l2).fontSize);
    const setFs = fs => lines.forEach(l => l.style.setProperty('--fs', fs.toFixed(1) + 'px'));
    hero.classList.remove('compact', 'tuck'); copy.style.maxWidth = '';
    if (gapEl) gapEl.style.setProperty('--gap', '0px');
    chars2.style.translate = '';
    const bajo = H <= 500 && W > H; // celular acostado
    const portrait = !bajo && (W < 760 || H > W * 1.05);
    const mb = Math.max(20, H * .03), gap = Math.max(12, H * .022);
    const lineM = fs => { const r1 = elRect(ch1[0], hero), r2 = elRect(ch2[0], hero); return { top1: r1[1] + K.top * fs, top2: r2[1] + K.top * fs, base2: r2[1] + K.base * fs }; };
    const bagFrom = (yTop, yBot, maxH) => { const bh = Math.max(140, Math.min((yBot - yTop) / (e1 - e0), maxH)); return { cx: W / 2, cy: yTop - bh * e0, bw: bh * PORTADA.ratio, bh, ang, out: PORTADA.out }; };
    // Arma la bolsa entre yTop y el fondo. Si el texto de la izquierda choca con ella, primero se angosta;
    // si no alcanza, la bolsa termina encima del texto. También deja un carril libre para la cinta
    // entre las letras y el texto (si falta, se esconde el párrafo largo).
    const lane = ribWidth(W, portrait)[1] * 2.9;
    const setCompact = (on, maxW) => { hero.classList.toggle('compact', on); copy.style.maxWidth = on && maxW ? maxW.toFixed(0) + 'px' : ''; };
    const fitBag = (yTop, maxH, laneTop) => {
      let compact = false;
      setCompact(false);
      if (!portrait && elRect(copy, hero)[1] - laneTop < lane) { compact = true; setCompact(true); }
      const clear = T => { const c = elRect(copy, hero), [x] = bagSpan(bagPoly(T), c[1] - 12, H); return x === Infinity || x > c[2] + 16; };
      let Bt = bagFrom(yTop, H - mb, maxH);
      if (!clear(Bt)) {
        // Encima del texto (arriba de él) o, si así queda más grande, un poco más chica al lado del texto angosto
        const above = bagFrom(yTop, elRect(copy, hero)[1] - gap, maxH);
        let side = null;
        if (!portrait) {
          for (let k = 1; k >= .5 && !side; k -= .05) {
            const T = bagFrom(yTop, H - mb, maxH * k);
            if (T.bh <= above.bh) break;
            setCompact(compact);
            const c = elRect(copy, hero), [x] = bagSpan(bagPoly(T), c[1] - 12, H), maxW = x - 28 - c[0];
            if (maxW >= 200) { setCompact(true, maxW); if (clear(T)) side = T; }
          }
        }
        if (side) Bt = side; else { setCompact(compact); Bt = bagFrom(yTop, elRect(copy, hero)[1] - gap, maxH); }
      }
      return { Bt, short: portrait ? 0 : Math.max(0, lane - (elRect(copy, hero)[1] - laneTop)) };
    };

    // La bolsa va de ladito ENCIMA de ENCHILADAS: tapa solo la parte de abajo de las letras del centro,
    // así la palabra se lee completa y la bolsa queda bien grande.
    let B = null;
    const mode = 'over', maxH = H * .66;
    let f = fs0;
    for (let it = 0; it < 6; it++) {
      setFs(f);
      const m = lineM(f), capH = m.base2 - m.top2, mh = Math.min(maxH, W * PORTADA.wide[portrait ? 0 : 1] / PORTADA.ratio);
      const r = fitBag(m.top2 + capH * PORTADA.top[portrait ? 0 : 1], mh, m.base2);
      B = r.Bt;
      if (bajo || r.short <= 0 || f < fs0 * .6) break;
      f *= 1 - r.short / (1.6 * f) - .01;
    }
    hero.style.setProperty('--bag-top', (B.cy - B.bh / 2).toFixed(1) + 'px');
    hero.style.setProperty('--bag-h', B.bh.toFixed(1) + 'px');
    const tx = parseFloat(chars2.style.translate) || 0;
    const xs = [...ch1, ...ch2].map(c => { const r = elRect(c, hero); return ch2.includes(c) ? [r[0] + tx, r[2] + tx] : [r[0], r[2]]; });
    const mm = lineM(parseFloat(l2.style.getPropertyValue('--fs')));
    if (!document.fonts || document.fonts.status === 'loaded') hero.classList.add('laid');
    heroBox = { ...B, mode, title: [Math.min(...xs.map(x => x[0])), mm.top1, Math.max(...xs.map(x => x[1])), mm.base2] };

    // Sabores: la bolsa entre la palabra gigante y lo de abajo
    const s0 = $('#show .slide');
    if (s0) {
      const SH = s0.clientHeight, SW = s0.clientWidth;
      const word = $('.slide-word', s0), info = $('.slide-info', s0), buy = $('.slide-buy', s0);
      const g2 = Math.max(10, SH * .02);
      const t2 = word.offsetTop + word.offsetHeight + g2;
      const bajo = SH <= 500 && SW > SH; // celular acostado
      const mobile = SW < 900 && !bajo;
      const b2 = bajo ? SH - 12 : mobile ? info.offsetTop - g2 : SH - Math.max(76, SH * .1);
      // Tazones: todos de la misma altura; el más ancho decide cuánto cabe
      const TR = Math.max(...Object.values(TAZON).map(t => t.w / t.h));
      let h2 = Math.min(b2 - t2, SH * (bajo ? .64 : .5));
      if (!mobile) {
        const half = Math.min(SW / 2 - (info.offsetLeft + info.offsetWidth) - 16, buy.offsetLeft - SW / 2 - 16);
        h2 = Math.min(h2, half * 2 / TR);
      } else h2 = Math.min(h2, (SW - 30) / TR);
      h2 = Math.max(h2, 110);
      const st2 = t2 + Math.max(0, (b2 - t2 - h2) / 2);
      $('#show').style.setProperty('--sbag-top', st2.toFixed(1) + 'px');
      $('#show').style.setProperty('--sbag-h', h2.toFixed(1) + 'px');
      slideBox = { top: st2, h: h2 };
    }

    // Dulces: las tarjetas debajo del título, del tamaño que quepa
    const pin = $('.dulces-pin'), head = $('.dulces-head'), card = $('.candy'), art = $('.candy-art');
    if (motion && pin && card) {
      const hb = head.offsetTop + head.offsetHeight;
      const extra = card.offsetHeight - art.offsetHeight;
      const padB = Math.max(24, pin.clientHeight * .04);
      const avail = pin.clientHeight - hb - 18 - padB;
      if (window.innerHeight <= 500 && window.innerWidth > window.innerHeight) { // celular acostado: la foto va al lado del texto
        pin.style.setProperty('--art-h', Math.max(110, Math.min(210, avail - 24)).toFixed(0) + 'px'); pin.style.setProperty('--track-top', (hb + 12).toFixed(0) + 'px');
        return;
      }
      const artH = Math.max(100, Math.min(210, avail - extra));
      pin.style.setProperty('--art-h', artH.toFixed(0) + 'px');
      pin.style.setProperty('--track-top', (hb + 18 + Math.max(0, (avail - artH - extra) / 2)).toFixed(0) + 'px');
    }
  }

  /* ---------------------------------------------------------------------
     CINTAS: cada una se arma con las medidas reales de la pantalla y lleva
     rizos al azar (tamaño, forma, lado y lugar), distintos en cada visita.
     Los rizos nunca tapan textos, botones ni la bolsa.
     --------------------------------------------------------------------- */
  const f1 = v => v.toFixed(1);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bezPt = (p1, c1, c2, p2, t) => { const u = 1 - t; return [u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]; };
  const crCtrl = (pts, i) => {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    return [[p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]];
  };
  // Curva suave por varios puntos, muestreada en puntitos cada "step" px
  function sampleCurve(way, step) {
    const out = [];
    for (let i = 0; i < way.length - 1; i++) {
      const [c1, c2] = crCtrl(way, i), p1 = way[i], p2 = way[i + 1];
      const n = Math.max(2, Math.ceil((dist(p1, c1) + dist(c1, c2) + dist(c2, p2)) / step));
      for (let k = i ? 1 : 0; k <= n; k++) out.push(bezPt(p1, c1, c2, p2, k / n));
    }
    return out;
  }
  const cumLen = pts => { const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + dist(pts[i], pts[i - 1])); return S; };
  const toPath = pts => {
    let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) { const [c1, c2] = crCtrl(pts, i); d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(pts[i + 1][0])} ${f1(pts[i + 1][1])}`; }
    return d;
  };
  const inRect = (p, r, m) => p[0] > r[0] - m && p[0] < r[2] + m && p[1] > r[1] - m && p[1] < r[3] + m;
  const elRect = (el, root) => {
    if (!el || !el.offsetParent) return null;
    let x = 0, y = 0, n = el;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return [x, y, x + el.offsetWidth, y + el.offsetHeight];
  };

  // Arma la cinta: guía suave + rizos al azar donde quepan
  function buildRibbon(g, rnd) {
    const G = sampleCurve(g.guide, 10), S = cumLen(G), L = S[S.length - 1];
    const at = s => { // punto y normal de la guía a una distancia s
      let lo = 0, hi = S.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m; else hi = m; }
      const k = (s - S[lo]) / ((S[hi] - S[lo]) || 1), p = [G[lo][0] + (G[hi][0] - G[lo][0]) * k, G[lo][1] + (G[hi][1] - G[lo][1]) * k];
      const a = G[Math.max(lo - 1, 0)], b = G[Math.min(hi + 1, G.length - 1)], tl = dist(a, b) || 1;
      return { p, n: [-(b[1] - a[1]) / tl, (b[0] - a[0]) / tl] };
    };
    const avoid = g.avoid.filter(Boolean), m = g.rw * .9;
    const ok = pts => pts.every(p => p[0] > g.zone[0] + m && p[0] < g.zone[2] - m && p[1] > g.zone[1] + m && p[1] < g.zone[3] - m && !avoid.some(r => inRect(p, r, m)));
    const loopPts = (s0, R, d, side) => {
      const out = [];
      for (let k = 0; k <= 64; k++) {
        const t = -Math.PI + 2 * Math.PI * k / 64, X = R * t - d * Math.sin(t), Y = d * (1 + Math.cos(t));
        const q = at(s0 + X); out.push([q.p[0] + q.n[0] * side * Y, q.p[1] + q.n[1] * side * Y, t]);
      }
      return out;
    };
    const loops = [];
    const want = g.loops[0] + Math.floor(rnd() * (g.loops[1] - g.loops[0] + 1));
    for (let tries = 0; tries < 90 && loops.length < want; tries++) {
      const q = 1.7 + rnd() * .9;                              // forma: más redondo o más alargado
      const d = g.dMin + rnd() * Math.max(0, g.dMax - g.dMin);   // tamaño
      const R = d / q, half = Math.PI * R;
      const s0 = half + 20 + rnd() * Math.max(0, L - 2 * half - 40);
      if (loops.some(l => Math.abs(l.s0 - s0) < l.half + half + 30)) continue;
      const sides = rnd() < .5 ? [1, -1] : [-1, 1];
      for (const side of sides) {
        const pts = loopPts(s0, R, d, side);
        if (ok(pts)) { loops.push({ s0, R, d, side, half, pts, top: rnd() < .5 ? 1 : -1 }); break; }
      }
    }
    loops.sort((a, b) => a.s0 - b.s0);
    // Une guía y rizos en una sola línea
    const P = [], ranges = [];
    let i = 0;
    loops.forEach(l => {
      while (i < G.length && S[i] < l.s0 - l.half) P.push(G[i++]);
      // Punto donde el rizo se cruza consigo mismo; una de las dos pasadas va por encima (al azar)
      let t1 = 2;
      for (let k = 0; k < 30; k++) t1 -= (l.R * t1 - l.d * Math.sin(t1)) / (l.R - l.d * Math.cos(t1));
      const tf = l.top * Math.abs(t1), from = tf - .62, to = tf + .62;
      let a = -1, b = -1;
      l.pts.forEach(p => { if (a < 0 && p[2] >= from) a = P.length; if (p[2] <= to) b = P.length; P.push([p[0], p[1]]); });
      if (a >= 0 && b > a) ranges.push([a, b]);
      while (i < G.length && S[i] <= l.s0 + l.half) i++;
    });
    while (i < G.length) P.push(G[i++]);
    const PS = cumLen(P), PL = PS[PS.length - 1] || 1;
    return { d: toPath(P), fronts: ranges.map(([a, b]) => [PS[a] / PL, PS[b] / PL]) };
  }

  function sizeOf(el) { return [el.clientWidth, el.clientHeight]; }
  function ribWidth(W, portrait) { const rw = portrait ? Math.max(12, Math.min(18, W * .04)) : Math.max(15, Math.min(28, W * .016)); return [rw + 7, rw, Math.max(4, rw * .26)]; }

  // Cinta que se enreda en la bolsa: le da la vuelta por delante y por detrás.
  // Cada vez sale distinta (por dónde entra, cuántas vueltas, qué tan inclinada y a qué altura),
  // pero siempre redondita, sin tapar el logo, los textos ni los botones.
  function buildWrap(g, rnd) {
    const B = g.bag, F = bagFrame(B), rw = g.rw, W = g.W, H = g.H;
    const halves = Y => { const [a, b] = outlineAt(Y / B.bh + .5, B.out); return [(.5 - a) * B.bw, (b - .5) * B.bw]; };
    const depth = p => { // qué tan adentro de la bolsa está un punto (negativo = afuera)
      const [X, Y] = F.toL(p[0], p[1]), v = Y / B.bh + .5;
      if (v < 0 || v > 1) return -Math.max(-v, v - 1) * B.bh;
      const [a, b] = outlineAt(v, B.out), u = X / B.bw + .5;
      return Math.min((u - a) * B.bw, (b - u) * B.bw, v * B.bh, (1 - v) * B.bh);
    };
    // En la bolsa la cinta no tapa el logo (los tazones no tienen)
    const logo = B.out ? null : [.27 - rw * .5 / B.bw, .17 - rw * .5 / B.bh, .73 + rw * .5 / B.bw, .47 + rw * .5 / B.bh];
    const pickIn = list => { const ok = list.filter(r => r && r[1] >= r[0]); const r = ok.length ? ok[Math.floor(rnd() * ok.length)] : list.find(Boolean); return r[0] + rnd() * Math.max(0, r[1] - r[0]); };
    const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    let best = null, bestSc = Infinity;
    // En el tazón la cinta es un listón amarrado: un óvalo en perspectiva, paralelo al borde del vidrio,
    // que da la vuelta por lo más ancho del tazón (curvas suaves a los lados) y siempre entra y sale
    // por detrás, para que los cambios de dirección queden escondidos.
    const bowl = !!B.out;
    for (let t = 0; t < 160 && bestSc > 0; t++) {
      const r0 = rnd();
      // Tazón: primero por detrás (una o dos vueltas); si no cabe limpio, también por delante
      const pat = bowl ? (t < 120 ? (r0 < .6 || !g.tall ? 'B' : 'B2') : 'F') : r0 < .4 ? 'B' : (r0 < .84 || !g.tall) ? 'F' : 'F2';
      const n = pat === 'F2' || pat === 'B2' ? 2 : 1, sig = pat[0] === 'B' ? -1 : 1;
      const ro = rw * (bowl ? .4 + rnd() * .25 : .55 + rnd() * .4), rM = B.bw * .47 + ro;
      const eMin = Math.sqrt(.8 * rM * rw);
      const sA = pat === 'B' ? rnd() * rw * (bowl ? .18 : .3) : pat === 'B2' ? rw * (.46 + rnd() * .1) : rw * (.34 + rnd() * .3), s = sA * (rnd() < .5 ? 1 : -1);
      let e = sA + eMin * (1 + rnd() * .4), yC;
      if (bowl) {
        // lados del óvalo justo debajo del borde; el frente cuelga sobre el vidrio sin pasarse del fondo
        yC = (.4 + rnd() * .09 - .5) * B.bh;
        e = Math.max(eMin, rM * (.4 + rnd() * .16));
        e = Math.max(eMin * .92, Math.min(e, (.45 - rw * .7 / B.bh) * B.bh - yC - sA * Math.PI * (n - 1 + (sig > 0 ? 1 : 0))));
      } else yC = (g.band[0] + (g.band[1] - g.band[0]) * (.15 + rnd() * .7) - .5) * B.bh;
      const kap = (rnd() - .5) * (bowl ? .16 : .44);
      const d1 = pat[0] === 'B' ? (rnd() - .5) * .3 : rnd() * Math.PI / 3, d2 = pat[0] === 'B' ? (rnd() - .5) * .3 : rnd() * Math.PI / 3;
      const p0 = Math.PI / 2 - d1, p1 = 2 * Math.PI * n + Math.PI / 2 + d2, pm = (p0 + p1) / 2;
      const at = ph => {
        // Bolsa: la cinta se pega a su contorno a cada altura. Tazón: radio del nivel de la vuelta (óvalo de verdad)
        const lev = yC + s * (ph - pm), Y0 = lev + sig * e * Math.sin(ph), [hl, hr] = halves(bowl ? lev : Y0), c = Math.cos(ph);
        const X = -((c > 0 ? hl : hr) + ro) * c;
        return F.toS(X, Y0 + kap * X);
      };
      // La vuelta alrededor de la bolsa
      const N = Math.ceil((p1 - p0) * rM / 6), sp = [], sf = [];
      for (let k = 0; k <= N; k++) { const ph = p0 + (p1 - p0) * k / N; sp.push(at(ph)); sf.push(sig * Math.sin(ph) > 0); }
      // Entra por la izquierda y sale por la derecha, siguiendo la misma dirección de la vuelta
      const Lx = B.bw * .6 + rw * 1.5, tI = unit(sp[1], sp[0]), tO = unit(sp[N - 1], sp[N]);
      const A0 = sp[0], E0 = [A0[0] + tI[0] * Lx, A0[1] + tI[1] * Lx];
      const yIn = pickIn(g.inY), S1 = [E0[0] - Math.max(60, (E0[0] + 70) * (.35 + rnd() * .35)), yIn];
      const lead = sampleCurve([[Math.min(-70, S1[0] - 90), yIn], S1, E0, A0], 7);
      const A1 = sp[N], yOut = pickIn(g.outY);
      let E1 = [A1[0] + tO[0] * Lx, A1[1] + tO[1] * Lx];
      if (bowl && sig < 0) {
        // Tazón: la cinta baja escondida detrás del vidrio y asoma por el lado derecho a la altura donde va a salir
        const Yl = Math.max(-.06 * B.bh, Math.min(.36 * B.bh, F.toL(B.cx, yOut)[1] + (rnd() - .5) * rw * 2));
        E1 = F.toS(halves(Yl)[1] + ro * .5, Yl);
      }
      const S2 = [E1[0] + Math.max(60, (W + 70 - E1[0]) * (.35 + rnd() * .35)), yOut];
      const tail = sampleCurve([A1, E1, S2, [Math.max(W + 70, S2[0] + 90), yOut]], 7);
      const P = [...lead.slice(0, -1), ...sp, ...tail.slice(1)];
      const front = [...lead.slice(0, -1).map(() => false), ...sf, ...tail.slice(1).map(() => false)];
      const isSp = P.map((_, i) => i >= lead.length - 1 && i < lead.length - 1 + sp.length);
      const D = P.map(depth);
      if (pat !== 'B') { // la punta que llega y la que sale pasan por delante de la bolsa
        for (let i = lead.length - 2; i >= 0 && D[i] > -rw * 1.2; i--) front[i] = true;
        for (let i = lead.length - 1 + sp.length; i < P.length && D[i] > -rw * 1.2; i++) front[i] = true;
      }
      // Revisión: que no se cruce feo, que no tape nada, que no quede en punta
      const vis = P.map((_, i) => front[i] || D[i] < rw * .55);
      const S = cumLen(P);
      let sc = 0;
      for (let i = 0; i < P.length && sc < bestSc; i++) {
        if (!vis[i]) continue;
        const p = P[i];
        if (p[0] > -20 && p[0] < W + 20 && (p[1] < rw || p[1] > H - rw * .8)) sc++;
        if (g.avoid.some(r => r && inRect(p, r, rw * .6))) sc++;
        if (front[i] && g.avoidFront.some(r => r && inRect(p, r, rw * .55))) sc++;
        const [X, Y] = F.toL(p[0], p[1]), u = X / B.bw + .5, v = Y / B.bh + .5;
        if (logo && front[i] && D[i] > -rw * .5 && u > logo[0] && u < logo[2] && v > logo[1] && v < logo[3]) sc += 2;
        if ((bowl ? front[i] : isSp[i] || front[i]) && D[i] > -rw * 1.5 && (v < g.band[0] - .02 || v > g.band[1] + .02)) sc++;
        if (i > 1 && i < P.length - 2) {
          const a = P[i - 2], b = P[i + 2], la = dist(a, p), lb = dist(p, b), lc = dist(a, b);
          const ar = Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (b[0] - a[0]) * (p[1] - a[1])) / 2;
          if (ar > 1e-6 && la * lb * lc / (4 * ar) < rw * .62) sc++;
        }
      }
      if (sc < bestSc) {
        const cell = rw * 1.2, grid = new Map(), key = (x, y) => x * 100003 + y;
        for (let i = 0; i < P.length; i += 2) if (vis[i]) {
          const k = key(Math.floor(P[i][0] / cell), Math.floor(P[i][1] / cell));
          (grid.get(k) || grid.set(k, []).get(k)).push(i);
        }
        for (let i = 0; i < P.length && sc < bestSc; i += 2) {
          if (!vis[i]) continue;
          const cx = Math.floor(P[i][0] / cell), cy = Math.floor(P[i][1] / cell);
          let hit = false;
          for (let ox = -1; ox <= 1 && !hit; ox++) for (let oy = -1; oy <= 1 && !hit; oy++) {
            for (const j of grid.get(key(cx + ox, cy + oy)) || []) if (j > i && S[j] - S[i] >= rw * 3 && dist(P[i], P[j]) < rw * 1.15) { hit = true; break; }
          }
          if (hit) sc++;
        }
      }
      if (sc < bestSc) { bestSc = sc; best = { P, front }; }
    }
    // Menos puntos para dibujar (la curva queda igual de suave y se mueve más liviana)
    const P = [], front = [];
    best.P.forEach((p, i) => {
      const last = P[P.length - 1], f = best.front[i];
      if (!last || i === best.P.length - 1 || f !== best.front[i - 1] || f !== best.front[i + 1] || dist(last, p) >= 11) { P.push(p); front.push(f); }
    });
    const PS = cumLen(P), PL = PS[PS.length - 1] || 1, fronts = [];
    for (let i = 0; i < P.length; i++) if (front[i] && (i === 0 || !front[i - 1])) { let j = i; while (j + 1 < P.length && front[j + 1]) j++; fronts.push([PS[i] / PL, PS[j] / PL]); }
    const poly = bagPoly(B);
    const clip = `M-4000 -4000H${W + 4000}V${H + 4000}H-4000Z M${poly.map(p => `${f1(p[0])} ${f1(p[1])}`).join('L')}Z`;
    return { d: toPath(P), fronts, clip, score: bestSc };
  }

  // Portada
  function heroGeo() {
    const hero = $('.hero'), [W, H] = sizeOf(hero), B = heroBox;
    const portrait = W < 760 || H > W * 1.1, w = ribWidth(W, portrait), rw = w[1];
    const T = B.title, cp = elRect($('.hero-copy'), hero), badge = elRect($('.badge'), hero), foot = elRect($('.hero-foot'), hero);
    const avoid = [cp, badge, foot, [0, 0, W, 80]];
    const below = T[3] + rw * 1.3;
    const leftBottom = (cp && cp[2] > B.cx - B.bw ? cp[1] : H * .9) - rw * 1.6;
    const rightTop = Math.max(below, badge && badge[3] < B.cy ? badge[3] + rw * 1.2 : 0);
    const rightBottom = (foot ? foot[1] : badge && badge[1] > B.cy ? badge[1] : cp ? cp[1] : H * .9) - rw * 1.6;
    return { W, H, w, rw, bag: B, band: PORTADA.band, avoid, avoidFront: [T], inY: [[below, leftBottom]], outY: [[rightTop, rightBottom]], tall: B.bh * .5 > rw * 8, amp: portrait ? 4 : 6, lambda: portrait ? 320 : 700 };
  }

  // Cada sabor
  function slideGeo(slide) {
    const [W, H] = sizeOf(slide), portrait = W < 900, w = ribWidth(W, portrait), rw = w[1];
    const h = slideBox.h, img = $('.slide-bag img', slide), tz = TAZON[GOMITAS[+slide.dataset.i].key];
    const ang = (parseFloat(img.style.getPropertyValue('--rot')) || 0) * Math.PI / 180;
    const bag = { cx: W / 2, cy: slideBox.top + h / 2, bw: h * tz.w / tz.h, bh: h, ang, out: tz.out };
    const word = $('.slide-word', slide), chars = $('.chars', word);
    const wr = [word.offsetLeft + chars.offsetLeft, word.offsetTop, word.offsetLeft + chars.offsetLeft + chars.offsetWidth, word.offsetTop + word.offsetHeight];
    // Medidas reales en pantalla (incluye el centrado de los botones de tamaño)
    const sr = slide.getBoundingClientRect();
    const box = el => { if (!el || !el.offsetParent) return null; const r = el.getBoundingClientRect(); return [r.left - sr.left, r.top - sr.top, r.right - sr.left, r.bottom - sr.top]; };
    const info = box($('.slide-info', slide)), buy = box($('.slide-buy', slide)), num = box($('.slide-num', slide));
    const dots = [W / 2 - 260, H - 70, W / 2 + 260, H];
    const avoid = [info, buy, num, dots, [0, 0, W, 80], [W - 230, H - 100, W, H]];
    const below = wr[3] + rw * 1.3;
    const inY = [[below, (info ? info[1] : H * .8) - rw * 1.6]];
    const outY = portrait || !buy ? [[below, (info ? info[1] : buy ? buy[1] : H * .8) - rw * 1.6]]
      : [[below, buy[1] - rw * 1.6], [buy[3] + rw * 1.6, H - 110]];
    // La cinta se enreda en el vidrio del tazón, debajo del borde
    return { W, H, w, rw, bag, band: [.38, .96], avoid, avoidFront: [wr], inY, outY, tall: h * .5 > rw * 8, amp: portrait ? 4 : 6, lambda: portrait ? 320 : 700 };
  }

  // Cierre: baja hasta el centro, donde cae la gota
  function finalGeo(wrap) {
    const [W, H] = sizeOf(wrap), portrait = W < 760, w = ribWidth(W, portrait), rw = w[1];
    const guide = [[-60, H * .3], [W * .2, H * .14], [W * .36, H * .3], [W * .46, H * .48], [W * .5, H * .79]];
    const avoid = [[W * .5 - 90, H * .55, W * .5 + 90, H + 40]];
    return { W, H, w, rw, guide, avoid, zone: [-200, 0, W + 200, H], loops: [1, 2], dMin: Math.max(rw * 1.5, 18), dMax: Math.min(H * .22, portrait ? 50 : 100), amp: portrait ? 4 : 6, lambda: portrait ? 320 : 700 };
  }

  // Cinta viva: se dibuja, se mece y se rehace al cambiar el tamaño (con los mismos rizos al azar)
  let ribUid = 0;
  function makeDynRibbon(back, front, geo) {
    const uid = 'ribclip' + (++ribUid);
    const svg = clip => `<svg class="rib-d" preserveAspectRatio="none">${clip ? `<defs><clipPath id="${uid}" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd"/></clipPath></defs><g clip-path="url(#${uid})">` : '<g>'}<path class="rib-o" pathLength="1"/><path class="rib-c" pathLength="1"/><path class="rib-h" pathLength="1"/>${XMAS && !XT.includes('nostripes') ? '<path class="rib-s" pathLength="1"/>' : ''}</g></svg>`;
    back.innerHTML = svg(true); if (front) front.innerHTML = svg(false);
    const bp = $$('g > path', back), fp = front ? $$('g > path', front) : [], all = [...bp, ...fp], clipEl = $('clipPath path', back);
    const seed = Math.floor(Math.random() * 1e9);
    const st = { p: 0 };
    let G = null, R = null, lastKey = '', sf = 0, son = 0, vivo = false;
    const svgs = [back, front].filter(Boolean).map(w => $('svg', w));
    // Navidad: rayas del bastón, del mismo ancho de la cinta, solo donde la cinta ya está dibujada
    const stripes = (el, segs) => {
      const on = [];
      segs.forEach(([a, b]) => { for (let k = Math.floor(a / sf); k * sf < b; k++) { const s0 = Math.max(a, k * sf), s1 = Math.min(b, k * sf + son); if (s1 - s0 > 1e-5) on.push([s0, s1]); } });
      if (!on.length) { el.style.visibility = 'hidden'; return; }
      const arr = [];
      on.forEach(([a, b], k) => { if (k) arr.push(a - on[k - 1][1]); arr.push(b - a); });
      arr.push(3);
      el.style.strokeDasharray = arr.map(v => v.toFixed(5)).join(' ');
      el.style.strokeDashoffset = `${-on[0][0]}`;
      el.style.visibility = 'visible';
    };
    const isS = el => el.classList.contains('rib-s');
    const render = () => {
      if (!R) return;
      const p = st.p;
      bp.forEach(el => {
        if (isS(el)) return p > .002 ? stripes(el, [[0, p]]) : (el.style.visibility = 'hidden');
        el.style.strokeDasharray = `${p} 3`; el.style.visibility = p > .002 ? 'visible' : 'hidden';
      });
      fp.forEach(el => {
        if (isS(el)) {
          const segs = R.fronts.map(([a, b]) => [a, Math.min(b, p)]).filter(([a, b]) => b - a > .001);
          return segs.length ? stripes(el, segs) : (el.style.visibility = 'hidden');
        }
        const e = el.classList.contains('rib-o') ? .004 : 0;
        const segs = R.fronts.map(([a, b]) => { const done = p >= b; return [a + e, Math.min(b - (done ? e : 0), p)]; }).filter(([a, b]) => b - a > .001);
        if (!segs.length) { el.style.visibility = 'hidden'; return; }
        const arr = [];
        segs.forEach(([a, b], k) => { if (k) arr.push(a - segs[k - 1][1]); arr.push(b - a); });
        arr.push(3);
        el.style.strokeDasharray = arr.map(v => v.toFixed(5)).join(' ');
        el.style.strokeDashoffset = `${-segs[0][0]}`;
        el.style.visibility = 'visible';
        el.style.strokeLinecap = p >= R.fronts[R.fronts.length - 1][1] - .001 ? 'butt' : 'round';
      });
    };
    const rebuild = () => {
      G = geo();
      const key = JSON.stringify(G, (k, v) => typeof v === 'number' ? Math.round(v) : v);
      if (key !== lastKey || !R) { R = G.bag ? buildWrap(G, rng(seed)) : buildRibbon(G, rng(seed)); lastKey = key; }
      [back, front].forEach(wr => wr && $('svg', wr).setAttribute('viewBox', `0 0 ${G.W} ${G.H}`));
      const wOf = el => el.classList.contains('rib-o') ? G.w[0] : el.classList.contains('rib-h') ? G.w[2] : G.w[1];
      [bp, fp].forEach(set => set.forEach(el => { el.setAttribute('d', R.d); el.setAttribute('stroke-width', wOf(el)); }));
      clipEl.setAttribute('d', R.clip || 'M-4000 -4000H9000V9000H-4000Z');
      back.dataset.fit = R.score == null ? '' : R.score;
      if (XMAS) {
        const base = R.d.match(NUM).map(Number);
        // largo real de la cinta (curvas de Bézier) para que las rayas queden del mismo tamaño en todas
        let L = 0;
        for (let j = 2; j + 5 < base.length; j += 6) {
          const x0 = base[j - 2], y0 = base[j - 1], x3 = base[j + 4], y3 = base[j + 5];
          const poly = Math.hypot(base[j] - x0, base[j + 1] - y0) + Math.hypot(base[j + 2] - base[j], base[j + 3] - base[j + 1]) + Math.hypot(x3 - base[j + 2], y3 - base[j + 3]);
          L += (Math.hypot(x3 - x0, y3 - y0) + poly) / 2;
        }
        const P = G.rw * 2.7;
        sf = P / Math.max(L, 1); son = sf * .5;
      }
      // Se mece como un columpio con el centro en el plato: cerca casi no se mueve y las puntas suben y bajan.
      // Lo mueve la tarjeta gráfica (CSS), sin volver a dibujar la cinta.
      const cx = G.bag ? G.bag.cx : G.W / 2, cy = G.bag ? G.bag.cy : G.H / 2;
      svgs.forEach(el => { el.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`; el.style.setProperty('--vaiven', `${(G.amp * 1.15 / (G.W / 2) * 57.3).toFixed(3)}deg`); });
      render();
    };
    rebuild();
    return { st, render, rebuild, tw: null, dir: 0,
      get live() { return vivo; }, set live(v) { if (!!v !== vivo) { vivo = !!v; svgs.forEach(el => el.classList.toggle('mece', vivo)); } },
      get score() { return R && R.score; },
      draw(dur = 1.9) { if (this.tw) this.tw.kill(); this.dir = 1; this.tw = gsap.to(st, { p: 1, duration: dur * (1 - st.p) + .2, ease: 'power2.inOut', onUpdate: render }); },
      undraw(dur = .45) { if (this.tw) this.tw.kill(); this.dir = -1; this.tw = gsap.to(st, { p: 0, duration: dur * st.p + .05, ease: 'power2.in', onUpdate: render }); },
      reset() { if (this.tw) this.tw.kill(); this.tw = null; this.dir = 0; st.p = 0; render(); },
      full() { if (this.tw) this.tw.kill(); st.p = 1; render(); }
    };
  }

  /* Navidad: luces bajo el menú, gorros de Papá Noel, textos y nieve */
  function navidad() {
    if (!XMAS) return;
    const hat = cls => `<svg class="${cls}" viewBox="0 0 100 84" aria-hidden="true" focusable="false"><use href="#x-hat"/></svg>`;
    const logo = $('.nav-logo'); if (logo) logo.insertAdjacentHTML('beforeend', hat('xhat xhat-logo'));
    const bc = $('.badge-chili'); if (bc) bc.insertAdjacentHTML('beforeend', '<use href="#x-hat" x="28" y="-20" width="74" height="62" transform="rotate(10 65 12)"/>');
    const bt = $('.badge-txt textPath'); if (bt) bt.textContent = 'FELIZ NAVIDAD ✦ CHILITO BITES ✦ PASTO ✦ ';
    const k = $('.hero-copy .kicker'); if (k && k.lastChild) k.lastChild.textContent = 'Feliz Navidad desde Pasto';
    const m = $('.foot .muted'); if (m) m.insertAdjacentHTML('beforebegin', '<p class="xmsg">¡Feliz Navidad y un 2027 bien picante!</p>');
    // Instalación de luces colgando del menú
    const nav = $('#nav');
    if (nav && !XT.includes('nolights')) {
      // Van fuera del menú (que tiene desenfoque), para que su brillo no obligue a recalcularlo
      const box = document.createElement('div'); box.className = 'xlights'; box.setAttribute('aria-hidden', 'true'); nav.after(box);
      const COLS = ['#e8402f', '#f2d29b', '#6f9a52', '#f6e6c4'];
      let lastW = 0;
      const build = () => {
        const w = Math.round(box.clientWidth); if (!w || w === lastW) return; lastW = w;
        const n = Math.max(6, Math.round(w / (isMobile() ? 38 : 52))), step = w / n;
        let d = 'M0 1', bulbs = '';
        for (let i = 0; i < n; i++) {
          const sag = 7 + ((i * 7) % 3) * 1.5, xm = i * step + step / 2;
          d += `Q${xm.toFixed(1)} ${(1 + sag * 2).toFixed(1)} ${((i + 1) * step).toFixed(1)} 1`;
          bulbs += `<i style="left:${xm.toFixed(1)}px;top:${(1 + sag).toFixed(1)}px;--c:${COLS[i % COLS.length]};--d:-${((i * 0.73) % 2.4).toFixed(2)}s"></i>`;
        }
        box.innerHTML = `<svg width="${w}" height="24" viewBox="0 0 ${w} 24"><path d="${d}" fill="none" stroke="#2b0d09" stroke-opacity=".85" stroke-width="1.6"/></svg>${bulbs}`;
      };
      build(); addEventListener('resize', debounce(build));
    }
  }

  // Nieve hecha con animaciones CSS de transform: las mueve el compositor del navegador,
  // sin cálculos en cada cuadro, así no le quita fluidez al scroll ni a las animaciones.
  function nieve() {
    if (!XMAS || !motion || XT.includes('nosnow')) return;
    // En celulares muy básicos o con ahorro de datos, sin nieve: primero la fluidez
    const nav = navigator, lowEnd = (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) || (nav.deviceMemory && nav.deviceMemory < 3) || (nav.connection && nav.connection.saveData);
    if (lowEnd || doc.classList.contains('ligero')) return;
    const box = document.createElement('div'); box.className = 'xsnow'; box.setAttribute('aria-hidden', 'true');
    const n = isMobile() ? 10 : 26, r = rng(2412);
    let html = '';
    for (let i = 0; i < n; i++) {
      const z = r(), size = (3 + z * z * 7).toFixed(1), dur = (16 - z * 8 + r() * 4).toFixed(1);
      html += `<i style="left:${(r() * 98).toFixed(1)}vw;width:${size}px;height:${size}px;opacity:${(.35 + z * .5).toFixed(2)};animation-duration:${dur}s;animation-delay:-${(r() * dur).toFixed(1)}s;animation-name:xfall${i % 3}"></i>`;
    }
    box.innerHTML = html;
    document.body.appendChild(box);
  }

  /* Gotas de chamoy entre secciones */
  function makeDrip(el, seed) {
    const r = rng(seed), W = 1440, base = 26;
    let d = `M0 0H${W}V${base}`;
    let x = W;
    while (x > 0) {
      const gap = 30 + r() * 90; const w = 22 + r() * 34; const depth = r() < .35 ? 40 + r() * 46 : 8 + r() * 16;
      const xr = Math.max(x - gap, 0), xm = xr - w / 2, xl = xm - w / 2;
      if (xl <= 0) break;
      d += `L${xr.toFixed(0)} ${base}C${(xr - w * .05).toFixed(0)} ${(base + depth * .5).toFixed(0)} ${(xm + w * .5).toFixed(0)} ${(base + depth).toFixed(0)} ${xm.toFixed(0)} ${(base + depth).toFixed(0)}C${(xm - w * .5).toFixed(0)} ${(base + depth).toFixed(0)} ${(xl + w * .05).toFixed(0)} ${(base + depth * .5).toFixed(0)} ${xl.toFixed(0)} ${base}`;
      x = xl;
    }
    d += `L0 ${base}Z`;
    el.innerHTML = `<svg viewBox="0 0 ${W} 90" preserveAspectRatio="none"><path d="${d}" fill="${el.dataset.drip}"/></svg>`;
  }

  /* Papel picado */
  function makePapel(el) {
    const cols = ['#f2d29b', '#3a5a2c', '#fff1d6', '#6b3420', '#ecd3a5', '#2b0d09'];
    const W = 1600, n = 18, fw = W / n;
    let s = `<svg viewBox="0 0 ${W} 130" preserveAspectRatio="xMidYMin slice"><path d="M0 14Q${W / 2} 44 ${W} 14" stroke="#2b0d09" stroke-width="3" fill="none" opacity=".5"/>`;
    for (let i = 0; i < n; i++) {
      const x = i * fw + 6, t = (i + .5) / n, y = 14 + 4 * 30 * t * (1 - t) * 1;
      const w = fw - 12, h = 92;
      let holes = '';
      for (let k = 0; k < 3; k++) holes += `<path d="M${(x + w * (.25 + k * .25)).toFixed(0)} ${(y + 30).toFixed(0)}l7 9-7 9-7-9z" fill="#b5221b"/>`;
      holes += `<circle cx="${(x + w / 2).toFixed(0)}" cy="${(y + 58).toFixed(0)}" r="8" fill="#b5221b"/><path d="M${(x + w * .2).toFixed(0)} ${(y + 60).toFixed(0)}h6M${(x + w * .8 - 6).toFixed(0)} ${(y + 60).toFixed(0)}h6" stroke="#b5221b" stroke-width="5" stroke-linecap="round"/>`;
      let zig = '';
      const teeth = 6;
      for (let k = 0; k <= teeth; k++) zig += `L${(x + w - (w / teeth) * k).toFixed(0)} ${(y + h - (k % 2 ? 10 : 0)).toFixed(0)}`;
      s += `<g class="flag" style="transform-origin:${(x + w / 2).toFixed(0)}px ${y.toFixed(0)}px;--d:${(i % 5) * -.6}s"><path d="M${x.toFixed(0)} ${y.toFixed(0)}H${(x + w).toFixed(0)}V${(y + h).toFixed(0)}${zig}L${x.toFixed(0)} ${(y + h).toFixed(0)}Z" fill="${cols[i % cols.length]}"/>${holes}</g>`;
    }
    el.innerHTML = s + '</svg>';
  }

  /* Divide palabras en letras para animarlas */
  function splitChars(root = document) {
    $$('.chars', root).forEach(el => {
      if (el.dataset.split) return;
      const txt = el.textContent;
      el.dataset.split = '1';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<span class="clip">${[...txt].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</span>`;
      if (!el.parentElement.querySelector('.sr')) el.insertAdjacentHTML('afterend', `<span class="sr">${esc(txt)}</span>`);
    });
  }

  /* Ajusta las palabras gigantes al ancho de la pantalla */
  function fitAll() {
    $$('.ch-gap').forEach(g => g.style.setProperty('--gap', '0px'));
    $$('.hero-title .chars').forEach(c => { c.style.translate = ''; });
    const groups = {};
    // Primero todo a 100px, luego se mide todo junto y al final se escribe (así el navegador no recalcula a cada rato)
    const items = $$('.fit').map(el => ({ el, box: el.closest('[data-fit-box]') || el.parentElement, m: el.querySelector('.chars') || el }));
    items.forEach(it => it.el.style.setProperty('--fs', '100px'));
    items.forEach(it => { it.avail = (it.box.clientWidth || window.innerWidth) * parseFloat(it.el.dataset.fit || .9); it.w = it.m.offsetWidth || 1; });
    items.forEach(({ el, avail, w }) => {
      let fs = 100 * avail / w;
      const maxh = parseFloat(el.dataset.maxh || 0);
      if (maxh) fs = Math.min(fs, window.innerHeight * maxh);
      const g = el.dataset.group;
      if (g) { groups[g] = groups[g] || []; groups[g].push([el, fs]); }
      else el.style.setProperty('--fs', fs.toFixed(1) + 'px');
    });
    Object.values(groups).forEach(list => {
      const m = Math.min(...list.map(x => x[1]));
      list.forEach(([el]) => el.style.setProperty('--fs', m.toFixed(1) + 'px'));
    });
  }

  /* ---------------------------------------------------------------------
     CONTENIDO
     --------------------------------------------------------------------- */
  // Medidor de picante y ácido: cada chile (o gota) se llena uno por uno cuando aparece el sabor
  const meter = (label, n, ico) => `<div class="meter m-${ico}${n >= 4 ? ' hot' : ''}"><span>${label}</span><i role="img" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map(k => `<b class="mi" style="--k:${k}"><svg aria-hidden="true"><use href="#m-${ico}"/></svg>${k <= n ? `<svg class="mf" aria-hidden="true"><use href="#m-${ico}"/></svg>` : ''}</b>`).join('')}</i></div>`;

  function renderShow() {
    const stage = $('#show');
    stage.innerHTML = GOMITAS.map((g, i) => {
      const t = g.t;
      const sizes = g.o.map((o, k) => `<button type="button" class="size" role="radio" aria-checked="${k === 1}" data-k="${k}"><span><span class="sz-n">${esc(o[0])}</span><span class="sz-w">${esc(o[1])}</span></span><b>${fmt(o[2])}</b></button>`).join('');
      return `<article class="slide${i === 0 ? ' is-active' : ''}" data-i="${i}" style="--bg:${t.bg};--ink:${t.ink};--p1:${t.p1};--p2:${t.p2};--p3:${t.p3};--rib:${t.rib};--rib-o:${t.ribO}">
        <div class="pat" data-pattern="${21 + i * 11}"></div>
        <div class="slide-shade"></div>
        <p class="slide-num" aria-hidden="true">0${i + 1}<small>/0${GOMITAS.length}</small></p>
        <h2 class="slide-word"><span class="giant fit" data-fit=".92" data-maxh=".24"><span class="chars">${esc(g.word)}</span></span></h2>
        <div class="rib-wrap" data-ribbon="slide"></div>
        <div class="slide-bag" style="--ar:${TAZON[g.key].w} / ${TAZON[g.key].h}"><div class="bag-in"><img src="img/tazon-${g.key}-800.webp" srcset="img/tazon-${g.key}-800.webp 800w, img/tazon-${g.key}.webp 1100w" sizes="(max-width: 760px) 86vw, 46vw" alt="Tazón de ${esc(g.n.toLowerCase())} Chilito Bites" width="${TAZON[g.key].w}" height="${TAZON[g.key].h}" loading="lazy" style="--rot:${i % 2 ? 3 : -3}deg"></div></div>
        <div class="rib-wrap rib-front" data-ribbon-front></div>
        <div class="floaters" data-floaters="${g.key}"></div>
        <div class="slide-info">
          <p class="kicker"><span></span>${esc(g.n)}</p>
          <p class="slide-tag">${g.tag.replace('<br>', ' <br>')}</p>
          <p class="slide-desc">${esc(g.d)}</p>
          <div class="meters">${meter('Picante', g.picante, 'chili')}${meter('Ácido', g.acido, 'drop')}</div>
        </div>
        <div class="slide-buy" style="--n:${g.o.length}">
          <div class="sizes" role="radiogroup" aria-label="Tamaño de ${esc(g.n)}">${sizes}</div>
          <button class="btn" type="button" data-add-gomita="${i}">Agregar al pedido</button>
          <a class="quick" data-quick="${i}" href="#" target="_blank" rel="noopener noreferrer">Pedir ya</a>
        </div>
      </article>`;
    }).join('');

    $('#show-dots').innerHTML = GOMITAS.map((g, i) => `<button type="button" data-dot="${i}" aria-current="${i === 0}">${esc(g.word.charAt(0) + g.word.slice(1).toLowerCase())}</button>`).join('');

    const sel = GOMITAS.map(() => 1);
    const quick = i => {
      const g = GOMITAS[i], o = g.o[sel[i]];
      $(`[data-quick="${i}"]`).href = waLink(`¡Hola, Chilito Bites! 🌶️ Quiero ${g.n} (${o[0]} · ${o[1]}) — ${fmt(o[2])}`);
    };
    GOMITAS.forEach((_, i) => quick(i));
    stage.addEventListener('click', e => {
      const sz = e.target.closest('.size');
      if (sz) {
        const slide = sz.closest('.slide'), i = +slide.dataset.i;
        sel[i] = +sz.dataset.k;
        $$('.size', slide).forEach(b => b.setAttribute('aria-checked', b === sz));
        quick(i);
        return;
      }
      const add = e.target.closest('[data-add-gomita]');
      if (add) {
        const i = +add.dataset.addGomita, g = GOMITAS[i], o = g.o[sel[i]];
        addToCart(g.n, `${o[0]} · ${o[1]}`, o[2], add);
      }
    });
  }

  const IMG_DIM = {
    pulparindo: [900, 377], lucas: [180, 444], takis: [568, 588], 'paleta-mango': [449, 480], 'paleta-sandia': [451, 480], 'lucas-muecas': [174, 500],
    'paleta-miguelito': [384, 480], 'bombonbum-tajin': [285, 500], flechazo: [335, 470], 'gomas-mango': [640, 600], 'combo-sandia': [265, 420], 'combo-miguelito': [194, 420]
  };
  const imgSrc = n => `img/${n}.${n === 'gomas-mango' ? 'svg' : 'webp'}`; // Gomas mango es un dibujo mientras llega la foto propia
  function candyArt(d) {
    return `<img src="${imgSrc(d.img)}" alt="${esc(d.n)}" width="${IMG_DIM[d.img][0]}" height="${IMG_DIM[d.img][1]}" loading="lazy" decoding="async"${d.wide ? ' class="wide"' : ''}>`;
  }
  function renderDulces() {
    const r = rng(5);
    $('#dulces-track').innerHTML = DULCES.map((d, i) => `
      <div class="candy-w"><article class="candy" style="--r:${((r() - .5) * 7).toFixed(1)}deg">
        <div class="candy-art" style="--c:${d.c};--k:${d.k}">${candyArt(d)}</div>
        <h3>${esc(d.n)}</h3>
        <div class="candy-row"><span class="price">${fmt(d.p)}</span><button type="button" class="add" data-dulce="${i}">Agregar</button></div>
      </article></div>`).join('') + `<div class="candy-end"><span>¿Ya escogiste?</span><button type="button" class="btn gold" data-open-cart>Ver mi pedido</button></div>`;
    $('#dulces-track').addEventListener('click', e => {
      const b = e.target.closest('[data-dulce]');
      if (!b) return;
      const d = DULCES[+b.dataset.dulce];
      addToCart(d.n, 'Unidad', d.p, b);
    });
    // Safari no siempre nota las fotos que llegan deslizándose de lado: se cargan todas juntas un poco antes de la sección
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(en => {
        if (!en.some(x => x.isIntersecting)) return;
        io.disconnect();
        $$('#dulces-track img').forEach(im => { im.loading = 'eager'; });
      }, { rootMargin: '120% 0px' });
      io.observe($('#dulces'));
    }
  }

  function comboVisual(v) {
    // Cada pieza va en una cajita que la centra; la animación mueve solo lo de adentro
    const pos = (l, t, h, rot, z) => `class="it" style="left:${l}%;top:${t}%;height:${h}%;translate:-50% -50%;rotate:${rot}deg;z-index:${z}"`;
    const bowl = (k, l, t, h, rot, z = 1) => `<span ${pos(l, t, h, rot, z).replace('class="it"', 'class="it bw"')}><img class="it-in" src="img/tazon-${k}-800.webp" alt="" width="${TAZON[k].w}" height="${TAZON[k].h}" loading="lazy"></span>`;
    const img = (n, l, t, h, rot, z = 2) => `<span ${pos(l, t, h, rot, z)}><img class="it-in" src="img/${n}.webp" alt="" width="${IMG_DIM[n][0]}" height="${IMG_DIM[n][1]}" loading="lazy"></span>`;
    if (v === 'triple') return bowl('ahogadas', 30, 38, 36, -6) + bowl('empanizadas', 70, 38, 36, 6) + bowl('enchiladas', 50, 64, 42, 0, 2);
    if (v === 'doble') return bowl('ahogadas', 37, 38, 42, -5) + bowl('empanizadas', 62, 64, 42, 5, 2);
    if (v === 'mexicano') return bowl('enchiladas', 42, 56, 44, -4) + img('pulparindo', 66, 76, 24, -16, 3) + img('combo-sandia', 76, 38, 54, 10, 2);
    return bowl('enchiladas', 38, 60, 42, -4) + img('takis', 70, 64, 46, 8, 3) + img('bombonbum-tajin', 77, 29, 40, 14, 2) + img('combo-miguelito', 28, 27, 42, -20, 1);
  }
  // Lo que valdría el combo comprando cada cosa por separado (sale de los precios de arriba)
  const porSeparado = c => c.sep.reduce((t, [n, i]) => t + (i === undefined ? DULCES.find(x => x.n === n).p : GOMITAS.find(x => x.n === n).o[i][2]), 0);
  function renderCombos() {
    $('#combos-list').innerHTML = COMBOS.map((c, i) => `
      <article class="combo" style="--i:${i};--cc:${c.cc};--ct:${c.ct}">
        <div class="combo-visual" aria-hidden="true">${comboVisual(c.vis)}</div>
        <div class="combo-body">
          <p class="combo-num">Combo 0${i + 1}</p>
          <h3>${esc(c.n)}</h3>
          <ul>${c.it.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          ${porSeparado(c) > c.p ? `<p class="combo-ahorro"><b>Ahorras ${fmt(porSeparado(c) - c.p)}</b> <span>Por separado: ${fmt(porSeparado(c))}</span></p>` : ''}
          <div class="combo-foot"><span class="combo-price">${fmt(c.p)}</span><button class="btn" type="button" data-combo="${i}">Agregar al pedido</button></div>
        </div>
      </article>`).join('');
    $('#combos-list').addEventListener('click', e => {
      const b = e.target.closest('[data-combo]');
      if (!b) return;
      const c = COMBOS[+b.dataset.combo];
      addToCart(c.n, 'Combo', c.p, b);
    });
  }

  function renderBuilder() {
    const st = { tipo: 'enchilada', fruta: 0, size: 1, tops: new Set() };
    const draw = () => {
      const F = FRUTA[st.tipo];
      $('#b-desc').textContent = F.d;
      $('#b-fruta').innerHTML = FRUTAS.map((f, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === st.fruta}" data-f="${i}">${esc(f[0])}${f[1] ? `<small>+${fmt(f[1])}</small>` : ''}</button>`).join('');
      $('#b-size').innerHTML = F.o.map((o, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === st.size}" data-s="${i}">${esc(o[0])} · ${esc(o[1])}<small>${fmt(o[2])}</small></button>`).join('');
      $('#b-tops-wrap').hidden = !F.tops;
      if (F.tops) $('#b-tops').innerHTML = F.tops.map(t => `<button type="button" class="chip" aria-pressed="${st.tops.has(t)}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
      $('#b-total').textContent = fmt(F.o[st.size][2] + FRUTAS[st.fruta][1]);
      $$('#builder [data-tipo]').forEach(b => b.setAttribute('aria-selected', b.dataset.tipo === st.tipo));
    };
    $('#builder').addEventListener('click', e => {
      const t = e.target.closest('[data-tipo]'), f = e.target.closest('[data-f]'), s = e.target.closest('[data-s]'), tp = e.target.closest('[data-t]');
      if (t && t.dataset.tipo !== st.tipo) {
        st.tipo = t.dataset.tipo; st.tops.clear();
        const img = $('#fruit-img');
        const swap = () => { img.src = FRUTA[st.tipo].img; img.alt = FRUTA[st.tipo].n; };
        if (motion) gsap.timeline().to(img, { scale: .6, rotation: -14, opacity: 0, duration: .25, ease: 'power2.in', onComplete: swap }).to(img, { scale: 1, rotation: 0, opacity: 1, duration: .6, ease: 'back.out(2)' });
        else swap();
      }
      if (f) st.fruta = +f.dataset.f;
      if (s) st.size = +s.dataset.s;
      if (tp) { const v = tp.dataset.t; st.tops.has(v) ? st.tops.delete(v) : st.tops.add(v); }
      if (t || f || s || tp) conFoco($('#builder'), draw);
      if (t) remedir();
    });
    $('#b-add').addEventListener('click', e => {
      const F = FRUTA[st.tipo], o = F.o[st.size], fr = FRUTAS[st.fruta];
      let label = `${o[0]} · ${o[1]} · ${fr[0]}`;
      if (st.tops.size) label += ` · con ${[...st.tops].map(t => t === 'Tajín' ? t : t.toLowerCase()).join(', ')}`;
      addToCart(F.n, label, o[2] + fr[1], e.currentTarget);
    });
    draw();
  }

  /* ---------------------------------------------------------------------
     ARMA TU PAQUETE: un tazón grande que se va llenando con cada bolsa
     --------------------------------------------------------------------- */
  // Qué gomitas caen al tazón por cada bolsa: [figura, ancho, alto, colores]
  const PB_GUM = {
    nanos: ['g-bear', 27, 32, [['#9b5de5', '#ff4f9a'], ['#00b4d8', '#c6f36b'], ['#ff3d5a', '#ffd23f']]],
    tortugas: ['pb-turtle', 38, 30, [['#3fbf5a', '#ff7a2e'], ['#8ac926', '#ffb020']]],
    aros: ['g-ring', 31, 31, [['#ff3d5a', '#ffd23f'], ['#ff7a2e', '#ffe066'], ['#3fbf5a', '#c6f36b']]],
    tiburones: ['pb-shark', 48, 26, [['#1fa4e0', '#ffffff'], ['#4cc9f0', '#ffffff']]],
    grissly: ['g-worm', 58, 26, [['#3fbf5a', '#e8332a'], ['#e8332a', '#ffd23f']], .8],
    'gusanos-trululu': ['g-worm', 58, 26, [['#ffd23f', '#3fbf5a'], ['#ff7a2e', '#ffd23f']], .8],
    banderas: ['pb-strip', 50, 17, [['#e8332a', '#3fbf5a']]]
  };
  const PB_PER = 5;
  // Puestos dentro del tazón, del fondo hacia arriba; los últimos asoman como copete
  const PB_SLOTS = (() => {
    const rows = [[86, 50, 190, 6], [75, 38, 202, 6], [63, 32, 208, 7], [51, 46, 194, 6], [40, 70, 170, 5], [29, 92, 148, 3], [19, 106, 134, 2]];
    const r = rng(77), out = [];
    rows.forEach(([y, x0, x1, n]) => {
      const row = [];
      for (let k = 0; k < n; k++) row.push({ x: x0 + (x1 - x0) * (k / (n - 1)) + (r() - .5) * 10, y: y + (r() - .5) * 6, rot: (r() - .5) * (y < 45 ? 70 : 130) });
      for (let k = row.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [row[k], row[j]] = [row[j], row[k]]; }
      out.push(...row);
    });
    return out;
  })();
  const PB_BODY = 'M14 66A106 32 0 0 0 226 66C224 132 180 178 120 180C60 178 16 132 14 66Z';
  function bowlSVG() {
    const bandY = x => { const t = x / 240; return 124 + 64 * t * (1 - t); };
    const chilis = [44, 82, 120, 158, 196].map(x => {
      const y = bandY(x), a = (x - 120) * -.12;
      return `<use href="#m-chili" x="${x - 5}" y="${(y - 12).toFixed(1)}" width="10" height="24" transform="rotate(${(a + 20).toFixed(1)} ${x} ${y.toFixed(1)})"/>`;
    }).join('');
    return `<svg viewBox="0 0 240 190" overflow="visible" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="pb-clip"><path d="${PB_BODY}"/></clipPath>
        <linearGradient id="pb-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b0d09"/><stop offset="1" stop-color="#6b1a10"/></linearGradient>
        <linearGradient id="pb-sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
        <symbol id="pb-turtle" viewBox="0 0 60 48" overflow="visible">
          <ellipse cx="15" cy="39" rx="7" ry="5" style="fill:var(--b)"/><ellipse cx="41" cy="39" rx="7" ry="5" style="fill:var(--b)"/><ellipse cx="15" cy="11" rx="7" ry="5" style="fill:var(--b)"/><ellipse cx="41" cy="11" rx="7" ry="5" style="fill:var(--b)"/>
          <circle cx="52" cy="25" r="8.5" style="fill:var(--b)"/><circle cx="55" cy="22" r="1.8" fill="#1d0a07"/>
          <ellipse cx="28" cy="25" rx="20" ry="16" style="fill:var(--a)"/>
          <path d="M17 19q11-8 22 0M15 31q13 8 26 0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="21" cy="17" rx="6" ry="3" fill="#fff" opacity=".5"/>
        </symbol>
        <symbol id="pb-shark" viewBox="0 0 80 44" overflow="visible">
          <path d="M33 15L44 1L50 16Z" style="fill:var(--a)"/>
          <path d="M3 27C17 11 46 9 64 19L77 8L73 25L77 40L63 31C45 40 17 41 3 27Z" style="fill:var(--a)"/>
          <path d="M8 29C24 38 44 38 61 30C44 33 24 33 8 29Z" style="fill:var(--b)"/>
          <circle cx="16" cy="23" r="2.4" fill="#1d0a07"/>
          <path d="M14 18C24 13 38 13 48 16" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
        </symbol>
        <symbol id="pb-strip" viewBox="0 0 72 24" overflow="visible">
          <path d="M3 10Q36 2 69 10V18Q36 10 3 18Z" fill="#fff8ea"/>
          <path d="M3 10Q14 7.2 25 5.8V13.8Q14 15.2 3 18Z" style="fill:var(--b)"/>
          <path d="M47 5.8Q58 7.2 69 10V18Q58 15.2 47 13.8Z" style="fill:var(--a)"/>
          <path d="M8 10.4Q36 4.4 64 10.4" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>
        </symbol>
      </defs>
      <ellipse cx="120" cy="183" rx="84" ry="8" fill="#000" opacity=".35"/>
      <ellipse cx="120" cy="66" rx="106" ry="32" fill="url(#pb-in)"/>
      <path d="M14 66A106 32 0 0 1 226 66" fill="none" stroke="#e8c48c" stroke-width="7"/>
      <g class="pb-pile"></g>
      <g class="pb-drop"></g>
      <path d="${PB_BODY}" fill="#b5221b"/>
      <g clip-path="url(#pb-clip)">
        <path d="M0 113Q120 145 240 113V135Q120 167 0 135Z" fill="#fff1d6"/>
        <g fill="#b5221b" style="color:#b5221b">${chilis}</g>
        <path d="${PB_BODY}" fill="url(#pb-sh)"/>
      </g>
      <path d="M14 66A106 32 0 0 0 226 66" fill="none" stroke="#fff1d6" stroke-width="7" stroke-linecap="round"/>
      <path d="M31 102C38 126 53 148 74 162" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
      <g class="pb-fx" style="color:#f2d29b"></g>
    </svg>`;
  }

  function renderPaquete() {
    const order = []; // las bolsas que ya cayeron al tazón, en orden
    const gums = new Map(); // bolsa → sus gomitas dentro del tazón
    const NS = 'http://www.w3.org/2000/svg';
    $('#bags').innerHTML = PAQUETE.map((b, i) => `
      <button type="button" class="bag" aria-pressed="false" data-bag="${i}">
        <img src="img/${b.img}-s.webp" alt="" width="${b.w}" height="320" loading="lazy" decoding="async">
        <span>${esc(b.n)}<small>${esc(b.s)}</small></span>
      </button>`).join('');
    const bowl = $('#pbowl');
    bowl.innerHTML = bowlSVG();
    const svg = $('svg', bowl), pile = $('.pb-pile', svg), dropG = $('.pb-drop', svg), fx = $('.pb-fx', svg);

    // Sabor y tamaño: de ahí sale el precio (escoger unas gomitas u otras no lo cambia)
    const pk = { g: 0, o: 1 };
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    const sabor = g => cap(g.n.replace(/^Gomitas /, ''));
    const pkOpt = () => GOMITAS[pk.g].o[pk.o];
    const drawPk = () => {
      $('#pk-sabor').innerHTML = GOMITAS.map((g, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === pk.g}" data-pg="${i}">${esc(sabor(g))}</button>`).join('');
      $('#pk-size').innerHTML = GOMITAS[pk.g].o.map((o, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === pk.o}" data-po="${i}">${esc(o[1])}<small>${fmt(o[2])}</small></button>`).join('');
      $('#pouch-price').textContent = fmt(pkOpt()[2]);
    };
    $('.pk').addEventListener('click', e => {
      const b = e.target.closest('[data-pg], [data-po]');
      if (!b) return;
      const sel = b.dataset.pg ? '[data-pg="' + b.dataset.pg + '"]' : '[data-po="' + b.dataset.po + '"]';
      if (b.dataset.pg) pk.g = +b.dataset.pg; else pk.o = +b.dataset.po;
      drawPk(); draw(); $(sel).focus({ preventScroll: true });
    });
    const draw = () => {
      const names = PAQUETE.filter((_, i) => order.includes(i)).map(b => b.n);
      $('#pouch-n').textContent = names.length;
      $('#pouch-word').textContent = names.length === 1 ? 'gomita elegida' : 'gomitas elegidas';
      $('#pouch-list').textContent = names.length ? `${sabor(GOMITAS[pk.g])} · ${pkOpt()[1]} · ${names.join(', ')}` : 'Toca una bolsa y mira cómo cae al tazón.';
      $('#pouch-add').disabled = !names.length;
    };
    // Acomoda cada gomita en su puesto (las que van cayendo esperan a llegar)
    const slot = (b, k, j) => {
      const p = PB_SLOTS[k * PB_PER + j], G = PB_GUM[PAQUETE[b].img];
      return { x: p.x, y: p.y, rotation: p.rot * (G[1] / G[2] > 1.6 ? .4 : 1) };
    };
    const place = animate => order.forEach((b, k) => gums.get(b).forEach((g, j) => {
      if (g._flying) return;
      const p = slot(b, k, j);
      if (animate) gsap.to(g, { ...p, scale: 1, opacity: 1, duration: .55, ease: 'power2.inOut', overwrite: 'auto' });
      else gsap.set(g, { ...p, scale: 1, opacity: 1 });
    }));
    const makeGums = b => {
      const [sym, w, h, cols, sugar = 0] = PB_GUM[PAQUETE[b].img];
      const r = rng(b * 31 + 5);
      return Array.from({ length: PB_PER }, (_, j) => {
        const g = document.createElementNS(NS, 'g');
        const c = cols[j % cols.length], s = .9 + r() * .25;
        g.innerHTML = `<use href="#${sym}" x="${(-w * s / 2).toFixed(1)}" y="${(-h * s / 2).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" style="--a:${c[0]};--b:${c[1]};--chamoy:0;--speck:0;--sugar:${sugar}"/>`;
        pile.appendChild(g);
        return g;
      });
    };
    // Del dibujo del tazón a la pantalla
    const toScreen = (x, y) => { const m = svg.getScreenCTM(); return m ? { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, k: m.a } : null; };
    const BAG_W = 62;
    // La bolsa vuela desde su tarjeta hasta la boca del tazón
    const flyBag = (img, done) => {
      const a = img.getBoundingClientRect(), end = toScreen(120, 6);
      if (!end || !a.width) { done(); return; }
      const el = document.createElement('img');
      el.className = 'fly-bag'; el.alt = ''; el.src = img.currentSrc || img.src;
      el.style.width = a.width + 'px';
      document.body.appendChild(el);
      const ex = end.x - a.width / 2, ey = end.y - a.height / 2, peak = Math.min(a.top, ey) - 90;
      gsap.set(el, { x: a.left, y: a.top });
      gsap.timeline({ onComplete: () => { el.remove(); done(); } })
        .to(el, { x: ex, duration: .72, ease: 'power1.inOut' }, 0)
        .to(el, { y: peak, duration: .32, ease: 'power2.out' }, 0)
        .to(el, { y: ey, duration: .4, ease: 'power2.in' }, .32)
        .to(el, { scale: BAG_W * end.k / a.width, rotation: 340, duration: .72, ease: 'power1.in' }, 0);
    };
    // ...y se hunde adentro, detrás del borde del tazón
    const sink = (b, img) => {
      const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1, h = BAG_W * ratio;
      const g = document.createElementNS(NS, 'g');
      g.innerHTML = `<image href="img/${PAQUETE[b].img}-s.webp" x="${-BAG_W / 2}" y="${(-h / 2).toFixed(1)}" width="${BAG_W}" height="${h.toFixed(1)}"/>`;
      dropG.appendChild(g);
      gsap.fromTo(g, { x: 120, y: 6, rotation: -20 }, { y: 120 + h / 2, rotation: 14, duration: .5, ease: 'power2.in', onComplete: () => g.remove() });
    };
    const sparks = () => {
      for (let k = 0; k < 6; k++) {
        const g = document.createElementNS(NS, 'g');
        g.innerHTML = `<use href="#spark" x="-7" y="-7" width="14" height="14"/>`;
        fx.appendChild(g);
        const ang = -Math.PI * (.12 + .76 * k / 5) + (Math.random() - .5) * .3, d = 54 + Math.random() * 30;
        gsap.fromTo(g, { x: 120, y: 48, scale: .3, opacity: 1 }, { x: 120 + Math.cos(ang) * d * 1.3, y: 48 + Math.sin(ang) * d, scale: 1, rotation: 90, opacity: 0, duration: .7, ease: 'power2.out', onComplete: () => g.remove() });
      }
    };
    const land = (b, gs) => {
      if (gums.get(b) !== gs) return; // la quitaron mientras volaba
      const k = order.indexOf(b);
      gs.forEach((g, j) => {
        g._flying = false;
        const p = slot(b, k, j);
        gsap.set(g, { x: 120 + (j - 2) * 9, rotation: (j - 2) * 25, scale: .4, opacity: 1 });
        gsap.to(g, { x: p.x, rotation: p.rotation, scale: 1, duration: .6, ease: 'power1.out', delay: .06 + j * .05 });
        gsap.fromTo(g, { y: 6 }, { keyframes: [{ y: Math.min(p.y, 20) - 26, duration: .22, ease: 'power2.out' }, { y: p.y, duration: .5, ease: 'bounce.out' }], delay: .06 + j * .05 });
      });
      gsap.fromTo(bowl, { scaleX: 1.08, scaleY: .9, transformOrigin: '50% 100%' }, { scaleX: 1, scaleY: 1, duration: .8, ease: 'elastic.out(1, .4)', overwrite: true });
      sparks();
    };
    const add = (b, img) => {
      order.push(b);
      const gs = makeGums(b);
      gums.set(b, gs);
      if (!motion || !img) { place(false); return; }
      gs.forEach(g => { g._flying = true; gsap.set(g, { x: 120, y: 0, opacity: 0, scale: .3 }); });
      flyBag(img, () => { sink(b, img); land(b, gs); });
    };
    const remove = b => {
      const gs = gums.get(b);
      gums.delete(b);
      order.splice(order.indexOf(b), 1);
      if (!motion) { gs.forEach(g => g.remove()); place(false); return; }
      gs.forEach((g, j) => gsap.to(g, { y: '-=70', x: `+=${(j - 2) * 16}`, rotation: '+=140', scale: .4, opacity: 0, duration: .5, delay: j * .03, ease: 'power2.out', overwrite: true, onComplete: () => g.remove() }));
      place(true);
    };

    $('#bags').addEventListener('click', e => {
      const btn = e.target.closest('[data-bag]');
      if (!btn) return;
      const i = +btn.dataset.bag;
      if (order.includes(i)) remove(i); else add(i, $('img', btn));
      btn.setAttribute('aria-pressed', order.includes(i));
      draw();
    });
    $('#pouch-add').addEventListener('click', e => {
      const names = PAQUETE.filter((_, i) => order.includes(i)).map(b => b.n);
      if (!names.length) return;
      addToCart('Paquete armado', `${sabor(GOMITAS[pk.g])} · ${pkOpt()[1]} · ${names.join(', ')}`, pkOpt()[2], e.currentTarget);
      // el tazón se vacía: las gomitas saltan para el pedido
      const all = order.flatMap(b => gums.get(b));
      order.length = 0; gums.clear();
      if (motion) all.forEach((g, j) => gsap.to(g, { y: '-=90', x: `+=${(Math.random() - .5) * 60}`, rotation: '+=200', scale: .3, opacity: 0, duration: .55, delay: j * .012, ease: 'power2.in', overwrite: true, onComplete: () => g.remove() }));
      else all.forEach(g => g.remove());
      $$('#bags .bag').forEach(b => b.setAttribute('aria-pressed', 'false'));
      draw();
    });
    drawPk(); draw();

    $('#adds').innerHTML = ADICIONES.map((a, i) => `
      <article class="addon" data-addon="${i}">
        <div class="addon-top">
          <span class="addon-ico" style="--c:${a.c}">${a.img ? `<img src="img/${a.img}.webp" alt="" width="${a.iw}" height="${a.ih}" loading="lazy" decoding="async">` : `<svg viewBox="${a.ico === 'tamarindo' ? '0 0 100 60' : '0 0 60 100'}" style="--a:${a.a || '#7a1420'}"><use href="#${a.ico}"/></svg>`}</span>
          <h4>${esc(a.n)}</h4>
        </div>
        <div class="chips" role="radiogroup" aria-label="Tamaño de ${esc(a.n)}">${a.o.map((o, k) => `<button type="button" class="chip" role="radio" aria-checked="${k === 0}" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>
        <div class="addon-foot"><span class="price" data-price>${fmt(a.o[0][1])}</span><button type="button" class="add" data-add-addon>Agregar</button></div>
      </article>`).join('');
    $('#adds').addEventListener('click', e => {
      const card = e.target.closest('[data-addon]');
      if (!card) return;
      const a = ADICIONES[+card.dataset.addon];
      const chip = e.target.closest('[data-k]');
      if (chip) {
        $$('[data-k]', card).forEach(c => c.setAttribute('aria-checked', c === chip));
        $('[data-price]', card).textContent = fmt(a.o[+chip.dataset.k][1]);
      }
      const add = e.target.closest('[data-add-addon]');
      if (add) {
        const k = +($('[aria-checked="true"]', card)?.dataset.k || 0);
        addToCart(a.n, a.o[k][0], a.o[k][1], add);
      }
    });
    draw();
  }

  // Una sección cambió de alto: lo de abajo se corre lo mismo que creció o se encogió la página.
  // Así no hay que volver a medirlo todo (en un celular lento eso traba el toque casi 2 segundos).
  let remT;
  const cambian = ['#antojos', '#carta', '#preguntas'].map(q => ({ el: $(q), h: 0 })); // las que pueden crecer o encogerse
  const anotarAltos = () => cambian.forEach(c => { c.h = c.el.offsetHeight; });
  if (hasGsap) ScrollTrigger.addEventListener('refresh', anotarAltos);
  function remedir() {
    if (!hasGsap || !motion) return;
    clearTimeout(remT);
    remT = setTimeout(() => {
      const max = doc.scrollHeight - window.innerHeight, ts = ScrollTrigger.getAll();
      cambian.forEach(c => {
        const d = c.el.offsetHeight - c.h;
        if (!d || !c.h) return;
        c.h += d;
        ts.forEach(t => {
          if (!t.vars.trigger) return;
          if (c.el.contains(t.trigger)) t.setPositions(t.start, t.end + d);
          else if (c.el.compareDocumentPosition(t.trigger) & Node.DOCUMENT_POSITION_FOLLOWING) t.setPositions(t.start + d, t.end + d);
        });
      });
      ts.forEach(t => { if (!t.vars.trigger) t.setPositions(t.start, max); }); // las que van de principio a fin de la página
    }, 480);
  }

  function bindFaq() {
    $$('.faq-item').forEach(d => d.addEventListener('toggle', () => remedir()));
  }

  function renderCarta() {
    const cats = [
      { c: 'Gomitas picantes', items: GOMITAS.map(g => ({ n: g.n, d: g.d, o: g.o.map(o => [`${o[0]} · ${o[1]}`, o[2]]) })) },
      { c: 'Combos', items: COMBOS.map(c => ({ n: c.n, d: c.it.join(', ') + '.', a: porSeparado(c) - c.p, o: [['Combo', c.p]] })) },
      { c: 'Dulces mexicanos', items: DULCES.map(d => ({ n: d.n, o: [['Unidad', d.p]] })) },
      { c: 'Antojos', link: '#antojos', items: Object.values(FRUTA).map(f => ({ n: f.n, d: f.d + ' Fruta: mango, piña, fresa o uva (+' + fmt(2000) + ').', o: f.o.map(o => [`${o[0]} · ${o[1]}`, o[2]]), link: '#antojos' })) },
      { c: 'Arma tu paquete', items: [{ n: 'Paquete armado', d: `Escoge el sabor, el tamaño y tus gomitas: ${PAQUETE.map(p => p.n).join(', ')}. Todas valen lo mismo, como lo armes.`, o: [0, 1, 2].map(i => [`${GOMITAS[0].o[i][1]} · desde`, Math.min(...GOMITAS.map(g => g.o[i][2]))]), link: '#paquete' }] },
      { c: 'Adiciones', items: ADICIONES.map(a => ({ n: a.n, d: 'Para tus gomitas y frutas.', o: a.o })) }
    ];
    let cat = 'Todas';
    const draw = () => {
      $('#carta-chips').innerHTML = ['Todas', ...cats.map(c => c.c)].map(c => `<button type="button" class="chip" aria-pressed="${c === cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
      $('#carta-list').innerHTML = cats.filter(c => cat === 'Todas' || c.c === cat).map(c => `
        <div class="cat-block"><h3>${esc(c.c)}</h3>
          ${c.items.map(it => `<div class="item">
            <p class="item-name">${esc(it.n)}</p>${it.d ? `<p class="item-desc">${esc(it.d)}</p>` : ''}${it.a > 0 ? `<p class="item-ahorro">Ahorras ${fmt(it.a)}</p>` : ''}
            <div class="item-opts">${it.o.map(o => `<div class="opt"><span class="opt-label">${esc(o[0])}</span><span class="opt-dots"></span>${o[1] ? `<span class="opt-price">${fmt(o[1])}</span>` : ''}${it.link ? `<a class="mini" href="${it.link}" aria-label="Armar ${esc(it.n)}">→</a>` : `<button type="button" class="mini" aria-label="Agregar ${esc(it.n)} ${esc(o[0])}" data-cn="${esc(it.n)}" data-co="${esc(o[0])}" data-cp="${o[1]}">+</button>`}</div>`).join('')}</div>
          </div>`).join('')}
        </div>`).join('');
    };
    $('#carta').addEventListener('click', e => {
      const c = e.target.closest('[data-cat]');
      if (c) { cat = c.dataset.cat; conFoco($('#carta'), draw); remedir(); return; }
      const b = e.target.closest('[data-cn]');
      if (b) addToCart(b.dataset.cn, b.dataset.co, +b.dataset.cp, b);
    });
    draw();
  }

  /* ---------------------------------------------------------------------
     PEDIDO (carrito) → WhatsApp
     --------------------------------------------------------------------- */
  // Precio de hoy según el menú. null: ya no está en el menú. undefined: no se puede saber (paquetes viejos)
  function precioHoy(n, o) {
    const op = (xs, nombre) => { const x = xs.find(v => nombre(v) === o); return x ? x[x.length - 1] : null; };
    const g = GOMITAS.find(x => x.n === n); if (g) return op(g.o, v => `${v[0]} · ${v[1]}`);
    const a = ADICIONES.find(x => x.n === n); if (a) return op(a.o, v => v[0]);
    const d = DULCES.find(x => x.n === n) || COMBOS.find(x => x.n === n); if (d) return d.p;
    const p = String(o).split(' · ');
    const F = Object.values(FRUTA).find(x => x.n === n);
    if (F) { const t = F.o.find(v => v[0] === p[0] && v[1] === p[1]), fr = FRUTAS.find(v => v[0] === p[2]); return t && fr ? t[2] + fr[1] : null; }
    if (n === 'Paquete armado') { const s = GOMITAS.find(x => x.n.toLowerCase() === 'gomitas ' + p[0].toLowerCase()), t = s && s.o.find(v => v[1] === p[1]); return t ? t[2] : undefined; }
    return null;
  }

  const KEY = 'chilito-pedido-v1', KEY_NOTA = 'chilito-nota-v1';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => x && x.n && x.q > 0 && x.n !== 'Paleta elote'); } catch (e) { cart = []; }
  cart.forEach(x => { if (x.n === 'Tamarindo') { x.n = 'Tamarindo en polvo'; x.k = `${x.n}|${x.o}`; } }); // pedidos guardados con el nombre anterior
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* sin almacenamiento */ } };
  const saveNote = () => { try { const v = $('#cart-note').value; if (v.trim()) localStorage.setItem(KEY_NOTA, v); else localStorage.removeItem(KEY_NOTA); } catch (e) { /* sin almacenamiento */ } };
  // Un pedido guardado hace días se cobra con los precios de hoy
  let avisoPrecios = '';
  (() => {
    let cambio = false; const fuera = [];
    cart = cart.filter(x => {
      const p = precioHoy(x.n, x.o);
      if (p === null) { fuera.push(x.n); return false; }
      if (p !== undefined && p !== x.p) { x.p = p; cambio = true; }
      return true;
    });
    if (fuera.length) avisoPrecios = `Ya no está en el menú: ${[...new Set(fuera)].join(', ')}`;
    else if (cambio) avisoPrecios = 'Actualizamos los precios de tu pedido';
    if (avisoPrecios) save();
  })();

  function addToCart(n, o, p, srcEl) {
    const k = `${n}|${o}`;
    const it = cart.find(x => x.k === k);
    if (it) it.q += 1; else cart.push({ k, n, o, p, q: 1 });
    save(); drawCart();
    toast(`Agregado: ${n}`);
    if (srcEl) {
      srcEl.classList.add('is-done');
      clearTimeout(srcEl._t); srcEl._t = setTimeout(() => srcEl.classList.remove('is-done'), 1300);
      const fab = $('.fab');
      const target = fab.classList.contains('is-shown') && getComputedStyle(fab).display !== 'none' ? $('.fab-ico') : $('.nav-cart');
      fly(srcEl, target, `<svg viewBox="0 0 100 120" style="--a:${GUM[cart.length % GUM.length][0]};--b:${GUM[cart.length % GUM.length][1]}"><use href="#g-bear"/></svg>`, () => {
        [$('.fab'), $('.nav-cart')].forEach(f => { f.classList.remove('bump'); void f.offsetWidth; f.classList.add('bump'); });
      });
    }
  }

  const pedidoLineas = () => cart.map(x => `• ${x.q} × ${x.n}${x.o && x.o !== 'Unidad' && x.o !== 'Combo' ? ` (${x.o})` : ''} — ${x.p ? fmt(x.p * x.q) : 'precio por confirmar'}`);
  // Entrega: a domicilio o recoger. Se guarda con el pedido
  const KEY_ENT = 'chilito-entrega-v1';
  let entrega = 'domicilio';
  try { if (localStorage.getItem(KEY_ENT) === 'recoger') entrega = 'recoger'; } catch (e) { /* sin almacenamiento */ }
  let sinDir = false; // ya se avisó que falta la dirección
  function faltaDireccion() {
    if (entrega !== 'domicilio' || sinDir || $('#cart-note').value.trim()) return false;
    sinDir = true;
    $('#note-falta').textContent = 'Escribe tu dirección para llevarte el pedido. Si prefieres darla por WhatsApp, toca otra vez "Enviar pedido".';
    const n = $('#cart-note'); n.focus({ preventScroll: true }); $('#note-falta').scrollIntoView({ block: 'nearest', behavior: motion ? 'smooth' : 'auto' });
    return true;
  }
  const totalPedido = () => cart.reduce((s, x) => s + x.p * x.q, 0);
  const envioGratis = () => totalPedido() > ENTREGA.gratis;
  const rango = () => `${fmt(ENTREGA.min)} a ${fmt(ENTREGA.max)}`;
  const entregaTexto = () => entrega === 'recoger' ? `Lo recojo en ${ENTREGA.dir}`
    : envioGratis() ? 'A domicilio, gratis por el valor de la compra' : `A domicilio (de ${rango()}, según la distancia)`;
  function drawEntrega() {
    const total = totalPedido(), gratis = envioGratis(), falta = ENTREGA.gratis - total;
    $('#cart-ent').hidden = $('#cart-ship').hidden = !cart.length;
    const casa = entrega === 'domicilio';
    $$('[name=entrega]').forEach(b => { b.checked = b.value === entrega; });
    $('#ent-precio').textContent = gratis ? '¡Gratis!' : rango();
    const env = $('.env'); env.hidden = !casa; env.classList.toggle('is-gratis', gratis);
    const t = gratis ? '¡Tu domicilio va gratis! 🎉' : falta > 0 ? `Te faltan <b>${fmt(falta)}</b> para pasar de ${fmt(ENTREGA.gratis)} y tener domicilio gratis` : 'Agrega un antojito más y el domicilio te sale gratis';
    if ($('#env-text').innerHTML !== t) $('#env-text').innerHTML = t;
    // Si falta poco, se sugieren los productos más baratos que alcanzan a pasar el valor
    const sug = casa && !gratis && cart.length && falta <= 20000 ? [
      ...DULCES.map(x => [x.n, 'Unidad', x.p]), ...ADICIONES.map(x => [x.n, x.o[0][0], x.o[0][1]]), ...COMBOS.map(x => [x.n, 'Combo', x.p]), ...GOMITAS.flatMap(g => g.o.map(o => [g.n, `${o[0]} · ${o[1]}`, o[2]]))
    ].filter(x => x[2] > falta).sort((a, b) => a[2] - b[2]).slice(0, 3) : [];
    const sh = sug.map(([n, o, p]) => `<button type="button" data-sn="${esc(n)}" data-so="${esc(o)}" data-sp="${p}">+ ${o === 'Combo' ? 'Combo ' : ''}${esc(n)}${o === 'Unidad' || o === 'Combo' ? '' : ` ${esc(o.split(' · ').pop())}`} <b>${fmt(p)}</b></button>`).join('');
    if ($('#env-sug').innerHTML !== sh) $('#env-sug').innerHTML = sh;
    $('#env-i').style.transform = `scaleX(${gratis ? 1 : Math.min(.97, total / ENTREGA.gratis).toFixed(3)})`;
    const paga = `Pagas al recibir: ${PAGOS.replace('Bre-B', '<span class="nb">Bre-B</span>')}.`;
    const h = estadoHoy();
    const cerrado = '<b>Ahora estamos cerrados.</b>', desde = `desde ${h.cuando.replace('p. m.', 'p.&nbsp;m.')}`; // "cuando" ya termina en punto: 2:00 p. m.
    $('#ent-dir').innerHTML = casa
      ? `${h.open ? 'Llega en unos 30 minutos.' : `${cerrado} Déjanos tu pedido y lo llevamos ${desde}`} ${paga}`
      : h.open ? `Te esperamos en <b>${ENTREGA.dir}</b>, de 2:00&nbsp;p.&nbsp;m. a 7:00&nbsp;p.&nbsp;m. ${paga}`
        : `${cerrado} Déjanos tu pedido y recógelo en <b>${ENTREGA.dir}</b>, ${desde} ${paga}`;
    $('#note-label').innerHTML = casa ? '¿A dónde lo llevamos? <small>¿Otro día u hora? Escríbelo aquí</small>' : 'Nota para tu pedido <small>(opcional)</small>';
    $('#cart-note').placeholder = casa ? 'Tu nombre, barrio y dirección' : 'Ej.: tu nombre, qué día y a qué hora pasas';
    $('#cart-ship').innerHTML = !casa ? 'Lo recoges en Pandiaco. Pagas al recibir.' : gratis ? '<b>Domicilio gratis.</b> Pagas al recibir.' : `+ domicilio, de <b>${rango()}</b>. Pagas al recibir.`;
  }

  function message() {
    const lines = pedidoLineas();
    const total = cart.reduce((s, x) => s + x.p * x.q, 0);
    const pend = cart.some(x => !x.p);
    const note = ($('#cart-note').value || '').trim();
    let m = `¡Hola, Chilito Bites! 🌶️ Quiero hacer este pedido:\n\n${lines.join('\n')}\n\nTotal: ${fmt(total)}${pend ? ' + lo que esté por confirmar' : ''}\nEntrega: ${entregaTexto()}`;
    if (note) m += `\n\n${entrega === 'domicilio' ? 'Dirección y nota' : 'Nota'}: ${note}`;
    return m;
  }

  function drawCart() {
    const count = cart.reduce((s, x) => s + x.q, 0);
    const total = cart.reduce((s, x) => s + x.p * x.q, 0);
    $$('[data-cart-count]').forEach(el => { el.textContent = count; });
    $$('[data-cart-total]').forEach(el => { el.textContent = fmt(total); });
    $('#cart-total').textContent = fmt(total);
    $('#cart-hint').hidden = !cart.some(x => !x.p);
    $('#cart-empty').hidden = cart.length > 0;
    $('#cart-list').innerHTML = cart.map((x, i) => `
      <li class="ci">
        <div><p class="ci-name">${esc(x.n)}</p>${x.o ? `<p class="ci-opt">${esc(x.o)}</p>` : ''}</div>
        <span class="ci-price">${x.p ? fmt(x.p * x.q) : 'Por confirmar'}</span>
        <div class="ci-ctrl">
          <div class="qty"><button type="button" data-dec="${i}" aria-label="Quitar uno: ${esc(x.n)}${x.o ? ', ' + esc(x.o) : ''}">−</button><span>${x.q}</span><button type="button" data-inc="${i}" aria-label="Agregar uno: ${esc(x.n)}${x.o ? ', ' + esc(x.o) : ''}">+</button></div>
          <button type="button" class="ci-del" data-del="${i}" aria-label="Quitar ${esc(x.n)}${x.o ? ', ' + esc(x.o) : ''}">Quitar</button>
        </div>
      </li>`).join('');
    const send = $('#cart-send');
    send.href = cart.length ? waLink(message()) : waLink('');
    send.setAttribute('aria-disabled', cart.length ? 'false' : 'true');
    $('#cart-clear').hidden = !cart.length;
    $('#cart-share').hidden = !cart.length;
    drawEntrega();
    if (count) $('.fab').classList.add('is-shown');
  }

  let cartFrom = null;
  function openCart() {
    cartFrom = document.activeElement; sinDir = false; $('#note-falta').textContent = ''; drawEntrega();
    if (motion) gsap.killTweensOf(['#cart', '#cart-veil']); // si se estaba cerrando, que ese cierre no lo esconda
    $('#cart-veil').hidden = false; $('#cart').hidden = false;
    document.body.classList.add('no-scroll');
    if (lenis) lenis.stop();
    if (motion) {
      gsap.fromTo('#cart', { xPercent: 100 }, { xPercent: 0, duration: .5, ease: 'expo.out' });
      gsap.fromTo('#cart-veil', { opacity: 0 }, { opacity: 1, duration: .3 });
    }
    setTimeout(() => $('#cart-close').focus(), 60);
  }
  function closeCart() {
    const done = () => {
      $('#cart-veil').hidden = true; $('#cart').hidden = true; document.body.classList.remove('no-scroll'); if (lenis) lenis.start();
      if (cartFrom && document.contains(cartFrom) && cartFrom.offsetParent) cartFrom.focus({ preventScroll: true });
    };
    if (motion) {
      gsap.to('#cart', { xPercent: 100, duration: .35, ease: 'power2.in', onComplete: done });
      gsap.to('#cart-veil', { opacity: 0, duration: .3 });
    } else done();
  }
  function bindCart() {
    document.addEventListener('click', e => {
      if (e.target.closest('[data-open-cart]')) { e.preventDefault(); openCart(); }
    });
    $('#cart-close').addEventListener('click', closeCart);
    $('#env-sug').addEventListener('click', e => {
      const b = e.target.closest('[data-sn]'); if (!b) return;
      addToCart(b.dataset.sn, b.dataset.so, +b.dataset.sp); $('[name=entrega]:checked').focus({ preventScroll: true });
    });
    $('.ent-op').addEventListener('change', e => {
      entrega = e.target.value; $('#note-falta').textContent = '';
      try { localStorage.setItem(KEY_ENT, entrega); } catch (err) { /* sin almacenamiento */ }
      drawCart();
    });
    $('#cart-veil').addEventListener('click', closeCart);
    document.addEventListener('keydown', e => {
      if (!$('#share').hidden) { shareKeys(e); return; }
      if ($('#cart').hidden) return;
      if (e.key === 'Escape') closeCart();
      // Con el pedido abierto, el tabulador da vueltas solo dentro del pedido
      if (e.key === 'Tab') {
        const f = $$('#cart a[href], #cart button, #cart input:checked, #cart textarea, #toast button').filter(el => !el.disabled && el.offsetParent && el.getAttribute('aria-disabled') !== 'true');
        if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    $('#cart-list').addEventListener('click', e => {
      const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), del = e.target.closest('[data-del]');
      if (inc) cart[+inc.dataset.inc].q++;
      if (dec) { const x = cart[+dec.dataset.dec]; x.q--; if (x.q <= 0) cart.splice(+dec.dataset.dec, 1); }
      if (del) cart.splice(+del.dataset.del, 1);
      if (!(inc || dec || del)) return;
      const n = $$('#cart-list li').length;
      save(); conFoco($('#cart-list'), drawCart);
      if (cart.length < n) { // se fue una línea: el teclado pasa a la siguiente, o a "cerrar" si ya no queda nada
        const i = Math.min(+(dec || del).dataset[dec ? 'dec' : 'del'], cart.length - 1);
        ($(`#cart-list [data-del="${i}"]`) || $('#cart-close')).focus({ preventScroll: true });
      }
    });
    try { $('#cart-note').value = cart.length ? localStorage.getItem(KEY_NOTA) || '' : ''; } catch (e) { /* sin almacenamiento */ }
    $('#cart-note').addEventListener('input', () => { $('#note-falta').textContent = ''; saveNote(); $('#cart-send').href = cart.length ? waLink(message()) : waLink(''); });
    $('#cart-clear').addEventListener('click', () => {
      const antes = cart, nota = $('#cart-note').value;
      cart = []; $('#cart-note').value = ''; save(); saveNote(); drawCart(); $('#cart-close').focus();
      toast('Vaciaste tu pedido', 'Deshacer', () => {
        cart = [...antes, ...cart.filter(x => !antes.some(y => y.k === x.k))];
        if (!$('#cart-note').value) $('#cart-note').value = nota;
        save(); saveNote(); drawCart(); if (!$('#cart').hidden) $('#cart-close').focus();
      });
    });
    bindShare();
    drawCart();
    if (avisoPrecios) setTimeout(() => toast(avisoPrecios, '', null, 5000), 2600);
    try {
      const st = JSON.parse(sessionStorage.getItem(ENVIO) || 'null');
      if (st && st.reopen && cart.length && st.sig === cartSig()) {
        st.reopen = false; sessionStorage.setItem(ENVIO, JSON.stringify(st));
        setTimeout(() => { openCart(); openShare('wa'); }, 700);
      }
    } catch (e) { /* sin almacenamiento */ }
  }

  /* ---------------------------------------------------------------------
     COMPARTIR MI PEDIDO: una imagen bonita del pedido, tamaño historia
     --------------------------------------------------------------------- */
  const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  const CH_BODY = 'M26 15C35 16 38 25 35 34C32 43 22 48 9 47C5 47 4 44 7 42C16 38 19 31 18 24C17 17 20 14 26 15Z';
  const CH_CAP = 'M16 18C18 11 32 10 36 18C32 15 29 19 26 16C23 19 20 15 16 18Z';
  function rrect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  const clip = (c, t, max) => {
    t = String(t);
    if (c.measureText(t).width <= max) return t;
    while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t.trimEnd() + '…';
  };
  // Fondo rojo con chiles (y nieve en Navidad), común a las dos fotos
  function paintBg(c, W, H, seed) {
    c.fillStyle = '#b5221b'; c.fillRect(0, 0, W, H);
    const glow = c.createRadialGradient(W / 2, H * .4, 80, W / 2, H * .4, Math.max(W, H) * .6);
    glow.addColorStop(0, 'rgba(216,64,42,.85)'); glow.addColorStop(1, 'rgba(143,24,18,0)');
    c.fillStyle = glow; c.fillRect(0, 0, W, H);
    const body = new Path2D(CH_BODY), cap = new Path2D(CH_CAP), r = rng(seed);
    c.fillStyle = 'rgba(122,18,12,.45)';
    for (let k = 0, n = Math.round(W * H / 49000); k < n; k++) {
      c.save(); c.translate(r() * W, r() * H); c.rotate(r() * Math.PI * 2); const s = 1.6 + r() * 2.6; c.scale(s, s); c.translate(-20, -25); c.fill(body); c.fill(cap); c.restore();
    }
    if (XMAS) {
      c.fillStyle = 'rgba(255,247,234,.55)';
      for (let k = 0, n = Math.round(W * H / 30000); k < n; k++) { c.beginPath(); c.arc(r() * W, r() * H, 2 + r() * 5, 0, Math.PI * 2); c.fill(); }
    }
  }
  async function loadArt() {
    if (document.fonts && document.fonts.load) await Promise.all(['400 100px Anton', '600 40px Fredoka', '700 40px Fredoka', '600 30px Nunito', '700 30px Nunito'].map(f => document.fonts.load(f).catch(() => null)));
    const g = GOMITAS.find(x => cart.some(it => it.n === x.n));
    const heroSrc = g ? `img/tazon-${g.key}-800.webp` : cart.some(it => /fruta/i.test(it.n)) ? 'img/fruta-enchilada.webp' : 'img/tazon-enchiladas-800.webp';
    const [logo, hero] = await Promise.all([loadImg('img/logo.webp').catch(() => null), loadImg(heroSrc).catch(() => null)]);
    return { logo, hero };
  }
  const blobOf = (cv, type, q) => new Promise(ok => cv.toBlob(ok, type, q));
  const wrapText = (c, t, max, maxLines) => {
    const lines = [];
    String(t).split(/\n+/).forEach(par => {
      let cur = '';
      par.split(/\s+/).filter(Boolean).forEach(w => {
        const test = cur ? cur + ' ' + w : w;
        if (c.measureText(test).width <= max || !cur) cur = test; else { lines.push(cur); cur = w; }
      });
      if (cur) lines.push(cur);
    });
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] += '…'; }
    return lines.map(l => clip(c, l, max));
  };
  // Un código corto para que Chilito Bites ubique el pedido (día, mes, hora y minuto en Pasto)
  function orderCode() {
    try {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Bogota', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const g = t => (p.find(x => x.type === t) || {}).value || '00';
      return `CB-${g('day')}${g('month')}-${g('hour')}${g('minute')}`;
    } catch (e) { return 'CB-' + Date.now().toString().slice(-6); }
  }

  // Filas del pedido dentro de la tarjeta (las dos fotos las dibujan igual)
  const optFont = '600 28px Nunito, sans-serif', LH = 35;
  const optMax = (it, w) => w - 142 - (it.p ? 240 : 200) - 40;
  // En la foto para WhatsApp la opción se escribe completa (varias líneas); en la de historias, en una sola
  function optLines(c, it, w, full) {
    if (!it.o || it.o === 'Unidad') return [];
    c.font = optFont;
    return full ? wrapText(c, it.o, optMax(it, w), 5) : [clip(c, it.o, optMax(it, w))];
  }
  const rowHeights = (c, rows, w, ROW, full) => rows.map(it => ROW + Math.max(0, optLines(c, it, w, full).length - 1) * LH);
  function drawRows(c, rows, more, x0, w, y0, ROW, nRows, full = false) {
    const hs = rowHeights(c, rows, w, ROW, full);
    let yy = y0;
    const RED = '#b5221b', CREAM = '#fff1d6', BROWN = '#2b0d09';
    const dash = yy => { c.save(); c.setLineDash([12, 12]); c.strokeStyle = 'rgba(43,13,9,.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 50, yy); c.lineTo(x0 + w - 50, yy); c.stroke(); c.restore(); };
    c.textBaseline = 'alphabetic';
    rows.forEach((it, k) => {
      c.fillStyle = RED; c.beginPath(); c.arc(x0 + 88, yy + 30, 34, 0, Math.PI * 2); c.fill();
      c.fillStyle = CREAM; c.textAlign = 'center'; c.font = '400 34px Anton, Impact, sans-serif'; c.fillText(`${it.q}×`, x0 + 88, yy + 43);
      c.textAlign = 'right';
      if (it.p) { c.fillStyle = '#8f1812'; c.font = '400 48px Anton, Impact, sans-serif'; c.fillText(fmt(it.p * it.q), x0 + w - 56, yy + 46); }
      else { c.fillStyle = 'rgba(43,13,9,.6)'; c.font = '600 28px Fredoka, sans-serif'; c.fillText('Por confirmar', x0 + w - 56, yy + 42); }
      const nx = x0 + 142, nmax = optMax(it, w);
      c.textAlign = 'left'; c.fillStyle = BROWN; c.font = '700 40px Fredoka, sans-serif';
      c.fillText(clip(c, it.n, nmax), nx, yy + 30);
      const ls = optLines(c, it, w, full);
      c.fillStyle = 'rgba(43,13,9,.62)'; c.font = optFont;
      ls.forEach((l, i) => c.fillText(l, nx, yy + 70 + i * LH));
      yy += hs[k];
      if (k < nRows - 1) dash(yy - 12);
    });
    if (more) {
      c.textAlign = 'left'; c.fillStyle = BROWN; c.font = '700 38px Fredoka, sans-serif';
      c.fillText(`+ ${more} productos más${full ? ' (van en el mensaje)' : ''}`, x0 + 142, yy + 44);
    }
    return dash;
  }
  function drawTotal(c, x0, w, ty, dash) {
    const total = cart.reduce((s, x) => s + x.p * x.q, 0), pend = cart.some(x => !x.p);
    c.fillStyle = '#b5221b';
    c.beginPath(); c.arc(x0, ty, 26, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x0 + w, ty, 26, 0, Math.PI * 2); c.fill();
    dash(ty);
    c.textAlign = 'left'; c.fillStyle = '#2b0d09'; c.font = '400 56px Anton, Impact, sans-serif'; c.fillText('TOTAL', x0 + 56, ty + 104);
    c.textAlign = 'right'; c.fillStyle = '#b5221b'; c.font = '400 100px Anton, Impact, sans-serif'; c.fillText(fmt(total), x0 + w - 56, ty + 112);
    if (pend) { c.fillStyle = 'rgba(43,13,9,.6)'; c.font = '600 28px Fredoka, sans-serif'; c.fillText('+ lo que esté por confirmar', x0 + w - 56, ty + 152); }
  }

  // Foto para historias (sin la nota del pedido, que puede tener datos personales)
  async function orderImage() {
    const W = 1080, H = 1920, RED = '#b5221b', CREAM = '#fff1d6', GOLD = '#f2d29b';
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const { logo, hero } = await loadArt();
    paintBg(c, W, H, 2027);
    const body = new Path2D(CH_BODY), cap = new Path2D(CH_CAP);

    const MAXR = 4;
    let rows = cart.slice(), more = 0;
    if (rows.length > MAXR) { more = rows.length - (MAXR - 1); rows = rows.slice(0, MAXR - 1); }
    const pend = cart.some(x => !x.p);
    const ROW = 98, nRows = rows.length + (more ? 1 : 0);
    const cardH = 96 + nRows * ROW + 26 + (pend ? 176 : 148);
    const cardBottom = 1560, cardTop = cardBottom - cardH, CX = 84, CW = W - 168;

    if (logo) {
      const lh = 170, lw = lh * logo.width / logo.height;
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
      c.drawImage(logo, (W - lw) / 2, 150, lw, lh); c.restore();
    }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.save(); c.translate(W / 2, 500); c.rotate(-.035);
    c.font = '400 200px Anton, Impact, sans-serif';
    c.fillStyle = '#4a0f09'; c.fillText('MI PEDIDO', 0, 12);
    c.fillStyle = CREAM; c.fillText('MI PEDIDO', 0, 0);
    c.restore();
    c.font = '600 44px Fredoka, sans-serif'; c.fillStyle = GOLD;
    c.fillText(XMAS ? '¡Feliz Navidad desde Pasto!' : 'recién enchilado en Pasto', W / 2, 572);

    const top = 600, boxH = cardTop + 80 - top;
    let hw = 0, hh = 0;
    if (hero) { hw = Math.min(900, boxH * hero.width / hero.height); hh = hw * hero.height / hero.width; }
    const hy = top + (boxH - hh) / 2 - 10;
    c.save(); c.translate(W / 2, hy + hh * .52); c.rotate(-.13);
    c.fillStyle = CREAM; c.fillRect(-W, -46, W * 2, 92);
    c.fillStyle = RED;
    for (let x = -W, k = 0; x < W; x += 70, k++) {
      if (k % 2) { c.beginPath(); c.arc(x, 0, 7, 0, Math.PI * 2); c.fill(); continue; }
      c.save(); c.translate(x, 0); c.rotate(.5); c.scale(1.5, 1.5); c.translate(-21, -25); c.fill(body); c.fill(cap); c.restore();
    }
    c.restore();

    c.save(); c.shadowColor = 'rgba(20,4,2,.45)'; c.shadowBlur = 50; c.shadowOffsetY = 24;
    rrect(c, CX, cardTop, CW, cardH, 46); c.fillStyle = CREAM; c.fill(); c.restore();
    if (hero) {
      c.save(); c.shadowColor = 'rgba(20,4,2,.5)'; c.shadowBlur = 46; c.shadowOffsetY = 28;
      c.translate(W / 2, hy + hh / 2); c.rotate(-.05); c.drawImage(hero, -hw / 2, -hh / 2, hw, hh); c.restore();
    }
    const y = cardTop + 102;
    const dash = drawRows(c, rows, more, CX, CW, y, ROW, nRows);
    drawTotal(c, CX, CW, y + nRows * ROW + 6, dash);

    c.textAlign = 'center'; c.fillStyle = CREAM; c.font = '600 38px Fredoka, sans-serif';
    c.fillText('¿Se te antojó? Pide el tuyo en', W / 2, 1640);
    c.font = '400 74px Anton, Impact, sans-serif'; c.fillText('CHILITOBITES.GITHUB.IO', W / 2, 1722);
    c.fillStyle = GOLD; c.font = '600 32px Fredoka, sans-serif';
    c.fillText('@chilito_bites  ·  WhatsApp 321 622 9216', W / 2, 1776);
    return cv;
  }

  // Foto para mandarle el pedido a Chilito Bites por WhatsApp: tiquete con todo, la nota y un código
  const FOTO_MAX = 10; // productos que caben legibles en la foto; si hay más, el mensaje lleva la lista completa
  async function waImage(code) {
    const W = 1080, CREAM = '#fff1d6', BROWN = '#2b0d09', GOLD = '#f2d29b', RED = '#b5221b';
    const cv = document.createElement('canvas'); cv.width = W;
    let c = cv.getContext('2d');
    const { logo, hero } = await loadArt();
    const note = ($('#cart-note').value || '').trim();

    const MAXR = FOTO_MAX;
    let rows = cart.slice(), more = 0;
    if (rows.length > MAXR) { more = rows.length - (MAXR - 1); rows = rows.slice(0, MAXR - 1); }
    const pend = cart.some(x => !x.p);
    const ROW = 104, nRows = rows.length + (more ? 1 : 0);
    const CX = 50, CW = W - 100, cardTop = 500;
    c.font = '600 34px Nunito, sans-serif';
    const noteLines = note ? wrapText(c, note, CW - 150, 40) : [];
    const entL = wrapText(c, `${entregaTexto()}. Pago al recibir.`, CW - 150, 3), entH = 92 + entL.length * 46;
    const listTop = cardTop + 78, ty = listTop + rowHeights(c, rows, CW, ROW, true).reduce((a, h) => a + h, 0) + (more ? ROW : 0) + 6;
    const totH = pend ? 186 : 160, noteH = noteLines.length ? 92 + noteLines.length * 46 : 0;
    const cardBottom = ty + totH + entH + 24 + (noteH ? noteH + 24 : 0) + 24;
    const H = Math.max(1350, cardBottom + 190);
    cv.height = H; c = cv.getContext('2d');

    paintBg(c, W, H, 1225);
    // Si sobra espacio (pedidos cortos), el tiquete queda centrado entre el borde de arriba y el pie
    const off = Math.round((H - (cardBottom + 190)) / 2);
    c.save(); c.translate(0, off);
    // Encabezado
    if (logo) {
      const lh = 112, lw = lh * logo.width / logo.height;
      c.save(); c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.drawImage(logo, 54, 52, lw, lh); c.restore();
    }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = '400 140px Anton, Impact, sans-serif';
    c.fillStyle = '#4a0f09'; c.fillText('MI PEDIDO', 58, 320);
    c.fillStyle = CREAM; c.fillText('MI PEDIDO', 58, 310);
    let fecha = '';
    try { fecha = new Intl.DateTimeFormat('es-CO', { timeZone: 'America/Bogota', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date()); } catch (e) { fecha = ''; }
    c.font = '600 34px Fredoka, sans-serif'; c.fillStyle = GOLD; c.fillText(fecha, 62, 370);
    // código del pedido
    c.font = '700 28px Fredoka, sans-serif';
    const chip = `PEDIDO ${code}`, cw = c.measureText(chip).width + 44;
    rrect(c, 58, 396, cw, 54, 27); c.fillStyle = GOLD; c.fill();
    c.fillStyle = BROWN; c.fillText(chip, 80, 433);
    // tarjeta
    c.save(); c.shadowColor = 'rgba(20,4,2,.45)'; c.shadowBlur = 44; c.shadowOffsetY = 22;
    rrect(c, CX, cardTop, CW, cardBottom - cardTop, 46); c.fillStyle = CREAM; c.fill(); c.restore();
    // tazón (encima de la tarjeta, a la derecha)
    if (hero) {
      const hw = 410, hh = hw * hero.height / hero.width;
      c.save(); c.shadowColor = 'rgba(20,4,2,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 24;
      c.translate(852, cardTop - hh * .42); c.rotate(.12); c.drawImage(hero, -hw / 2, -hh / 2, hw, hh); c.restore();
    }
    const dash = drawRows(c, rows, more, CX, CW, listTop, ROW, nRows, true);
    drawTotal(c, CX, CW, ty, dash);
    const caja = (ny, h, titulo, lineas) => {
      rrect(c, CX + 40, ny, CW - 80, h, 28); c.fillStyle = '#f6e0b6'; c.fill();
      c.textAlign = 'left'; c.fillStyle = RED; c.font = '400 36px Anton, Impact, sans-serif'; c.fillText(titulo, CX + 78, ny + 58);
      c.fillStyle = BROWN; c.font = '600 34px Nunito, sans-serif';
      lineas.forEach((l, i) => c.fillText(l, CX + 78, ny + 106 + i * 46));
    };
    caja(ty + totH + 6, entH, 'ENTREGA', entL);
    if (noteH) caja(ty + totH + entH + 30, noteH, entrega === 'domicilio' ? 'DIRECCIÓN Y NOTA' : 'NOTA', noteLines);
    c.restore();
    // pie
    c.textAlign = 'center'; c.fillStyle = CREAM; c.font = '600 34px Fredoka, sans-serif';
    const sitio = /^(localhost|127\.|$)/.test(location.hostname) ? 'chilitobites.github.io' : location.hostname.replace(/^www\./, '');
    c.fillText(`Pedido hecho en ${sitio}`, W / 2, H - 96);
    c.fillStyle = GOLD; c.font = '600 30px Fredoka, sans-serif';
    c.fillText(XMAS ? '¡Feliz Navidad! · Chilito Bites · Pasto, Nariño' : 'Chilito Bites · Pasto, Nariño', W / 2, H - 50);
    return cv;
  }

  const WA_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z"/></svg>';
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  let shareFile = null, shareURL = null, shareFrom = null, shareMode = 'story', sharePng = null, waCaption = '', canShareNow = false, waHello = '', waChat = '', sendMode = 'clip';
  const ENVIO = 'chilito-envio';
  const cartSig = () => JSON.stringify(cart.map(x => [x.k, x.q]));
  function envio(code) {
    let st = null;
    try { st = JSON.parse(sessionStorage.getItem(ENVIO) || 'null'); } catch (e) { st = null; }
    if (!st || st.sig !== cartSig()) st = { sig: cartSig(), code, chat: false };
    try { sessionStorage.setItem(ENVIO, JSON.stringify(st)); } catch (e) { /* sin almacenamiento */ }
    return st;
  }
  function markChat(extra = {}) {
    try { const st = JSON.parse(sessionStorage.getItem(ENVIO) || 'null'); if (st) { Object.assign(st, { chat: true }, extra); sessionStorage.setItem(ENVIO, JSON.stringify(st)); } } catch (e) { /* sin almacenamiento */ }
  }
  // Los dos pasos del celular: 1) abrir el chat (así Chilito Bites queda de primero en WhatsApp), 2) mandar la foto
  function setSteps(chatDone) {
    const chat = $('#share-chat'), wab = $('#share-wa'), tip = $('#share-tip');
    chat.classList.toggle('is-done', chatDone); wab.classList.toggle('is-next', chatDone);
    chat.innerHTML = `<i class="step-n" aria-hidden="true">${chatDone ? '✓' : '1'}</i>` + WA_ICO + `<span>${chatDone ? 'Chat abierto · ábrelo otra vez' : 'Abrir el chat de Chilito Bites'}</span>`;
    wab.innerHTML = '<i class="step-n" aria-hidden="true">2</i><span>Enviar la foto del pedido</span>';
    tip.innerHTML = chatDone
      ? 'Toca el <b>paso 2</b>, elige <b>WhatsApp</b> y luego <b>Chilito Bites</b>: te aparece de primero en tus chats recientes.'
      : '<b>Paso 1:</b> se abre el chat de Chilito Bites con tu pedido escrito; envíalo y vuelve aquí. <b>Paso 2:</b> manda la foto. ¿Ya les habías escrito? Toca directo el paso 2.';
  }
  const canClip = () => !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem) && (typeof ClipboardItem.supports !== 'function' || ClipboardItem.supports('image/png'));

  async function openShare(mode = 'story') {
    if (!cart.length) return;
    shareMode = mode;
    const wa = mode === 'wa';
    shareFrom = document.activeElement;
    const box = $('#share-box'), img = $('#share-img'), go = $('#share-go'), dl = $('#share-dl'), wab = $('#share-wa'), txt = $('#share-text'), tip = $('#share-tip');
    $('#share').classList.toggle('is-wa', wa);
    $('#share').classList.remove('is-steps'); $('#share-chat').hidden = true;
    $('#share-title').textContent = wa ? '¡Tu pedido está listo!' : "Tu pedido, listo pa' presumir";
    box.style.aspectRatio = wa ? '4 / 5' : '9 / 16';
    box.classList.add('is-loading'); img.removeAttribute('src');
    go.hidden = true; dl.hidden = true; txt.hidden = true;
    wab.hidden = !wa; wab.disabled = true; wab.innerHTML = WA_ICO + '<span>Preparando la foto…</span>';
    tip.innerHTML = wa ? 'Estamos armando la foto de tu pedido…' : 'Súbela a tus historias o mándala por WhatsApp y etiquétanos: <b>@chilito_bites</b>';
    if (motion) gsap.killTweensOf('.share-card'); // si se estaba cerrando, que ese cierre no la esconda
    $('#share').hidden = false;
    if (motion) gsap.fromTo('.share-card', { y: 40, opacity: 0, scale: .96 }, { y: 0, opacity: 1, scale: 1, duration: .45, ease: 'back.out(1.6)' });
    setTimeout(() => $('#share-close').focus(), 60);

    const st = wa ? envio(orderCode()) : null, code = st ? st.code : orderCode();
    let cv = null, blob = null;
    try { cv = wa ? await waImage(code) : await orderImage(); blob = await blobOf(cv, 'image/jpeg', .9); } catch (e) { blob = null; }
    if ($('#share').hidden || shareMode !== mode) return;
    if (!blob) { $('.share-load').textContent = 'No pudimos crear la imagen. Intenta de nuevo.'; return; }
    if (shareURL) URL.revokeObjectURL(shareURL);
    shareURL = URL.createObjectURL(blob);
    const name = wa ? `pedido-${code}.jpg` : 'pedido-chilito-bites.jpg';
    try { shareFile = new File([blob], name, { type: 'image/jpeg' }); } catch (e) { shareFile = null; }
    img.src = shareURL; dl.href = shareURL; dl.setAttribute('download', name);
    box.style.aspectRatio = `${cv.width} / ${cv.height}`;
    box.classList.remove('is-loading');
    canShareNow = !!(shareFile && navigator.canShare && navigator.share && navigator.canShare({ files: [shareFile] }));

    if (!wa) {
      go.hidden = !canShareNow; dl.hidden = false;
      dl.classList.toggle('red', !canShareNow); dl.classList.toggle('ghost', canShareNow);
      dl.textContent = canShareNow ? 'Descargar' : 'Descargar imagen';
      return;
    }
    const total = cart.reduce((s, x) => s + x.p * x.q, 0), pend = cart.some(x => !x.p);
    const note = ($('#cart-note').value || '').trim();
    const tot = `${fmt(total)}${pend ? ' + lo que esté por confirmar' : ''}`;
    const lista = cart.length > FOTO_MAX ? `\n\nTodo mi pedido:\n${pedidoLineas().join('\n')}\n` : '';
    const nota = note ? `\n${entrega === 'domicilio' ? 'Dirección y nota' : 'Nota'}: ${note}` : '';
    waCaption = `¡Hola, Chilito Bites! 🌶️ Te mando la foto de mi pedido ${code}. Total: ${tot}.${lista}\nEntrega: ${entregaTexto()}.${nota}`;
    // El chat siempre lleva la lista: si al cliente se le olvida la foto, igual llega qué pidió
    const pedido = `${code}:\n\n${pedidoLineas().join('\n')}\n\nTotal: ${tot}\nEntrega: ${entregaTexto()}${nota}`;
    waHello = `¡Hola, Chilito Bites! 🌶️ Quiero hacer el pedido ${pedido}\n\nYa les envío la foto 👇`;
    waChat = `¡Hola, Chilito Bites! 🌶️ Te mando la foto de mi pedido ${pedido}`;
    // Celular: dos pasos con "compartir". Computador: copiar la foto y abrir el chat (o descargarla)
    const coarse = matchMedia('(pointer: coarse)').matches;
    sendMode = canShareNow && coarse ? 'steps' : canClip() ? 'clip' : canShareNow ? 'share' : 'download';
    sharePng = null;
    if (sendMode === 'clip') { try { sharePng = await blobOf(cv, 'image/png'); } catch (e) { sharePng = null; } if (!sharePng) sendMode = canShareNow ? 'share' : 'download'; }
    if ($('#share').hidden || shareMode !== mode) return;
    wab.disabled = false;
    dl.hidden = false; dl.classList.remove('red'); dl.classList.add('ghost'); dl.textContent = 'Descargar foto';
    txt.hidden = false; txt.href = waLink(message());
    txt.textContent = 'Prefiero enviar el pedido solo como texto';
    if (sendMode === 'steps') {
      $('#share').classList.add('is-steps');
      const chat = $('#share-chat');
      chat.hidden = false; chat.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waHello)}`;
      setSteps(st.chat);
    } else if (sendMode === 'share') {
      wab.innerHTML = WA_ICO + '<span>Enviar foto por WhatsApp</span>';
      tip.innerHTML = 'Toca el botón, elige <b>WhatsApp</b> y luego el chat de <b>Chilito Bites</b> (321 622 9216).';
    } else {
      wab.innerHTML = WA_ICO + `<span>${sharePng ? 'Copiar foto y abrir WhatsApp' : 'Descargar foto y abrir WhatsApp'}</span>`;
      tip.innerHTML = sharePng
        ? `Abrimos el chat de Chilito Bites: pega la foto con <b>${isMac ? '⌘ + V' : 'Ctrl + V'}</b> y envíala.`
        : 'Se descarga la foto y abrimos el chat de Chilito Bites: adjúntala con el clip 📎 y envíala.';
    }
  }
  function downloadShare() {
    if (!shareURL) return;
    const a = document.createElement('a'); a.href = shareURL; a.download = shareFile ? shareFile.name : 'pedido-chilito-bites.jpg';
    document.body.appendChild(a); a.click(); a.remove();
  }
  // Computador (o celular sin "compartir"): copia la foto, o la descarga, y abre el chat de Chilito Bites
  function sendWithoutShare() {
    let copying = false;
    if (sharePng) {
      try {
        navigator.clipboard.write([new ClipboardItem({ 'image/png': sharePng })])
          .then(() => toast(`Foto copiada · pégala en el chat con ${isMac ? '⌘ + V' : 'Ctrl + V'}`), () => { downloadShare(); toast('Foto descargada · adjúntala en el chat'); });
        copying = true;
      } catch (e) { copying = false; }
    }
    if (!copying) { downloadShare(); toast('Foto descargada · adjúntala en el chat'); }
    window.open(waLink(waChat), '_blank', 'noopener');
  }
  function closeShare() {
    const done = () => { $('#share').hidden = true; if (shareFrom && document.contains(shareFrom)) shareFrom.focus({ preventScroll: true }); };
    if (motion) gsap.to('.share-card', { y: 30, opacity: 0, duration: .25, ease: 'power2.in', onComplete: done }); else done();
  }
  function shareKeys(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeShare(); return; }
    if (e.key === 'Tab') {
      const f = $$('#share button, #share a[href]').filter(el => !el.hidden && !el.disabled && el.offsetParent);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
  }
  function bindShare() {
    $('#cart-share').addEventListener('click', () => openShare('story'));
    $('#cart-send').addEventListener('click', e => { e.preventDefault(); if (cart.length && !faltaDireccion()) openShare('wa'); });
    $('#share-close').addEventListener('click', closeShare);
    $('#share').addEventListener('click', e => { if (e.target === e.currentTarget) closeShare(); });
    $('#share-go').addEventListener('click', () => {
      if (!shareFile || !navigator.share) return;
      navigator.share({ files: [shareFile], title: 'Mi pedido de Chilito Bites' }).catch(() => { /* la persona canceló */ });
    });
    $('#share-wa').addEventListener('click', () => {
      if (shareMode !== 'wa' || !shareFile) return;
      if (sendMode === 'clip' || sendMode === 'download') { sendWithoutShare(); return; }
      const st = envio(orderCode());
      navigator.share({ files: [shareFile], text: st.chat ? `Pedido ${st.code} 🌶️` : waCaption, title: 'Mi pedido de Chilito Bites' })
        .then(() => toast('¡Listo! Ya te confirmamos por WhatsApp 🌶️'))
        .catch(err => { if (!err || err.name !== 'AbortError') sendWithoutShare(); });
    });
    $('#share-dl').addEventListener('click', e => { if (!shareURL) e.preventDefault(); else toast('Imagen guardada'); });
    // Paso 1: un enlace normal de WhatsApp en la misma pestaña; el celular lo abre en la app y la página se queda aquí.
    // Si no hay app y se va a la web, al volver se reabre el pedido en el paso 2.
    $('#share-chat').addEventListener('click', () => {
      markChat({ reopen: true });
      setTimeout(() => setSteps(true), 700);
    });
    // Al volver de WhatsApp, el paso 2 queda listo y llama la atención
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || $('#share').hidden || shareMode !== 'wa' || !$('#share').classList.contains('is-steps')) return;
      let st = null; try { st = JSON.parse(sessionStorage.getItem(ENVIO) || 'null'); } catch (e) { st = null; }
      if (!st || !st.chat) return;
      st.reopen = false; try { sessionStorage.setItem(ENVIO, JSON.stringify(st)); } catch (e) { /* sin almacenamiento */ }
      setSteps(true);
      if (motion) gsap.fromTo('#share-wa', { scale: .92 }, { scale: 1, duration: .7, ease: 'elastic.out(1, .4)' });
      toast('¡Bien! Ahora envía la foto 👇');
    });
  }

  let toastT;
  function toast(t, accion, hacer, ms) {
    const el = $('#toast'); el.textContent = t; el.classList.add('on');
    el.classList.toggle('con-boton', !!accion);
    const cerrar = () => { el.classList.remove('on', 'con-boton'); const b = $('button', el); if (b) b.remove(); };
    if (accion) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = accion;
      b.addEventListener('click', () => { clearTimeout(toastT); cerrar(); hacer(); });
      el.append(b);
    }
    clearTimeout(toastT); toastT = setTimeout(cerrar, ms || (accion ? 8000 : 1800));
  }

  // Una gomita que vuela desde el botón hasta el pedido
  function fly(from, to, html, done) {
    if (!motion || !from || !to) { if (done) done(); return; }
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'fly'; el.innerHTML = html;
    document.body.appendChild(el);
    const x0 = a.left + a.width / 2 - 20, y0 = a.top + a.height / 2 - 20, x1 = b.left + b.width / 2 - 20, y1 = b.top + b.height / 2 - 20;
    const peak = Math.min(y0, y1) - 120;
    gsap.set(el, { x: x0, y: y0, scale: .6, rotation: -30 });
    const tl = gsap.timeline({ onComplete: () => { el.remove(); if (done) done(); } });
    tl.to(el, { x: x1, duration: .8, ease: 'power1.inOut' }, 0)
      .to(el, { y: peak, duration: .35, ease: 'power2.out' }, 0)
      .to(el, { y: y1, duration: .45, ease: 'power2.in' }, .35)
      .to(el, { rotation: 300, scale: 1.1, duration: .8, ease: 'none' }, 0)
      .to(el, { scale: .3, opacity: 0, duration: .15 }, .68);
  }

  /* ---------------------------------------------------------------------
     HORARIO: abierto o cerrado ahora
     --------------------------------------------------------------------- */
  const fmtH = h => `${h % 12 || 12}:00 ${h < 12 ? 'a. m.' : 'p. m.'}`;
  // ¿Está abierto a esta hora de Colombia? Si no, cuándo abre
  function estadoHoy() {
    let d, h, m;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const get = t => parts.find(p => p.type === t).value;
      d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      h = +get('hour') % 24; m = +get('minute');
    } catch (e) { const n = new Date(); d = n.getDay(); h = n.getHours(); m = n.getMinutes(); }
    const now = h + m / 60, today = HORARIO[d];
    if (today && now >= today[0] && now < today[1]) return { open: true, txt: `Abierto ahora · hasta las ${fmtH(today[1])}`, cuando: '' };
    let cuando;
    if (today && now < today[0]) cuando = `hoy a las ${fmtH(today[0])}`;
    else {
      let k = 1; while (k < 8 && !HORARIO[(d + k) % 7]) k++;
      const nx = HORARIO[(d + k) % 7], dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
      cuando = `${k === 1 ? 'mañana' : 'el ' + dias[(d + k) % 7]} a las ${fmtH(nx[0])}`;
    }
    return { open: false, txt: `Cerrado · abrimos ${cuando}`, cuando };
  }

  // Aviso de fechas especiales en la tarjeta Horario (el texto está en index.html, "hours-aviso"): se quita solo después de este día
  const AVISO_HASTA = '2027-01-01';
  function status() {
    try { $('#hours-aviso').hidden = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date()) > AVISO_HASTA; } catch (e) { /* sin aviso */ }
    const { open, txt } = estadoHoy();
    drawEntrega();
    $$('[data-status]').forEach(el => { el.hidden = false; el.textContent = open ? 'Abierto ahora' : 'Cerrado ahora'; el.classList.toggle('is-closed', !open); });
    $$('[data-status-text]').forEach(el => { el.textContent = txt; el.classList.toggle('is-closed', !open); });
  }

  /* ---------------------------------------------------------------------
     MENÚ Y NAVEGACIÓN
     --------------------------------------------------------------------- */
  let lenis = null, goSlide = null;
  // Lleva al sabor i de la vitrina (con animaciones, al punto del scroll donde ese sabor ya está quieto)
  function goSabor(i) {
    armarYa();
    if (goSlide) return goSlide(i);
    const s = $$('#show .slide')[i];
    if (s) s.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
  }
  function goTo(hash) {
    const el = hash === '#inicio' ? document.body : $(hash);
    if (!el) return;
    armarYa();
    if (lenis) lenis.scrollTo(hash === '#inicio' ? 0 : el, { duration: 1.4 });
    else el.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
  }
  function bindNav() {
    const burger = $('.nav-burger'), menu = $('#menu-movil');
    const setMenu = open => {
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.hidden = !open;
      document.body.classList.toggle('no-scroll', open);
      if (lenis) open ? lenis.stop() : lenis.start();
      if (open && motion) gsap.from('#menu-movil nav a, #menu-movil .mmenu-bottom', { y: 40, opacity: 0, stagger: .05, duration: .5, ease: 'power3.out' });
    };
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => {
      if (menu.hidden || !$('#cart').hidden) return;
      if (e.key === 'Escape') { setMenu(false); burger.focus(); }
      if (e.key === 'Tab') { // con el menú abierto, el tabulador da vueltas entre el encabezado y el menú
        const f = $$('#nav a[href], #nav button, #menu-movil a[href], #menu-movil button').filter(el => el.offsetParent || el.getClientRects().length);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
      }
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const h = a.getAttribute('href');
      if (h.length < 2) return;
      e.preventDefault();
      if (!menu.hidden) setMenu(false);
      if (a.dataset.sabor != null) goSabor(+a.dataset.sabor); else goTo(h);
    });
  }

  /* ---------------------------------------------------------------------
     ESCENA "ASÍ SE HACEN"
     --------------------------------------------------------------------- */
  const HEAP = [
    ['worm', 210, 404, 112, -15], ['ring', 302, 394, 72, 0], ['bear', 384, 400, 60, 12], ['worm', 330, 426, 124, 10],
    ['ring', 178, 430, 62, 0], ['bear', 252, 422, 56, -20], ['worm', 404, 434, 104, -25], ['ring', 438, 414, 56, 0],
    ['bear', 300, 442, 58, 5], ['worm', 266, 376, 100, 22], ['ring', 352, 368, 58, 0]
  ];
  // Posición de la boquilla y de la tapa del Tajín cuando están sirviendo
  const POUR = { bottle: { x: 474, y: 150, rot: -122 }, shaker: { x: 150, y: 138, rot: 138 } };

  function buildStage() {
    const r = rng(3);
    const gm = HEAP.map((h, i) => {
      const s = SYM[h[0]], w = h[3], hh = w * s[2] / s[1], c = GUM[i % GUM.length];
      return `<g transform="translate(${h[1]} ${h[2]})"><g class="gm" style="--a:${c[0]};--b:${c[1]};--chamoy:0;--speck:0"><use href="#${s[0]}" x="${-w / 2}" y="${(-hh / 2).toFixed(1)}" width="${w}" height="${hh.toFixed(1)}" transform="rotate(${h[4]})"/></g></g>`;
    }).join('');
    const dc = ['#c2321c', '#e0552a', '#8f1812', '#f08a3a', '#6b130d', '#d9481f'];
    let dust = '';
    for (let i = 0; i < 130; i++) dust += `<circle r="${(1.6 + r() * 2.8).toFixed(1)}" fill="${dc[i % dc.length]}" opacity="0" data-tx="${(150 + r() * 300).toFixed(0)}" data-ty="${(362 + r() * 84).toFixed(0)}" data-j="${((r() - .5) * 14).toFixed(1)}"/>`;
    let flowers = '';
    for (let x = 112; x <= 490; x += 36) {
      flowers += `<g transform="translate(${x} 500)"><circle r="11" fill="#3a5a2c"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8" rx="3.4" ry="5" fill="#fff7ea" transform="rotate(${a})"/>`).join('')}<circle r="3.6" fill="#b5221b"/></g><circle cx="${x + 18}" cy="522" r="3.2" fill="#3a5a2c"/><circle cx="${x + 18}" cy="482" r="2.4" fill="#b5221b"/>`;
    }
    let splash = '';
    for (let i = 0; i < 9; i++) splash += `<circle class="spl" r="${(2.6 + r() * 2.8).toFixed(1)}" fill="#8e1c22" opacity="0" data-dx="${((r() - .5) * 110).toFixed(0)}" data-dy="${(-30 - r() * 60).toFixed(0)}"/>`;
    const body = 'M88 432C94 604 506 604 512 432A212 50 0 0 1 88 432Z';
    $('#stage').innerHTML = `
      <defs>
        <linearGradient id="bowlg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ecd3a3"/><stop offset=".3" stop-color="#fffaf0"/><stop offset=".75" stop-color="#f6e6c4"/><stop offset="1" stop-color="#d9b97f"/></linearGradient>
        <radialGradient id="bowlin" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#c79b62"/><stop offset="1" stop-color="#94673a"/></radialGradient>
        <radialGradient id="poolg" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#b42a35"/><stop offset=".7" stop-color="#7a1420"/><stop offset="1" stop-color="#560a13"/></radialGradient>
        <linearGradient id="bottleg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0b13"/><stop offset=".35" stop-color="#a6212d"/><stop offset=".6" stop-color="#8a1822"/><stop offset="1" stop-color="#4d0910"/></linearGradient>
        <linearGradient id="streamg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e0a12"/><stop offset=".5" stop-color="#a6212d"/><stop offset="1" stop-color="#6a0d14"/></linearGradient>
        <linearGradient id="spoong" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a86a33"/><stop offset=".5" stop-color="#e0a866"/><stop offset="1" stop-color="#9c5f2b"/></linearGradient>
        <clipPath id="bowlclip"><path d="${body}"/></clipPath>
        <clipPath id="inclip"><ellipse cx="300" cy="436" rx="196" ry="41"/></clipPath>
        <filter id="puff" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      </defs>
      <circle cx="300" cy="372" r="262" fill="#f8e3bd" opacity=".75"/>
      <circle cx="300" cy="372" r="205" fill="#f6dcb0" opacity=".55"/>
      <ellipse id="bagshadow" cx="300" cy="512" rx="96" ry="13" fill="rgba(43,13,9,.18)" opacity="0"/>
      <g id="bowlAll">
        <ellipse cx="300" cy="594" rx="206" ry="18" fill="rgba(43,13,9,.16)"/>
        <ellipse cx="300" cy="570" rx="78" ry="13" fill="#cfae74"/>
        <ellipse cx="300" cy="432" rx="212" ry="50" fill="#f7ead0"/>
        <ellipse cx="300" cy="436" rx="196" ry="41" fill="url(#bowlin)"/>
        <g clip-path="url(#inclip)">
          <ellipse cx="300" cy="420" rx="200" ry="22" fill="rgba(0,0,0,.14)"/>
          <g id="pool"><ellipse cx="300" cy="448" rx="190" ry="34" fill="url(#poolg)"/><ellipse cx="246" cy="436" rx="62" ry="6" fill="#fff" opacity=".22"/></g>
          <ellipse class="ripple" cx="304" cy="444" rx="30" ry="7" fill="none" stroke="#ffb3a7" stroke-width="2.5" opacity="0"/>
          <ellipse class="ripple" cx="304" cy="444" rx="30" ry="7" fill="none" stroke="#ffb3a7" stroke-width="2" opacity="0"/>
        </g>
        <g id="gms">${gm}</g>
        <g id="spoon">
          <path d="M-5 -26L-9 -232Q0 -242 9 -232L5 -26Z" fill="url(#spoong)"/>
          <ellipse cx="0" cy="0" rx="24" ry="34" fill="#b97a3d"/><ellipse cx="-2" cy="-2" rx="17" ry="26" fill="#d9a062"/>
          <path d="M-12 -14q-2 12 4 22" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round"/>
          <ellipse class="spoon-chamoy" cx="-1" cy="6" rx="15" ry="20" fill="#7a1420" opacity="0"/>
        </g>
        <path d="${body}" fill="url(#bowlg)"/>
        <g clip-path="url(#bowlclip)">
          <path d="M88 474H512" stroke="#3a5a2c" stroke-width="5"/>
          <path d="M88 482H512" stroke="#b5221b" stroke-width="3"/>
          ${flowers}
          <path d="M88 536H512" stroke="#3a5a2c" stroke-width="3" stroke-dasharray="12 8"/>
          <path d="M112 470C120 520 150 556 196 572" stroke="#fff" stroke-opacity=".6" stroke-width="9" fill="none" stroke-linecap="round"/>
        </g>
        <path class="drip" d="M171 468Q171 494 180 503Q189 494 189 468Z" fill="#7a1420"/>
        <path class="drip" d="M386 471Q386 489 395 496Q404 489 404 471Z" fill="#7a1420"/>
        <path d="M88 432A212 50 0 0 0 512 432" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5"/>
        <path d="${body}" fill="none" stroke="rgba(43,13,9,.12)" stroke-width="2"/>
      </g>
      <g id="streamg-wrap">
        <path id="stream" fill="none" stroke="url(#streamg)" stroke-width="15" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
        <path id="streamhi" fill="none" stroke="#e86b74" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="translate(-3 0)"/>
        <g id="drops">${[0, 1, 2, 3, 4].map(() => '<circle r="5" fill="#a6212d" opacity="0"/>').join('')}</g>
        <g id="splash">${splash}</g>
      </g>
      <g id="bottle">
        <g id="bottlesq">
          <path d="M-38 -58Q-38 -84 -18 -92L-14 -102H14L18 -92Q38 -84 38 -58V70Q38 94 14 94H-14Q-38 94 -38 70Z" fill="url(#bottleg)"/>
          <rect x="-30" y="-50" width="60" height="112" rx="10" fill="#fff1d6"/>
          <rect x="-30" y="-50" width="60" height="112" rx="10" fill="none" stroke="#e8cfa0" stroke-width="2"/>
          <text transform="translate(9 6) rotate(90)" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="27" fill="#8e1c22" letter-spacing="1">CHAMOY</text>
          <g transform="translate(-14 6) rotate(90)"><use href="#chili" x="-8" y="-15" width="16" height="30"/></g>
          <path d="M-28 -70V-58M-28 66V78" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
          <path d="M24 -74Q32 -66 32 -50" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none" stroke-linecap="round"/>
        </g>
        <rect x="-17" y="-128" width="34" height="28" rx="6" fill="#fff1d6"/>
        <path d="M-17 -120H17M-17 -113H17M-17 -106H17" stroke="#e2c79a" stroke-width="2"/>
        <path d="M-8 -128L-3 -158Q0 -163 3 -158L8 -128Z" fill="#fff1d6"/>
        <circle id="nozzle" cx="0" cy="-160" r=".1" fill="none"/>
      </g>
      <g id="shaker"><image href="img/tajin.webp" x="-41" y="-112" width="82" height="224"/><circle id="shakertip" cx="0" cy="-108" r=".1" fill="none"/></g>
      <g id="puffs" filter="url(#puff)">${[[250, 392, 46], [330, 382, 54], [390, 402, 40]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="#e0552a" opacity="0"/>`).join('')}</g>
      <g id="dust">${dust}</g>
      <g transform="translate(300 300)"><g id="pbag">
        <image href="img/bolsa-gomitas.webp" x="-108" y="-168" width="216" height="336"/>
        <ellipse id="mouth" cx="0" cy="-160" rx="92" ry="15" fill="#140504"/>
        <path id="zip" d="M-94 -160H94" stroke="#3a2a26" stroke-width="7" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
        <rect id="slider" x="-100" y="-171" width="16" height="22" rx="4" fill="#d8d0c8" stroke="#8a7f76" stroke-width="2" opacity="0"/>
      </g></g>
      <g transform="translate(436 212)"><g id="stamp">
        <circle r="52" fill="#f6b72e"/><circle r="43" fill="none" stroke="#2b0d09" stroke-width="2" stroke-dasharray="5 5"/>
        <text y="9" text-anchor="middle" font-family="Anton, Impact, sans-serif" font-size="26" fill="#2b0d09">¡LISTAS!</text>
      </g></g>
      <g id="sparks">${[[166, 168, 28], [462, 344, 22], [178, 430, 18], [404, 104, 16], [120, 300, 14], [500, 240, 12]].map(s => `<use href="#spark" x="${s[0] - s[2] / 2}" y="${s[1] - s[2] / 2}" width="${s[2]}" height="${s[2]}" style="color:${s[2] > 17 ? '#e0552a' : '#f6b72e'}"/>`).join('')}</g>
    `;
  }

  /* ---------------------------------------------------------------------
     ANIMACIONES
     --------------------------------------------------------------------- */

  let lento = null;
  const equipoLento = () => { if (lento === null) lento = performance.now() - T0 > 450 || performance.now() > 2800; return lento; };
  function intro(onDone) {
    const L = $('#loader');
    let seen = false;
    try { seen = sessionStorage.getItem('chilito-intro') === '1'; sessionStorage.setItem('chilito-intro', '1'); } catch (e) { seen = true; }
    if (!motion || seen) { onDone(); return; }
    L.classList.add('on');
    if (equipoLento()) { // celular modesto o conexión lenta: se muestra la portada de una vez
      onDone();
      const fin = () => L.remove();
      if (L.animate) L.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 420, delay: 60, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }).onfinish = fin;
      setTimeout(fin, 900);
      return;
    }
    const tl = gsap.timeline({ onComplete: () => { L.remove(); } });
    tl.from('.loader-logo', { scale: .3, rotation: -18, opacity: 0, duration: .8, ease: 'back.out(2.2)' })
      .from('.loader-txt', { y: 14, opacity: 0, duration: .4 }, .3)
      .to('.loader-bar span', { width: '100%', duration: .9, ease: 'power2.inOut' }, .3)
      .to('.loader-logo', { rotation: 6, duration: .12, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1)
      .add(onDone, 1.25)
      .to(L, { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'expo.inOut' }, 1.2);
    L.addEventListener('click', () => tl.progress(1));
  }

  function heroIn() {
    if (!motion) return;
    const tl = gsap.timeline();
    tl.from('.hero-kicker', { y: 20, opacity: 0, duration: .5 })
      .from('.hero .ch', { yPercent: 115, rotation: 8, duration: .9, stagger: .035, ease: 'expo.out' }, 0)
      .from('.hero-bag-in', { y: 40, rotation: -10, opacity: 0, duration: 1, ease: 'power3.out' }, .2)
      .add(() => ribs.hero.draw(2.2), .35)
      .from('.hero .fl', { scale: 0, opacity: 0, duration: .7, stagger: .05, ease: 'back.out(2)' }, .5)
      .from('.hero-copy > *, .hero-foot > *, .badge', { y: 26, opacity: 0, duration: .6, stagger: .06, ease: 'power3.out' }, .7);
    if (equipoLento()) tl.timeScale(1.8);
  }

  function animate() {
    // Desplazamiento suave con mouse o trackpad
    if (window.Lenis && matchMedia('(pointer: fine)').matches) {
      lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Portada: al bajar, la bolsa cae y el título sube
    // (la cinta baja junto con la bolsa para que siga enredada)
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6, invalidateOnRefresh: true } })
      .to('.hero-title', { yPercent: -45, ease: 'none' }, 0)
      .to('.hero-bag-in', { yPercent: 12, ease: 'none' }, 0)
      .to('.hero .rib-wrap', { y: () => heroBox.bh * .12, ease: 'none' }, 0)
      .to('.hero .pat', { yPercent: 12, ease: 'none' }, 0)
      .to('.hero-copy, .hero-foot, .badge', { opacity: 0, y: -40, ease: 'none', duration: .25 }, .25);
    $$('.hero .fl').forEach(f => gsap.to(f, { y: () => -window.innerHeight * .5 * (+f.dataset.depth), ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } }));

    // Gomitas que siguen el mouse
    if (matchMedia('(pointer: fine)').matches) {
      const fls = $$('.fl').map(f => ({ el: f.firstElementChild, d: +f.dataset.depth, x: gsap.quickTo(f.firstElementChild, 'x', { duration: .9, ease: 'power3' }), y: gsap.quickTo(f.firstElementChild, 'y', { duration: .9, ease: 'power3' }) }));
      window.addEventListener('pointermove', e => {
        const nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
        fls.forEach(f => { f.x(nx * 40 * f.d); f.y(ny * 30 * f.d); });
      }, { passive: true });
    }

    // Cintas cruzadas: se mueven más rápido cuando haces scroll
    const tapes = $$('[data-tape]').map(el => ({ el, dir: +el.dataset.tape, x: 0 }));
    let vel = 0;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { vel = s.getVelocity(); } });
    const measureTapes = () => tapes.forEach(t => { t.half = t.el.scrollWidth / 2 || 1; });
    measureTapes();
    ScrollTrigger.addEventListener('refresh', measureTapes);
    gsap.ticker.add(() => {
      const boost = Math.min(Math.abs(vel) / 400, 6);
      vel *= .92;
      tapes.forEach(t => {
        const half = t.half;
        t.x -= (1.1 + boost) * t.dir;
        if (t.x <= -half) t.x += half;
        if (t.x > 0) t.x -= half;
        t.el.style.transform = `translate3d(${t.x}px,0,0)`;
      });
    });

    // Encabezado: se esconde al bajar y aparece al subir
    const nav = $('#nav');
    ScrollTrigger.create({
      start: 140, end: 'max',
      onUpdate: s => nav.classList.toggle('hide', !isMobile() && s.direction === 1 && $('#menu-movil').hidden),
      onLeaveBack: () => nav.classList.remove('hide')
    });
    ScrollTrigger.create({ trigger: '.hero', start: 'bottom 80%', onEnter: () => $('.fab').classList.add('is-shown'), onLeaveBack: () => { if (!cart.length) $('.fab').classList.remove('is-shown'); } });

    // Las cintas se mecen suavecito mientras están en pantalla
    ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: s => { ribs.hero.live = s.isActive; } });
    ribs.hero.live = true;
    // El resto se arma por partes, de arriba hacia abajo: la portada aparece y responde sin esperar a toda la página
    const cola = [processScene, showcase, dulces, combos, reveals, finalScene, guias];
    const listo = () => {
      if (hecho) return;
      hecho = true; armarYa = () => {}; doc.classList.add('armada'); anotarAltos(); medirTodo();
      setTimeout(cuidarFluidez, 3000);
      // Enlace directo a una sección (…/#mayoristas): se llega cuando la página ya tiene su alto final
      let sec = null; try { sec = location.hash.length > 1 && $(location.hash); } catch (e) { sec = null; }
      if (!sec) return;
      let quieto = true;
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(ev => window.addEventListener(ev, () => { quieto = false; }, { once: true, passive: true }));
      const ir = () => { if (!quieto) return; const y = sec.getBoundingClientRect().top + window.scrollY; if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo(0, y); };
      ir();
      if (document.readyState !== 'complete') window.addEventListener('load', () => setTimeout(ir, 60));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(ir, 250));
    };
    // ScrollTrigger vuelve a medir toda la página cada vez que una sección se fija. Mientras se arma no hace falta:
    // se mide una sola vez al final (medirTodo). En un celular lento esto ahorra varios segundos.
    const sinMedir = f => {
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = cb => (/===/.test(Function.prototype.toString.call(cb)) ? 0 : raf.call(window, cb));
      try { f(); } finally { window.requestAnimationFrame = raf; }
    };
    const paso = () => { sinMedir(cola.shift()); if (cola.length) setTimeout(() => { if (cola.length) paso(); }, 0); else setTimeout(listo, 0); };
    let hecho = false;
    armarYa = () => { if (hecho) return; while (cola.length) sinMedir(cola.shift()); listo(); };
    requestAnimationFrame(() => setTimeout(() => { if (cola.length) paso(); }, equipoLento() ? 520 : 0));
    ['wheel', 'touchmove', 'keydown'].forEach(ev => window.addEventListener(ev, () => armarYa(), { once: true, passive: true }));
  }
  // Lo que depende de dónde queda cada sección va de último, cuando ya están puestas las escenas que se quedan fijas
  function guias() {
    ScrollTrigger.create({ trigger: '.final', start: 'top bottom', end: 'bottom top', onToggle: s => { if (!s.isActive) ribs.final.live = false; else if (ribs.final.st.p > 0) ribs.final.live = true; } });
    // En la carta el botón flotante se encoge, para no tapar los "+"
    ScrollTrigger.create({ trigger: '#carta', start: 'top 85%', end: 'bottom 60%', onToggle: s => $('.fab').classList.toggle('is-mini', s.isActive) });

    // Enlace activo del menú
    $$('.nav-links a').forEach(a => {
      const sec = $(a.getAttribute('href'));
      if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => a.classList.toggle('is-on', s.isActive) });
    });
  }
  // Termina de armar la página de una vez (si alguien baja o toca un enlace antes de tiempo)
  let armarYa = () => {}, medirTodo = () => {};

  // Equipos modestos: si la página no alcanza a moverse fluida, se apagan los adornos que más pesan
  // (nieve, sombras y vaivén de los flotantes, brillo de las luces y movimiento de la cinta). ?ligero=1 o 0 para probar
  function cuidarFluidez() {
    const q = (location.search.match(/[?&]ligero=([01])/) || [])[1];
    const poner = () => { doc.classList.add('ligero'); const n = $('.xsnow'); if (n) n.remove(); try { sessionStorage.setItem('chilito-ligero', '1'); } catch (e) { /* sin almacenamiento */ } };
    if (q === '1') return poner();
    if (q === '0') return;
    let n = 0, suma = 0, malas = 0, antes = 0;
    const mirar = t => {
      const d = t - antes; antes = t;
      if (d > 0 && d < .8 && !document.hidden) { n++; suma += d; }
      if (suma < 1.5) return;
      malas = suma / n > 1 / 42 ? malas + 1 : 0; n = 0; suma = 0;
      if (malas >= 2) { gsap.ticker.remove(mirar); poner(); }
    };
    gsap.ticker.add(mirar);
  }

  function processScene() {
    const svg = $('#stage');
    const gms = $$('#stage .gm');
    const dust = $$('#dust circle');
    const steps = $$('#steps li');
    const meterEl = $('#meter');
    // Punto de un dibujo, ya movido e inclinado, en coordenadas de la escena
    const pt = (el, x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const t = el.transform.baseVal.consolidate(); return t ? p.matrixTransform(t.matrix) : p; };
    const pivot = el => { const b = el.getBBox(); return `${-b.x}px ${-b.y}px`; };

    // Calcula de dónde sale el chamoy y el Tajín según cómo quedan inclinados
    gsap.set('#bottle', { x: POUR.bottle.x, y: POUR.bottle.y, rotation: POUR.bottle.rot, transformOrigin: pivot($('#bottle')) });
    const tip = pt($('#bottle'), 0, -160);
    gsap.set('#shaker', { x: POUR.shaker.x, y: POUR.shaker.y, rotation: POUR.shaker.rot, transformOrigin: pivot($('#shaker')) });
    const cap = pt($('#shaker'), 0, -108);
    const hit = { x: 304, y: 440 };
    const d = `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}C${(tip.x - 26).toFixed(1)} ${(tip.y + 18).toFixed(1)} ${(hit.x + 2).toFixed(1)} ${(tip.y + 60).toFixed(1)} ${hit.x} ${hit.y}`;
    $('#stream').setAttribute('d', d);
    $('#streamhi').setAttribute('d', d);
    const sp = $('#stream'), L = sp.getTotalLength();
    const along = [0, .2, .4, .6, .8, 1].map(f => sp.getPointAtLength(L * f));

    gsap.set('#bottle', { x: POUR.bottle.x + 320, y: POUR.bottle.y - 40, rotation: 18 });
    gsap.set('#shaker', { x: POUR.shaker.x - 320, y: POUR.shaker.y - 30, rotation: -20 });
    gsap.set('#bottlesq', { transformOrigin: '50% 50%' });
    gsap.set('#pool', { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' });
    gsap.set('#stage .ripple', { transformOrigin: '50% 50%', scale: .2 });
    gsap.set('#stage .drip', { scaleY: 0, transformOrigin: '50% 0%' });
    gsap.set('#drops circle', { x: tip.x, y: tip.y });
    gsap.set(['#stream', '#streamhi'], { opacity: 0 });
    gsap.set('#splash circle', { x: hit.x, y: hit.y - 6 });
    gsap.set(dust, { x: (i, c) => cap.x + +c.dataset.j, y: (i, c) => cap.y + +c.dataset.j * .4 });
    gsap.set('#spoon', { x: 760, y: -140, rotation: 48, opacity: 0, transformOrigin: pivot($('#spoon')) });
    gsap.set('#pbag', { x: 130, y: -700, scale: .78, transformOrigin: '50% 50%' });
    gsap.set('#mouth', { scaleY: 0, transformOrigin: '50% 50%' });
    gsap.set('#stamp', { scale: 0, rotation: -30, transformOrigin: '50% 50%' });
    gsap.set('#sparks use', { scale: 0, transformOrigin: '50% 50%' });
    gsap.set(gms, { y: -620, opacity: 0, rotation: () => gsap.utils.random(-120, 120), transformOrigin: '50% 50%' });

    const tl = gsap.timeline({ defaults: { ease: 'none' } });

    // 1. Llueven las gomitas y el tazón rebota un poquito
    gms.forEach((g, i) => tl.to(g, { opacity: 1, duration: .04 }, i * .12).to(g, { y: 0, rotation: 0, duration: 1, ease: 'bounce.out' }, i * .12));
    [.75, 1.3, 1.85].forEach(t => tl.to('#bowlAll', { scaleY: .975, scaleX: 1.01, svgOrigin: '300 590', duration: .1, yoyo: true, repeat: 1, ease: 'sine.inOut' }, t));

    // 2. Baño de chamoy
    tl.to('#bottle', { x: POUR.bottle.x, y: POUR.bottle.y, rotation: 0, duration: .6, ease: 'back.out(1.6)' }, 2.4)
      .to('#bottle', { rotation: POUR.bottle.rot, duration: .55, ease: 'power2.inOut' }, 3.0)
      .to('#bottlesq', { scaleX: .86, duration: .16, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 3.5)
      .to(['#stream', '#streamhi'], { opacity: 1, duration: .02 }, 3.5)
      .to(['#stream', '#streamhi'], { strokeDashoffset: 0, duration: .35, ease: 'power1.in' }, 3.5);
    $$('#drops circle').forEach((c, i) => {
      tl.to(c, { keyframes: along.map((p, k) => ({ x: p.x + (k ? (i % 2 ? 2 : -2) : 0), y: p.y, opacity: k === along.length - 1 ? 0 : 1, duration: .07 })) }, 3.85 + i * .2);
    });
    $$('#splash circle').forEach((c, i) => {
      const dx = +c.dataset.dx, dy = +c.dataset.dy;
      tl.to(c, { keyframes: [{ opacity: 1, x: hit.x + dx * .55, y: hit.y + dy, duration: .22, ease: 'power2.out' }, { x: hit.x + dx, y: hit.y + 6, opacity: 0, duration: .25, ease: 'power2.in' }] }, 3.85 + (i % 3) * .25);
    });
    $$('#stage .ripple').forEach((rp, i) => tl.to(rp, { keyframes: [{ opacity: .9, scale: .3, duration: .01 }, { opacity: 0, scale: 2.6, duration: .7, ease: 'power1.out' }] }, 3.9 + i * .4));
    tl.to('#pool', { scaleY: 1, opacity: 1, duration: 1, ease: 'power2.out' }, 3.8)
      .to(gms, { '--chamoy': 1, duration: .9, stagger: .05 }, 3.9)
      .to('#stage .drip', { scaleY: 1, duration: .8, stagger: .2, ease: 'power1.in' }, 4.5)
      .to(['#stream', '#streamhi'], { strokeDashoffset: -1, duration: .3, ease: 'power1.in' }, 5.0)
      .to(['#stream', '#streamhi'], { opacity: 0, duration: .02 }, 5.3)
      .to('#bottle', { rotation: -40, duration: .35, ease: 'power2.out' }, 5.1)
      .to('#bottle', { x: POUR.bottle.x + 340, y: POUR.bottle.y - 80, rotation: 20, duration: .5, ease: 'power2.in' }, 5.4);

    // 3. Lluvia de Tajín y a mezclar
    tl.to('#shaker', { x: POUR.shaker.x, y: POUR.shaker.y, rotation: 0, duration: .55, ease: 'back.out(1.6)' }, 5.9)
      .to('#shaker', { rotation: POUR.shaker.rot, duration: .5, ease: 'power2.inOut' }, 6.4)
      .to('#shaker', { keyframes: Array.from({ length: 12 }, (_, k) => ({ x: POUR.shaker.x + (k % 2 ? 12 : -6), y: POUR.shaker.y + (k % 2 ? -10 : 4), rotation: POUR.shaker.rot + (k % 2 ? 9 : -5), duration: .11 })) }, 6.9);
    dust.forEach((c, i) => {
      const t0 = 6.95 + (i / dust.length) * 1.25;
      tl.to(c, { opacity: 1, duration: .03 }, t0)
        .to(c, { x: +c.dataset.tx, y: +c.dataset.ty, duration: .5, ease: 'power2.in' }, t0)
        .to(c, { opacity: 0, duration: .08 }, t0 + .48);
    });
    tl.to('#puffs circle', { keyframes: [{ opacity: .38, scale: 1, duration: .5 }, { opacity: 0, scale: 1.5, duration: .7 }], stagger: .25, transformOrigin: '50% 50%' }, 7.1)
      .to(gms, { '--speck': 1, duration: 1.2, stagger: .05 }, 7.1)
      .to('#shaker', { rotation: 40, duration: .35, ease: 'power2.out' }, 8.35)
      .to('#shaker', { x: POUR.shaker.x - 340, y: POUR.shaker.y - 60, rotation: -20, duration: .5, ease: 'power2.in' }, 8.6);
    // La cuchara revuelve
    const C = { x: 300, y: 428 }, R = { x: 78, y: 16 };
    const loop = Array.from({ length: 17 }, (_, k) => { const a = Math.PI * 2 * k / 8; return { x: C.x + Math.cos(a) * R.x, y: C.y + Math.sin(a) * R.y, rotation: 26 + Math.sin(a) * 8, duration: .07 }; });
    tl.to('#spoon', { opacity: 1, duration: .05 }, 8.7)
      .to('#spoon', { x: C.x + R.x, y: C.y - 40, rotation: 26, duration: .45, ease: 'power2.out' }, 8.7)
      .to('#spoon', { y: C.y, duration: .2, ease: 'power1.in' }, 9.15)
      .to('.spoon-chamoy', { opacity: .9, duration: .3 }, 9.3)
      .to('#spoon', { keyframes: loop }, 9.35);
    gms.forEach((g, i) => tl.to(g, { keyframes: [{ x: (i % 2 ? 14 : -14), rotation: (i % 2 ? 40 : -40), duration: .3 }, { x: (i % 2 ? -10 : 10), rotation: (i % 2 ? -25 : 25), duration: .3 }, { x: 0, rotation: 0, duration: .3 }] }, 9.4 + (i % 4) * .05));
    tl.to('#spoon', { x: 760, y: -140, rotation: 48, duration: .55, ease: 'power2.in' }, 10.55)
      .to('#spoon', { opacity: 0, duration: .05 }, 11.05);

    // 4. Directo a tu bolsa
    const T4 = 11.1, move = { x: -82, y: 40 };
    const bagC = { x: 430, y: 240 }, mouthY = bagC.y - 160 * .78;
    tl.to('#bowlAll', { x: move.x, y: move.y, duration: .6, ease: 'power2.inOut' }, T4)
      .to('#pbag', { y: -60, duration: .75, ease: 'back.out(1.3)' }, T4 + .15)
      .to('#mouth', { scaleY: 1, duration: .25, ease: 'back.out(2)' }, T4 + .8);
    gms.forEach((g, i) => {
      const h = HEAP[i];
      const tx = bagC.x - move.x - h[1] + (i % 3 - 1) * 18, ty = mouthY - move.y - h[2];
      tl.to(g, { keyframes: [
        { x: tx * .5, y: ty - 34 - (i % 3) * 16, rotation: (i % 2 ? 1 : -1) * 200, duration: .3, ease: 'power2.out' },
        { x: tx, y: ty + 4, scale: .55, rotation: (i % 2 ? 1 : -1) * 360, duration: .26, ease: 'power2.in' },
        { y: ty + 40, scale: .35, opacity: 0, duration: .12 }
      ] }, T4 + 1.05 + i * .08);
    });
    tl.to('#pbag', { keyframes: [{ y: -54, duration: .1 }, { y: -60, duration: .1 }], repeat: 3 }, T4 + 1.4)
      .to('#bowlAll', { y: move.y + 300, opacity: 0, duration: .6, ease: 'power2.in' }, T4 + 2.2)
      .to('#pbag', { x: 0, y: 20, scale: 1, duration: .7, ease: 'power2.inOut' }, T4 + 2.45)
      .to('#bagshadow', { opacity: 1, duration: .5 }, T4 + 2.7)
      .to('#slider', { opacity: 1, duration: .05 }, T4 + 3.15)
      .to('#zip', { strokeDashoffset: 0, duration: .45, ease: 'power1.inOut' }, T4 + 3.15)
      .to('#slider', { attr: { x: 86 }, duration: .45, ease: 'power1.inOut' }, T4 + 3.15)
      .to('#mouth', { scaleY: 0, duration: .4, ease: 'power2.in' }, T4 + 3.15)
      .to('#pbag', { keyframes: [{ rotation: -7, duration: .1 }, { rotation: 6, duration: .1 }, { rotation: -4, duration: .1 }, { rotation: 0, duration: .1 }] }, T4 + 3.65)
      .to('#stamp', { scale: 1, rotation: 10, duration: .5, ease: 'back.out(3)' }, T4 + 3.85)
      .to('#sparks use', { scale: 1, rotation: 90, duration: .45, stagger: .06, ease: 'back.out(3)' }, T4 + 3.95)
      .to({}, { duration: .7 }, T4 + 4.4);

    const marks = [0, 2.4, 5.9, T4];
    const total = tl.duration();
    let cur = 0;
    ScrollTrigger.create({
      trigger: '#asi', start: 'top top', end: () => '+=' + window.innerHeight * 4.6,
      pin: '.process-pin', scrub: .8, animation: tl, anticipatePin: 1,
      onUpdate: s => {
        const t = s.progress * total;
        let k = 0; marks.forEach((m, i) => { if (t >= m - .05) k = i; });
        if (k !== cur) { cur = k; steps.forEach((li, i) => li.classList.toggle('is-on', i === k)); }
        meterEl.style.height = (s.progress * 100).toFixed(1) + '%';
      }
    });
    gsap.from('.process-title, .process .kicker', { y: 40, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '#asi', start: 'top 70%' } });
  }

  let showST = null;
  function showcase() {
    const slides = $$('#show .slide');
    const N = slides.length;
    const dots = $$('#show-dots button');
    const T = i => i * 2;
    const total = T(N - 1) + 1.2;
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    slides.forEach((s, i) => {
      gsap.set(s, { clipPath: i === 0 ? 'circle(150% at 50% 60%)' : 'circle(0% at 50% 60%)' });
      if (i === 0) return;
      const a = T(i) - 1, prev = slides[i - 1];
      tl.to(s, { clipPath: 'circle(150% at 50% 60%)', duration: .9, ease: 'power2.inOut' }, a)
        .to($('.bag-in', prev), { yPercent: -60, rotation: 18, scale: .8, duration: .8, ease: 'power2.in' }, a)
        .from($$('.ch', s), { yPercent: 115, duration: .5, stagger: .03, ease: 'power3.out' }, a + .3)
        .from($('.bag-in', s), { yPercent: 70, rotation: -30, scale: .6, duration: .7, ease: 'back.out(1.4)' }, a + .2)
        .from($$('.fl', s), { scale: 0, duration: .4, stagger: .04, ease: 'back.out(2)' }, a + .45)
        .from([...$$('.slide-info > *', s), ...$$('.slide-buy > *', s), $('.slide-num', s)], { y: 30, opacity: 0, duration: .4, stagger: .03 }, a + .5);
    });
    tl.to({}, { duration: Math.max(0, total - tl.duration()) });

    let cur = 0, inView = false, lastT = 0;
    const setActive = k => {
      if (k === cur) return; cur = k;
      slides.forEach((s, i) => { s.classList.toggle('is-active', i === k); s.inert = i !== k; });
      dots.forEach((d, i) => d.setAttribute('aria-current', i === k));
    };
    // La cinta de cada sabor se enreda sola en la bolsa cuando la bolsa ya llegó a su puesto,
    // y se desenreda rápido apenas la bolsa empieza a irse.
    const syncRibbons = () => {
      const t = lastT;
      ribs.slides.forEach((rb, j) => {
        const covered = (j > 0 && t < T(j) - 1) || (j < N - 1 && t > T(j + 1) - .1);
        const show = inView && j === cur && (j === 0 || t >= T(j) - .12) && (j === N - 1 || t <= T(j + 1) - 1);
        if (covered) { if (rb.st.p > 0) rb.reset(); rb.live = false; return; }
        if (show) { if (rb.st.p < 1 && !(rb.tw && rb.tw.isActive() && rb.dir === 1)) rb.draw(1.9); }
        else if (rb.st.p > 0 && !(rb.tw && rb.tw.isActive() && rb.dir === -1)) rb.undraw(.45);
        rb.live = rb.st.p > 0 || show;
      });
      slides.forEach((s, j) => s.classList.toggle('m-on', inView && j === cur && (j === 0 || t >= T(j) - .3) && (j === N - 1 || t <= T(j + 1) - 1)));
    };
    slides.forEach((s, i) => { s.inert = i !== 0; });
    showST = ScrollTrigger.create({
      trigger: '#gomitas', start: 'top top', end: () => '+=' + window.innerHeight * N * 1.1,
      pin: true, scrub: .7, animation: tl, anticipatePin: 1,
      onUpdate: s => {
        const t = lastT = s.progress * tl.duration();
        let k = 0; for (let i = 1; i < N; i++) if (t >= T(i) - .45) k = i;
        setActive(k);
        syncRibbons();
      }
    });
    ScrollTrigger.create({
      trigger: '#gomitas', start: 'top 45%', end: () => showST.end + window.innerHeight * .6,
      onToggle: s => { inView = s.isActive; syncRibbons(); }
    });
    goSlide = i => {
      const y = showST.start + (T(i) + .05) / tl.duration() * (showST.end - showST.start);
      const far = Math.abs(y - window.scrollY) > window.innerHeight * 2;
      if (lenis) lenis.scrollTo(y, { duration: far ? 1.8 : 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' });
    };
    $('#show-dots').addEventListener('click', e => {
      const b = e.target.closest('[data-dot]'); if (!b) return;
      goSlide(+b.dataset.dot);
    });
    gsap.from($$('.ch', slides[0]), { yPercent: 115, duration: .9, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: '#gomitas', start: 'top 75%' } });
    gsap.from($('.bag-in', slides[0]), { yPercent: 50, rotation: -20, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#gomitas', start: 'top 75%' } });
  }

  function dulces() {
    const track = $('#dulces-track');
    let dd = null;
    ScrollTrigger.addEventListener('refreshInit', () => { dd = null; });
    const dist = () => (dd === null ? (dd = Math.max(0, track.scrollWidth - window.innerWidth)) : dd);
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.to(track, { x: () => -dist() }, 0).to('.dulces-bg', { xPercent: -35 }, 0);
    ScrollTrigger.create({ trigger: '#dulces', start: 'top top', end: () => '+=' + (dist() + window.innerHeight * .3), pin: '.dulces-pin', scrub: .6, animation: tl, anticipatePin: 1, invalidateOnRefresh: true });
    gsap.from('.dulces-head > *', { y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#dulces', start: 'top 70%' } });
    gsap.from('.candy-w', { y: 120, rotation: 12, opacity: 0, stagger: .06, duration: .8, ease: 'back.out(1.4)', clearProps: 'transform', scrollTrigger: { trigger: '#dulces', start: 'top 60%' } });
  }

  function combos() {
    const cards = $$('.combo');
    cards.forEach((c, i) => {
      if (i === cards.length - 1) return;
      // La tarjeta de atrás se encoge un poquito y sube, como un mazo de cartas, sin oscurecerse
      gsap.fromTo(c, { scale: 1, y: 0 }, { scale: .94, y: -12, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 80%', end: 'top 30%', scrub: true } });
    });
    gsap.from('.combos-head > *', { y: 50, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '#combos', start: 'top 70%' } });
    cards.forEach(c => gsap.from($$('.it-in', c), { scale: 0, rotation: -40, stagger: .08, duration: .7, ease: 'back.out(1.8)', scrollTrigger: { trigger: c, start: 'top 75%' } }));
  }

  function reveals() {
    // Fruta
    gsap.from('.antojos-giant span', { xPercent: 20, ease: 'none', scrollTrigger: { trigger: '#antojos', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.from('.fruit-img', { y: 160, rotation: -18, scale: .7, opacity: 0, duration: 1.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '#antojos', start: 'top 65%' } });
    gsap.from('.fruit-ring', { scale: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#antojos', start: 'top 65%' } });
    gsap.from('.builder', { y: 80, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.builder', start: 'top 85%' } });
    gsap.to('.fruit-img', { yPercent: -10, rotation: 6, ease: 'none', scrollTrigger: { trigger: '#antojos', start: 'top bottom', end: 'bottom top', scrub: .8 } });
    // Paquete
    gsap.from('.paquete-head > *', { y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#paquete', start: 'top 70%' } });
    gsap.from('.bag', { y: 60, rotation: () => gsap.utils.random(-14, 14), opacity: 0, stagger: .06, duration: .7, ease: 'back.out(1.6)', clearProps: 'transform', scrollTrigger: { trigger: '#bags', start: 'top 85%' } });
    gsap.from('.addon', { y: 50, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#adds', start: 'top 85%' } });
    gsap.to('#paquete .pat', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '#paquete', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    // Carta
    gsap.from('.carta-head > *', { y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#carta', start: 'top 70%' } });
    // Domicilios: la moto cruza Pasto mientras se baja la página
    gsap.from('.envios-head > *', { y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#domicilios', start: 'top 65%' } });
    gsap.from('.ec', { y: 60, opacity: 0, rotation: k => [-4, 3, -3, 4][k % 4], stagger: .09, duration: .7, ease: 'back.out(1.5)', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.envios-grid', start: 'top 82%' } });
    gsap.from('.pagos h3, .pagos li, .pagos p', { y: 24, opacity: 0, stagger: .05, duration: .5, ease: 'power3.out', scrollTrigger: { trigger: '.pagos', start: 'top 88%' } });
    const ruta = $('.ruta'), moto = $('.moto'), meta = () => ruta.offsetWidth * (window.innerWidth <= 760 ? .7 : .83) - moto.getBoundingClientRect().width;
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ruta, start: 'top 98%', end: 'bottom 52%', scrub: .6, invalidateOnRefresh: true } })
      .fromTo(moto, { x: () => -moto.getBoundingClientRect().width * .6 }, { x: meta, duration: 1 }, 0)
      .fromTo('.rueda', { rotation: 0, svgOrigin: k => (k ? '190 156' : '58 156') }, { rotation: 1100, duration: 1 }, 0)
      .fromTo('.pin', { scale: 0, transformOrigin: '50% 100%' }, { scale: 1, duration: .12, ease: 'back.out(3)' }, .86);
    // Al por mayor: los tazones caen dentro de la caja
    gsap.from('.mayor-copy > :not(.mayor-list), .mayor-list li', { y: 40, opacity: 0, stagger: .07, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#mayoristas', start: 'top 60%' } });
    gsap.timeline({ scrollTrigger: { trigger: '#mayor-art', start: 'top 68%' } })
      .from('.mayor-sun', { scale: 0, rotation: -60, duration: .9, ease: 'expo.out' }, 0)
      .from('.box-front, .box-back, .box-seal', { y: 70, opacity: 0, duration: .6, ease: 'back.out(1.6)' }, .1)
      .from('.mb', { y: () => -$('#mayor-art').offsetHeight * .8, rotation: () => gsap.utils.random(-18, 18), opacity: 0, stagger: .15, duration: .75, ease: 'bounce.out' }, .45)
      .from('.mayor-chili', { x: k => k ? 80 : -80, rotation: k => k ? 120 : -120, opacity: 0, duration: .7, ease: 'back.out(1.5)' }, .9)
      .fromTo('.box-front', { scaleY: 1 }, { scaleY: .95, transformOrigin: '50% 100%', duration: .09, repeat: 5, yoyo: true, ease: 'none' }, .82);
    // Preguntas
    gsap.from('.faq-head > *', { y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '#preguntas', start: 'top 65%' } });
    gsap.from('.faq-item', { y: 50, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.faq-list', start: 'top 82%' } });
  }

  function finalScene() {
    const wrap = $('.final .rib-wrap');
    const rb = ribs.final;
    const drop = document.createElement('div');
    drop.className = 'final-drop';
    drop.innerHTML = '<svg viewBox="0 0 60 80"><use href="#drop"/></svg>';
    drop.style.cssText = 'position:absolute;z-index:3;width:clamp(28px,3vw,44px);aspect-ratio:60/80;left:0;top:0;opacity:0;pointer-events:none';
    $('.final').appendChild(drop);
    const placeDrop = () => {
      const svg = [...$$('svg', wrap)].find(s => getComputedStyle(s).display !== 'none');
      if (!svg) return;
      const p = $('.rib-c', svg), L = p.getTotalLength(), pt = p.getPointAtLength(L);
      const m = p.getScreenCTM(), sec = $('.final').getBoundingClientRect();
      const x = pt.x * m.a + pt.y * m.c + m.e - sec.left, y = pt.x * m.b + pt.y * m.d + m.f - sec.top;
      drop.style.left = (x - drop.offsetWidth / 2) + 'px'; drop.style.top = (y - drop.offsetHeight * .25) + 'px';
    };
    let dropped = false;
    ScrollTrigger.create({
      trigger: '.final', start: 'top 75%', end: 'top 5%', scrub: .6,
      animation: gsap.to(rb.st, { p: 1, ease: 'none', onUpdate: rb.render }),
      onToggle: s => { rb.live = s.isActive || s.progress >= 1; },
      onUpdate: s => {
        if (s.progress > .98 && !dropped) {
          dropped = true; placeDrop();
          gsap.fromTo(drop, { opacity: 1, y: 0, scale: .2 }, { scale: 1, duration: .35, ease: 'back.out(2)' });
          gsap.to(drop, { y: () => ($('.final-title').getBoundingClientRect().top - drop.getBoundingClientRect().top) + 10, duration: .7, delay: .4, ease: 'power2.in', onComplete: () => {
            gsap.to(drop, { scaleY: .3, scaleX: 1.6, opacity: 0, duration: .25 });
            gsap.fromTo('.final-title .ch', { y: 0 }, { y: 14, duration: .12, yoyo: true, repeat: 1, stagger: .02, ease: 'power2.out' });
          } });
        } else if (s.progress < .5 && dropped) { dropped = false; gsap.set(drop, { opacity: 0, y: 0 }); }
      }
    });
    gsap.from('.final .ch', { yPercent: 115, stagger: .03, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '.final-in', start: 'top 80%' } });
    gsap.from('.final-in .kicker, .final-in .btns, .info-card', { y: 40, opacity: 0, stagger: .1, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.final-in', start: 'top 75%' } });
  }

  /* ---------------------------------------------------------------------
     ARRANQUE
     --------------------------------------------------------------------- */
  buildDefs();
  renderShow();
  renderDulces();
  renderCombos();
  renderBuilder();
  renderPaquete();
  renderCarta();
  bindFaq();
  buildStage();

  $$('[data-pattern]').forEach(el => makePattern(el, +el.dataset.pattern || 11));
  navidad();
  $$('[data-floaters]').forEach(el => makeFloaters(el, el.dataset.floaters));
  const ribs = { hero: null, slides: [], final: null };
  $$('.hero-title .fit').forEach(el => { el.dataset.group = 'hero'; el.dataset.maxh = '.2'; });
  $$('.final-title .fit').forEach(el => { el.dataset.group = 'final'; el.dataset.maxh = '.2'; });
  $('.antojos-giant .fit').dataset.maxh = '.3';
  splitChars();
  fitAll();
  layout();
  $$('[data-ribbon]').forEach(el => {
    const front = el.parentElement.querySelector(':scope > [data-ribbon-front]');
    const kind = el.dataset.ribbon;
    if (kind === 'hero') ribs.hero = makeDynRibbon(el, front, heroGeo);
    else if (kind === 'final') ribs.final = makeDynRibbon(el, null, () => finalGeo(el));
    else { const slide = el.closest('.slide'); ribs.slides.push(makeDynRibbon(el, front, () => slideGeo(slide))); }
  });
  $$('[data-drip]').forEach((el, i) => makeDrip(el, 31 + i * 7));
  $$('.papel').forEach(makePapel);
  $$('[data-tape]').forEach(el => {
    const words = XMAS ? ['Feliz Navidad', 'Dulce', 'Ácido', 'Picantico', 'Regala Chilito Bites', 'Chamoy', 'Tajín', 'Domicilios a todo Pasto']
      : ['Dulce', 'Ácido', 'Picantico', 'Chamoy', 'Tajín', 'Domicilios a todo Pasto', 'Pica rico'];
    const sep = XMAS ? '<em><i class="xsep"></i></em>' : '<em>✦</em>';
    const one = words.map(w => `<span>${w}</span><span>${sep}</span>`).join('');
    el.innerHTML = one + one + one + one;
  });
  $$('[data-wa]').forEach(a => { a.href = waLink('¡Hola, Chilito Bites! 🌶️ Quiero hacer un pedido'); });

  bindCart();
  bindNav();
  status();
  setInterval(status, 60000);

  if (motion) {
    intro(heroIn);
    animate();
    if (XMAS) setTimeout(nieve, 1400);
  } else {
    $('#loader').remove();
    [ribs.hero, ribs.final, ...ribs.slides].forEach(rb => rb && rb.full());
  }

  // Recalcula tamaños cuando cargan las letras y las fotos, o al girar el celular
  const sig = () => `${window.innerWidth}x${window.innerHeight}|${document.fonts ? document.fonts.status : ''}`;
  let lastSig = sig();
  const doRefresh = () => {
    const now = sig();
    if (now === lastSig && doRefresh.done) return;
    lastSig = now; doRefresh.done = true;
    fitAll(); layout(); [ribs.hero, ribs.final, ...ribs.slides].forEach(rb => rb && rb.rebuild());
  };
  doRefresh.done = document.fonts ? document.fonts.status === 'loaded' : true;
  // Con animaciones, ScrollTrigger se recalcula solo (al cargar las fotos y al cambiar el tamaño de la pantalla);
  // justo antes de cada recálculo se ajustan los textos y las cintas, así se mide todo una sola vez
  if (motion) ScrollTrigger.addEventListener('refreshInit', doRefresh);
  let refT;
  const refresh = () => {
    clearTimeout(refT);
    refT = setTimeout(() => {
      if (sig() === lastSig && doRefresh.done) return;
      if (motion && doc.classList.contains('armada')) ScrollTrigger.refresh(); // llama a doRefresh primero
      else doRefresh(); // la página todavía se está armando: al terminar se mide todo (medirTodo)
    }, 40);
  };
  medirTodo = () => { if (!document.fonts || document.fonts.status === 'loaded') setTimeout(() => ScrollTrigger.refresh(), 0); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  if (!motion) {
    window.addEventListener('load', refresh);
    let rw = window.innerWidth;
    window.addEventListener('resize', () => {
      if (Math.abs(window.innerWidth - rw) < 2) return;
      rw = window.innerWidth;
      clearTimeout(window._fitT);
      window._fitT = setTimeout(refresh, 150);
    });
  }
})();
