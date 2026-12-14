// Plantilla común de Cartografía del Poder: mapa animado, tarjetas, subtítulos y cierre.
// Cada vídeo define sus datos (cámara, etiquetas, capas, tarjetas) y reutiliza estas piezas.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile, delayRender, continueRender} from 'remotion';
import {geoMercator, geoPath, geoGraticule10} from 'd3-geo';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import paises from '../public/paises.json';
import planchas from '../public/relieve/planchas.json';
import ccaa from '../public/espana-ccaa.json';

// ---------- Relieve sombreado (scripts/relieve.py) ----------
// Planchas en Web Mercator, gris con 128 = llano: se mezclan en «overlay» sobre la tierra.
const PLANCHAS = [['mundo', 999, 120], ['europa', 70, 40], ['iberia', 22, 12]];   // [nombre, ancho máx., ancho de fundido]
const cargadas = {};
function precargar(nombre) {
  if (cargadas[nombre]) return;
  const h = delayRender('relieve ' + nombre);
  const img = new Image();
  img.onload = img.onerror = () => continueRender(h);
  img.src = staticFile(planchas[nombre].archivo);
  cargadas[nombre] = img;
}
export const REGIONES = {ccaa};

// Caja de cada país (se calcula una vez) para dibujar solo los visibles en cada fotograma
function caja(c, b = [180, 90, -180, -90]) {
  if (typeof c[0] === 'number') { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); return b; }
  c.forEach((x) => caja(x, b)); return b;
}
const CAJAS = paises.features.map((f) => caja(f.geometry.coordinates));

// ---------- Temas de diseño (rotan entre vídeos) ----------
const BASE = {
  fondo: '#08121d', mar: '#0b1a2a', tierra: '#18293b', borde: '#2c4560', grat: '#16304a',
  resalte: '#2f4d6e', oro: '#f0b429', oroSuave: 'rgba(240,180,41,0.25)', rojo: '#e5484d',
  texto: '#f4f1ea', gris: '#8ea3ba', agua: '#7fa6cc', trazo: 'rgba(5,12,20,0.85)',
  tarjeta: 'rgba(10,22,36,0.82)', vineta: 0.75, oscuro: '#050b12', barra: '#1d3147', barraB: '#5c7fa3',
  font: 'Inter, sans-serif', titulo: 'Inter, sans-serif', pesoTitulo: 900, mayus: true, radio: 28,
};
export const TEMAS = {
  // Azul noche y oro: el diseño original
  noche: BASE,
  // Atlas antiguo: papel, tinta y rojo; títulos con serifa
  papel: {...BASE, fondo: '#e9dfc8', mar: '#c9d6d2', tierra: '#efe5cd', borde: '#9d8b6a', grat: '#b7c4bf',
    resalte: '#e2b47c', oro: '#b3261e', oroSuave: 'rgba(179,38,30,0.22)', rojo: '#8c1c13', texto: '#231c14',
    gris: '#6d604c', agua: '#4f6f78', trazo: 'rgba(245,238,222,0.9)', tarjeta: 'rgba(249,243,229,0.93)',
    vineta: 0.35, oscuro: '#e9dfc8', barra: '#ddd0b3', barraB: '#8a7a5c',
    font: 'Inter, sans-serif', titulo: '"Playfair Display", serif', pesoTitulo: 900, mayus: false, radio: 6},
  // Sala de situación: negro, verde radar
  radar: {...BASE, fondo: '#020806', mar: '#04100c', tierra: '#0a2219', borde: '#1d5e46', grat: '#0c2a1f',
    resalte: '#11553e', oro: '#39f29b', oroSuave: 'rgba(57,242,155,0.22)', rojo: '#ff4d4d', texto: '#e3fff2',
    gris: '#7fb8a2', agua: '#3f8f73', trazo: 'rgba(0,6,4,0.9)', tarjeta: 'rgba(3,16,11,0.85)', oscuro: '#010403',
    barra: '#0f2a20', barraB: '#2f7a5d', font: '"Space Grotesk", sans-serif', titulo: '"Space Grotesk", sans-serif',
    pesoTitulo: 700, radio: 4},
  // Conflicto: carbón y naranja; títulos condensados
  brasa: {...BASE, fondo: '#100d0c', mar: '#191413', tierra: '#2a2220', borde: '#4d3e38', grat: '#241c1a',
    resalte: '#5b3626', oro: '#ff7a1a', oroSuave: 'rgba(255,122,26,0.25)', rojo: '#ff3b30', texto: '#f7f0ea',
    gris: '#b3a197', agua: '#8f7a70', trazo: 'rgba(10,6,5,0.88)', tarjeta: 'rgba(24,18,16,0.85)', oscuro: '#080605',
    barra: '#33261f', barraB: '#8a6a5a', font: 'Inter, sans-serif', titulo: 'Oswald, sans-serif', pesoTitulo: 700, radio: 10},
  // Frío: azul glaciar y cian
  glaciar: {...BASE, fondo: '#03111d', mar: '#072033', tierra: '#143750', borde: '#3c6e8e', grat: '#0d2c42',
    resalte: '#286a92', oro: '#7fe3ff', oroSuave: 'rgba(127,227,255,0.22)', rojo: '#ff6b6b', texto: '#eef8ff',
    gris: '#9cc1d6', agua: '#7fb6d6', trazo: 'rgba(2,10,18,0.88)', tarjeta: 'rgba(6,26,42,0.82)', oscuro: '#020b14',
    barra: '#123049', barraB: '#4f87a8', font: 'Montserrat, sans-serif', titulo: 'Montserrat, sans-serif', pesoTitulo: 900, radio: 20},
};
export const C = BASE;              // colores por defecto (para datos fuera de componentes)
const TemaCtx = createContext(BASE);
export const TemaProvider = ({tema = 'noche', children}) => <TemaCtx.Provider value={TEMAS[tema] || BASE}>{children}</TemaCtx.Provider>;
export const useTema = () => useContext(TemaCtx);
export const FONT = 'Inter, sans-serif';
export const FPS = 30;
export const W = 1080, H = 1920;
const easeIO = Easing.bezier(0.65, 0, 0.35, 1);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

export const ventana = (t, a, b, f = 0.4) =>
  Math.min(interpolate(t, [a, a + f], [0, 1], CL), interpolate(t, [b - f, b], [1, 0], CL));
export const sube = (t, a, b, ease = Easing.out(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...CL, easing: ease});

// Cámara: lista de [segundo, lon, lat, ancho en grados]; zoom interpolado en escala logarítmica
export function camara(cam, t) {
  if (t <= cam[0][0]) return cam[0].slice(1);
  for (let i = 0; i < cam.length - 1; i++) {
    const [t0, x0, y0, w0] = cam[i], [t1, x1, y1, w1] = cam[i + 1];
    if (t >= t0 && t <= t1) {
      const p = easeIO((t - t0) / (t1 - t0));
      return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * p)];
    }
  }
  return cam[cam.length - 1].slice(1);
}

function puntoEn(pts, u) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let obj = u * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (obj <= seg[i]) { const k = obj / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; }
    obj -= seg[i];
  }
  return pts[pts.length - 1];
}

function mezcla(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
}

/**
 * Mapa animado.
 * resalte: {ISO3: [desde, hasta, color?]}
 * etiquetas: [{p:[lon,lat], txt, a, b, tam, oro?, rojo?, agua?}]
 * lineas: [{pts, a, b, dibujo:[a,b]?, color?, ancho?, discontinua?, particulas?:{n, vel}}]
 * marcadores: [{p, a, b, tipo:'pulso'|'explosion', color?}]
 * atenuar: [[a, b, opacidad]]
 * relieve: intensidad del relieve sombreado (0 = sin relieve; 0.5-0.9 recomendado)
 * regiones: [{capa:'ccaa', a, b, valores:{id: color}}] coropleta por comunidades (colores ya calculados);
 *   si Canarias queda fuera de cuadro se dibuja en un recuadro
 */
export const Mapa = ({t, cam, resalte = {}, etiquetas = [], lineas = [], marcadores = [], atenuar = [], relieve = 0, regiones = []}) => {
  const regs = Array.isArray(regiones) ? regiones : regiones ? [regiones] : [];
  const C = useTema();
  const {width: W, height: H} = useVideoConfig();
  const [lon, lat, ancho] = camara(cam, t);
  const proy = geoMercator().center([lon, lat]).scale(W / (ancho * Math.PI / 180)).translate([W / 2, H * (H > W ? 0.44 : 0.5)]);
  const camino = geoPath(proy);
  // límites visibles (con margen) para descartar países fuera de cuadro
  const [lo0, la0] = proy.invert([-W * 0.3, H * 1.3]);
  const [lo1, la1] = proy.invert([W * 1.3, -H * 0.3]);
  const visible = (i) => { const b = CAJAS[i]; return !(b[2] < lo0 || b[0] > lo1 || b[3] < la0 || b[1] > la1) || ancho > 120; };
  const linea = (pts) => 'M' + pts.map((p) => proy(p).map((v) => v.toFixed(1)).join(',')).join('L');
  const oscuro = Math.max(0, ...atenuar.map(([a, b, o]) => ventana(t, a, b, 0.5) * o));
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="vin" cx="50%" cy={H > W ? "44%" : "50%"} r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity={C.vineta} />
        </radialGradient>
        <filter id="brillo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {relieve > 0 && <clipPath id="tierra">{paises.features.map((f, i) => visible(i) ? <path key={i} d={camino(f)} /> : null)}</clipPath>}
      </defs>
      <rect width={W} height={H} fill={C.mar} />
      <path d={camino(geoGraticule10())} fill="none" stroke={C.grat} strokeWidth={1} />
      {paises.features.map((f, i) => {
        if (!visible(i)) return null;
        // resalte: [desde, hasta, color] o lista de ventanas [[desde, hasta, color], ...]
        const rr = resalte[f.properties.iso];
        const ws = rr ? (Array.isArray(rr[0]) ? rr : [rr]) : [];
        let k = 0, r = null;
        ws.forEach((w) => { const kk = ventana(t, w[0], w[1], 0.6); if (kk > k) { k = kk; r = w; } });
        return <path key={i} d={camino(f)} fill={k > 0 ? mezcla(C.tierra, r[2] || C.resalte, k) : C.tierra}
          stroke={k > 0.01 ? mezcla(C.borde, '#9cc3e8', k) : C.borde} strokeWidth={k > 0.01 ? 1.2 + k * 1.6 : 1} />;
      })}
      {regs.map((rg, j) => {
        const k = ventana(t, rg.a, rg.b, 0.6);
        if (k <= 0) return null;
        return <g key={'rg' + j}>{REGIONES[rg.capa || 'ccaa'].features.map((f, i) => {
          const v = rg.valores[f.properties.id];
          return <path key={i} d={camino(f)} fill={v ? mezcla(C.tierra, v, k) : C.tierra}
            stroke={C.borde} strokeWidth={1.2} strokeOpacity={k} />;
        })}</g>;
      })}
      {relieve > 0 && (() => {
        const capas = [];
        PLANCHAS.forEach(([n, max, fundido]) => {
          const op = n === 'mundo' ? 1 : interpolate(ancho, [max - fundido, max], [1, 0], CL);
          const [pl0, pb0, pl1, pb1] = planchas[n].lim;
          if (op <= 0 || lo1 < pl0 || lo0 > pl1 || la1 < pb0 || la0 > pb1) return;
          precargar(n);
          const [x0, y0] = proy([pl0, pb1]); const [x1, y1] = proy([pl1, pb0]);
          capas.push(<image key={n} href={staticFile(planchas[n].archivo)} x={x0} y={y0} width={x1 - x0} height={y1 - y0}
            preserveAspectRatio="none" opacity={op} />);
        });
        return (
          <g style={{mixBlendMode: 'overlay'}} opacity={relieve} clipPath="url(#tierra)">
            <rect width={W} height={H} fill="#808080" />{capas}
          </g>
        );
      })()}
      {lineas.map((l, i) => {
        const k = ventana(t, l.a, l.b, 0.4);
        if (k <= 0) return null;
        const col = l.color || C.oro;
        const d = l.dibujo ? sube(t, l.dibujo[0], l.dibujo[1]) : 1;
        return (
          <g key={i} opacity={k}>
            <path d={linea(l.pts)} stroke={col} strokeWidth={l.ancho || 6} fill="none" strokeLinecap="round"
              opacity={l.particulas ? 0.3 : 1} pathLength={1}
              strokeDasharray={l.discontinua ? '0.012 0.01' : '1'} strokeDashoffset={l.discontinua ? 0 : 1 - d}
              filter={l.particulas ? undefined : 'url(#brillo)'} />
            {l.particulas && Array.from({length: l.particulas.n}).map((_, j) => {
              const [x, y] = proy(puntoEn(l.pts, ((t * l.particulas.vel) + j / l.particulas.n) % 1));
              return <circle key={j} cx={x} cy={y} r={7} fill={col} filter="url(#brillo)" />;
            })}
          </g>
        );
      })}
      {marcadores.map((m, i) => {
        const k = ventana(t, m.a, m.b, 0.3);
        if (k <= 0) return null;
        const [x, y] = proy(m.p);
        const col = m.color || C.oro;
        if (m.tipo === 'explosion') {
          const e = sube(t, m.a, m.a + 0.8);
          return (
            <g key={i} opacity={k}>
              <circle cx={x} cy={y} r={10 + e * 70} fill={col} opacity={(1 - e) * 0.5} />
              <circle cx={x} cy={y} r={14} fill={col} filter="url(#brillo)" />
              <path d={`M${x - 16},${y - 16}L${x + 16},${y + 16}M${x + 16},${y - 16}L${x - 16},${y + 16}`} stroke="#fff" strokeWidth={4} />
            </g>
          );
        }
        const p = (t * 0.9) % 1;
        return (
          <g key={i} opacity={k}>
            <circle cx={x} cy={y} r={14 + p * 70} fill="none" stroke={col} strokeWidth={4} opacity={1 - p} />
            <circle cx={x} cy={y} r={14 + ((p + 0.5) % 1) * 70} fill="none" stroke={col} strokeWidth={3} opacity={1 - ((p + 0.5) % 1)} />
            <circle cx={x} cy={y} r={11} fill={col} filter="url(#brillo)" />
          </g>
        );
      })}
      {etiquetas.map((e, i) => {
        const k = ventana(t, e.a, e.b, 0.45);
        if (k <= 0) return null;
        const [x, y] = proy(e.p);
        const ls = e.txt.split('\n');
        return (
          <text key={i} x={x} y={y - (ls.length - 1) * e.tam * 0.55 + (1 - k) * 18} opacity={k} textAnchor="middle"
            fontFamily={C.font} fontSize={e.tam} fontWeight={e.agua ? 400 : 800} fontStyle={e.agua ? 'italic' : 'normal'}
            letterSpacing={e.agua ? 1 : 3} fill={e.rojo ? C.rojo : e.oro ? C.oro : e.agua ? C.agua : C.texto}
            style={{paintOrder: 'stroke', stroke: C.trazo, strokeWidth: 8}}>
            {ls.map((l, j) => <tspan key={j} x={x} dy={j ? e.tam * 1.1 : 0}>{l}</tspan>)}
          </text>
        );
      })}
      <rect width={W} height={H} fill="url(#vin)" />
      {regs.length > 0 && (() => {
        const can = REGIONES.ccaa.features.find((f) => f.properties.id === 'Canarias');
        const [cx, cy] = proy([-15.6, 28.3]);
        if (cx > -50 && cx < W + 50 && cy > -50 && cy < H + 50) return null;   // ya se ve en el mapa
        const k = Math.max(...regs.map((rg) => ventana(t, rg.a, rg.b, 0.6)));
        if (k <= 0) return null;
        const hz = W > H;
        const bw = hz ? 380 : 330, bh = hz ? 190 : 165, bx = hz ? 60 : 40, by = hz ? H - 360 : 300;
        const p2 = geoMercator().fitExtent([[bx + 14, by + 14], [bx + bw - 14, by + bh - 14]], can);
        const v = regs.map((rg) => rg.valores.Canarias).find(Boolean);
        return (
          <g opacity={k}>
            <rect x={bx} y={by} width={bw} height={bh} rx={12} fill={C.mar} stroke={C.borde} strokeWidth={2} />
            <path d={geoPath(p2)(can)} fill={v ? mezcla(C.tierra, v, k) : C.tierra} stroke={C.borde} strokeWidth={1.2} />
            <text x={bx + bw - 14} y={by + bh - 14} textAnchor="end" fontFamily={C.font} fontSize={22} fontWeight={700} fill={C.gris}>CANARIAS</text>
          </g>
        );
      })()}
      <rect width={W} height={H} fill={C.oscuro} opacity={oscuro} />
    </svg>
  );
};

export const Tarjeta = ({t, a, b, offset, children, y = 560, yH = 170}) => {
  const C = useTema();
  const {fps, width: W, height: H} = useVideoConfig();
  const horizontal = W > H;
  const frame = useCurrentFrame();
  const k = ventana(t, a, b, 0.35);
  if (k <= 0) return null;
  const s = spring({frame: frame - Math.round((a + offset) * fps), fps, config: {damping: 14, mass: 0.7}});
  return (
    <div style={{
      position: 'absolute', ...(horizontal ? {right: 90, width: 760, top: yH} : {left: 70, right: 70, top: y}), padding: '44px 52px', borderRadius: C.radio,
      background: C.tarjeta, border: `1.5px solid ${C.oroSuave}`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
      opacity: k, transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + s * 0.06})`, fontFamily: C.font, color: C.texto,
    }}>{children}</div>
  );
};

export function bloquesSubtitulos(palabras, max = 3) {
  const vis = palabras.map((p) => ({...p, v: p.d === undefined ? p.t : p.d})).filter((p) => p.v !== '');
  const out = []; let cur = [];
  vis.forEach((p, i) => {
    cur.push(p);
    if (/[.,:?!]$/.test(p.t) || cur.length >= max || (vis[i + 1] && vis[i + 1].s - p.e > 0.35)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out.map((b) => ({ps: b, a: b[0].s, z: b[b.length - 1].e}));
}

export const Subtitulos = ({t, bloques, fin}) => {
  const C = useTema();
  const {width: W, height: H} = useVideoConfig();
  const horizontal = W > H;
  const i = bloques.findIndex((b, j) => t >= b.a - 0.05 && t < (bloques[j + 1] ? bloques[j + 1].a - 0.05 : b.z + 0.6));
  if (i < 0 || t > fin) return null;
  const b = bloques[i];
  const ent = interpolate(t, [b.a - 0.05, b.a + 0.12], [0, 1], CL);
  return (
    <div style={{position: 'absolute', top: horizontal ? H - 190 : 1500, left: 0, width: horizontal ? W - 900 : '100%', textAlign: 'center', fontFamily: C.font,
      transform: `translateY(${(1 - ent) * 14}px)`, opacity: ent}}>
      {b.ps.map((p, j) => {
        const activa = t >= p.s - 0.03;
        const pop = interpolate(t, [p.s - 0.03, p.s + 0.12], [1.12, 1], CL);
        return (
          <span key={j} style={{
            display: 'inline-block', margin: horizontal ? '0 11px' : '0 16px', fontSize: horizontal ? 56 : 76, fontWeight: C.pesoTitulo, fontFamily: C.titulo, textTransform: C.mayus ? 'uppercase' : 'none',
            color: activa ? (t <= p.e + 0.08 ? C.oro : C.texto) : C.gris, transform: `scale(${activa ? pop : 1})`,
            textShadow: `0 0 30px ${C.trazo}`, WebkitTextStroke: `2px ${C.trazo}`, paintOrder: 'stroke fill',
          }}>{p.v.replace(/[.,:]$/, '')}</span>
        );
      })}
    </div>
  );
};

export const Cabecera = ({t, fin}) => {
  const C = useTema();
  const {width: W, height: H} = useVideoConfig();
  const horizontal = W > H;
  return (
  <div style={{position: 'absolute', top: horizontal ? 50 : 90, left: 70, ...(horizontal ? {width: 560} : {right: 70}), fontFamily: C.font, opacity: ventana(t, 0, fin, 0.5)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: C.oro}} />
      <div style={{fontSize: 28, letterSpacing: 6, color: C.texto, fontWeight: 800}}>CARTOGRAFÍA DEL PODER</div>
    </div>
    <div style={{height: 4, background: C.oroSuave, marginTop: 22, borderRadius: 2}}>
      <div style={{width: `${Math.min(100, (t / fin) * 100)}%`, height: '100%', background: C.oro, borderRadius: 2}} />
    </div>
  </div>
);
};

export const Cierre = ({t, a, creditos}) => {
  const C = useTema();
  const k = ventana(t, a, a + 99, 0.6);
  if (k <= 0) return null;
  const l = sube(t, a + 0.3, a + 1.4);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: C.font, opacity: k}}>
      <div style={{fontSize: 40, letterSpacing: 14, color: C.gris, fontWeight: 600}}>CARTOGRAFÍA</div>
      <div style={{fontSize: 40, letterSpacing: 14, color: C.gris, fontWeight: 600}}>DEL</div>
      <div style={{fontSize: 118, letterSpacing: 10, color: C.texto, fontWeight: C.pesoTitulo, fontFamily: C.titulo, lineHeight: 1.05}}>PODER</div>
      <div style={{width: 520 * l, height: 6, background: C.oro, marginTop: 26, borderRadius: 3}} />
      <div style={{fontSize: 40, color: C.oro, fontWeight: 700, letterSpacing: 2, marginTop: 40, opacity: ventana(t, a + 0.8, a + 99, 0.4)}}>UN MAPA NUEVO CADA DÍA · SÍGUENOS</div>
      <div style={{fontSize: 32, color: C.texto, marginTop: 22, opacity: ventana(t, a + 1.1, a + 99, 0.4)}}>Fuentes en la descripción</div>
      <div style={{fontSize: 26, color: C.gris, marginTop: 18, opacity: ventana(t, a + 1.4, a + 99, 0.4)}}>{creditos}</div>
    </AbsoluteFill>
  );
};

// ---------- Solo vídeos largos ----------
// Rótulo de capítulo a pantalla completa (encaja con los capítulos de la descripción)
export const Capitulo = ({t, a, b, num, titulo}) => {
  const C = useTema();
  const k = ventana(t, a, b, 0.5);
  if (k <= 0) return null;
  const l = sube(t, a + 0.2, a + 1.0);
  return (
    <AbsoluteFill style={{background: `rgba(0,0,0,${0.45 * k})`, justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 140, fontFamily: C.font, opacity: k}}>
      <div style={{fontSize: 36, letterSpacing: 12, color: C.oro, fontWeight: 700}}>CAPÍTULO {num}</div>
      <div style={{width: 380 * l, height: 6, background: C.oro, margin: '22px 0 26px', borderRadius: 3}} />
      <div style={{fontSize: 96, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.texto, lineHeight: 1.05, maxWidth: 1300,
        transform: `translateX(${(1 - l) * -40}px)`}}>{titulo}</div>
    </AbsoluteFill>
  );
};

// Pantalla final (YouTube coloca encima sus elementos: dos vídeos y el botón de suscripción)
export const PantallaFinal = ({t, a}) => {
  const C = useTema();
  const k = ventana(t, a, a + 99, 0.6);
  if (k <= 0) return null;
  const caja = (x, y, w, h, txt) => (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `3px dashed ${C.oroSuave}`, borderRadius: 18,
      display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.gris, fontSize: 30}}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{background: C.fondo, opacity: k, fontFamily: C.font}}>
      <div style={{position: 'absolute', top: 110, width: '100%', textAlign: 'center'}}>
        <div style={{fontSize: 34, letterSpacing: 14, color: C.gris, fontWeight: 600}}>CARTOGRAFÍA DEL</div>
        <div style={{fontSize: 92, letterSpacing: 10, color: C.texto, fontWeight: C.pesoTitulo, fontFamily: C.titulo}}>PODER</div>
      </div>
      {caja(170, 430, 760, 428, '')}
      {caja(990, 430, 760, 428, '')}
      <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', color: C.gris, fontSize: 28}}>Fuentes en la descripción · Producido con IA</div>
    </AbsoluteFill>
  );
};
