import React, {useMemo} from 'react';
import {
  registerRoot, Composition, AbsoluteFill, Audio, staticFile, useCurrentFrame,
  useVideoConfig, interpolate, Sequence, spring, Easing,
} from 'remotion';
import {geoMercator, geoPath, geoGraticule10} from 'd3-geo';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import paises from '../public/paises.json';
import palabras from './palabras.json';
import {Avatar, Banner} from './branding.jsx';
import {OrmuzCerrado, DUR as DUR_OC} from './ormuz-cerrado.jsx';
import {DemoLargo} from './demo-largo.jsx';
import {DemoRelieve} from './demo-relieve.jsx';
import {VideoGuion, duracion as durGuion} from './motor.jsx';
import VIDEOS from './generado/index.js';

// ---------- Identidad ----------
const C = {
  fondo: '#08121d', mar: '#0b1a2a', tierra: '#18293b', borde: '#2c4560',
  resalte: '#2f4d6e', oro: '#f0b429', oroSuave: 'rgba(240,180,41,0.25)',
  texto: '#f4f1ea', gris: '#8ea3ba',
};
const FPS = 30;
const OFFSET = 0.5;                 // la voz empieza a los 0,5 s
const DUR = 52.5;                   // duración total en segundos
const W = 1080, H = 1920;
const ORMUZ = [56.4, 26.5];
const FONT = 'Inter, sans-serif';

const t2f = (t) => Math.round((t + OFFSET) * FPS);
const easeIO = Easing.bezier(0.65, 0, 0.35, 1);

// ---------- Cámara: [segundo de narración, lon, lat, ancho en grados] ----------
const CAM = [
  [-0.5, 62, 24, 62],
  [1.0, 62, 24, 58],
  [5.6, 56.4, 26.4, 15],
  [6.6, 56.3, 26.3, 6.5],
  [10.6, 56.3, 26.3, 5.8],
  [11.6, 56.2, 24.8, 13.5],
  [14.6, 56.2, 24.8, 13],
  [15.4, 56.4, 25.6, 9],
  [23.3, 56.4, 25.6, 8],
  [24.4, 86, 18, 80],
  [31.2, 86, 18, 76],
  [32.4, 47.5, 24.5, 24],
  [41.3, 47.5, 24.5, 22],
  [42.4, 56.4, 26.4, 8],
  [46.8, 56.4, 26.4, 7],
  [48.5, 58, 25, 40],
  [52.5, 58, 25, 44],
];

function camara(t) {
  if (t <= CAM[0][0]) return CAM[0].slice(1);
  for (let i = 0; i < CAM.length - 1; i++) {
    const [t0, x0, y0, w0] = CAM[i], [t1, x1, y1, w1] = CAM[i + 1];
    if (t >= t0 && t <= t1) {
      const p = easeIO((t - t0) / (t1 - t0));
      // el zoom se interpola en escala logarítmica para que sea uniforme
      const w = Math.exp(Math.log(w0) + (Math.log(w1) - Math.log(w0)) * p);
      return [x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, w];
    }
  }
  return CAM[CAM.length - 1].slice(1);
}

// ventana de visibilidad con fundido
const ventana = (t, a, b, f = 0.4) =>
  Math.min(interpolate(t, [a, a + f], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
           interpolate(t, [b - f, b], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

// ---------- Datos de la escena ----------
const RESALTE = {IRN: [5.6, 47], OMN: [6.2, 47], SAU: [32.2, 41.6], ARE: [32.2, 41.6]};

const ETIQUETAS = [
  {p: [54.5, 32.2], txt: 'IRÁN', a: 0.6, b: 5.5, tam: 40},
  {p: [57.6, 28.3], txt: 'IRÁN', a: 5.8, b: 23.3, tam: 40},
  {p: [48.5, 23.0], txt: 'ARABIA SAUDÍ', a: 0.6, b: 5.4, tam: 34},
  {p: [57.3, 27.45], txt: 'ESTRECHO DE ORMUZ', a: 6.4, b: 10.9, tam: 34, oro: true},
  {p: [57.75, 25.55], txt: 'MUSANDAM\n(OMÁN)', a: 8.8, b: 10.9, tam: 30},
  {p: [52.2, 27.0], txt: 'Golfo\nPérsico', a: 11.5, b: 14.9, tam: 36, agua: true},
  {p: [58.9, 24.6], txt: 'Golfo\nde Omán', a: 12.4, b: 14.9, tam: 36, agua: true},
  {p: [61.0, 20.6], txt: 'Mar\nArábigo', a: 13.6, b: 14.9, tam: 36, agua: true},
  {p: [108, 33], txt: 'ASIA', a: 25.0, b: 31.2, tam: 64, oro: true},
  {p: [44.5, 26.4], txt: 'ARABIA SAUDÍ', a: 33.8, b: 41.4, tam: 32},
  {p: [42.6, 22.4], txt: 'Oleoducto\nEste-Oeste', a: 34.4, b: 41.4, tam: 28, oro: true},
  {p: [38.2, 25.8], txt: 'Yanbu\n(mar Rojo)', a: 34.6, b: 41.4, tam: 24},
  {p: [54.0, 22.3], txt: 'EAU', a: 34.9, b: 41.4, tam: 28},
  {p: [56.6, 24.2], txt: 'Fuyaira', a: 35.2, b: 41.4, tam: 24},
];

// flujo de petroleros a través del estrecho
const FLUJO = [[49.6, 28.6], [52.5, 27.2], [55.2, 26.55], [56.4, 26.45], [57.4, 25.8], [58.8, 24.4], [61.5, 22.0], [64, 20]];
// ruta marítima hacia Asia oriental (estrecho de Malaca)
const RUTA_ASIA = [[56.4, 26.45], [58.8, 24.4], [62, 21], [68, 15], [76, 7.5], [82, 5.5], [92, 5.6], [98.5, 4.2], [103.6, 1.4], [106, 6], [110, 13], [114.5, 19.5], [119.5, 25.5], [122, 30.5]];
// oleoductos de desvío
const OLEO_SAU = [[49.68, 25.94], [46.5, 25.2], [43, 24.6], [40, 24.3], [38.06, 24.09]];
const OLEO_EAU = [[53.7, 23.8], [55, 24.3], [56.33, 25.12]];

// ---------- Utilidades geométricas ----------
function longitud(pts) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}
function puntoEn(pts, u) {
  const total = longitud(pts);
  let objetivo = u * total;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (objetivo <= d) {
      const k = objetivo / d;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    }
    objetivo -= d;
  }
  return pts[pts.length - 1];
}

// ---------- Mapa ----------
const Mapa = ({t}) => {
  const [lon, lat, ancho] = camara(t);
  const escala = W / (ancho * Math.PI / 180);
  const proy = geoMercator().center([lon, lat]).scale(escala).translate([W / 2, H * 0.44]);
  const camino = geoPath(proy);
  const grat = useMemo(() => geoGraticule10(), []);
  const atenuar = Math.max(ventana(t, 15.1, 23.5, 0.5) * 0.55, ventana(t, 47.2, 60, 0.8) * 0.6);

  const linea = (pts) => 'M' + pts.map((p) => proy(p).map((v) => v.toFixed(1)).join(',')).join('L');
  const dibujo = (a, b) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

  const [ox, oy] = proy(ORMUZ);
  const pulso = (t * 0.9) % 1;
  const marcador = ventana(t, 0.8, 47.3, 0.4) * (t > 24 && t < 31.3 ? 0.35 : 1) * (t > 32 && t < 41.5 ? 0.5 : 1);

  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="vin" cx="50%" cy="44%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
        </radialGradient>
        <filter id="brillo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width={W} height={H} fill={C.mar} />
      <path d={camino(grat)} fill="none" stroke="#16304a" strokeWidth={1} />
      {paises.features.map((f) => {
        const r = RESALTE[f.properties.iso];
        const k = r ? ventana(t, r[0], r[1], 0.6) : 0;
        return (
          <path key={f.properties.iso + f.properties.name} d={camino(f)}
            fill={k > 0 ? mezcla(C.tierra, C.resalte, k) : C.tierra}
            stroke={k > 0.01 ? mezcla(C.borde, '#9cc3e8', k) : C.borde}
            strokeWidth={k > 0.01 ? 1.2 + k * 1.6 : 1} />
        );
      })}

      {/* Flujo de petroleros por el estrecho */}
      <g opacity={ventana(t, 11.2, 31.2, 0.6)}>
        <path d={linea(FLUJO)} stroke={C.oroSuave} strokeWidth={10} fill="none" strokeLinecap="round" />
        {Array.from({length: 14}).map((_, i) => {
          const u = ((t * 0.12) + i / 14) % 1;
          const [x, y] = proy(puntoEn(FLUJO, u));
          return <circle key={i} cx={x} cy={y} r={7} fill={C.oro} filter="url(#brillo)" />;
        })}
      </g>

      {/* Ruta hacia Asia */}
      <g opacity={ventana(t, 24.2, 31.4, 0.4)}>
        <path d={linea(RUTA_ASIA)} stroke={C.oro} strokeWidth={6} fill="none" strokeLinecap="round"
          pathLength={1} strokeDasharray="1" strokeDashoffset={1 - dibujo(24.6, 28.6)} filter="url(#brillo)" />
      </g>

      {/* Oleoductos de desvío */}
      <g opacity={ventana(t, 33.6, 41.5, 0.4)}>
        {[[OLEO_SAU, 33.9], [OLEO_EAU, 35.0]].map(([pts, a], i) => (
          <path key={i} d={linea(pts)} stroke={C.oro} strokeWidth={7} fill="none" strokeLinecap="round"
            pathLength={1} strokeDasharray="1" strokeDashoffset={1 - dibujo(a, a + 1.6)} filter="url(#brillo)" />
        ))}
      </g>

      {/* Marcador de Ormuz */}
      <g opacity={marcador}>
        <circle cx={ox} cy={oy} r={14 + pulso * 70} fill="none" stroke={C.oro} strokeWidth={4} opacity={1 - pulso} />
        <circle cx={ox} cy={oy} r={14 + ((pulso + 0.5) % 1) * 70} fill="none" stroke={C.oro} strokeWidth={3} opacity={1 - ((pulso + 0.5) % 1)} />
        <circle cx={ox} cy={oy} r={11} fill={C.oro} filter="url(#brillo)" />
      </g>

      {/* Etiquetas */}
      {ETIQUETAS.map((e, i) => {
        const k = ventana(t, e.a, e.b, 0.45);
        if (k <= 0) return null;
        const [x, y] = proy(e.p);
        const lineas = e.txt.split('\n');
        return (
          <text key={i} x={x} y={y - (lineas.length - 1) * e.tam * 0.55 + (1 - k) * 18} opacity={k}
            textAnchor="middle" fontFamily={FONT} fontSize={e.tam}
            fontWeight={e.agua ? 400 : 800} fontStyle={e.agua ? 'italic' : 'normal'}
            letterSpacing={e.agua ? 1 : 3} fill={e.oro ? C.oro : e.agua ? '#7fa6cc' : C.texto}
            style={{paintOrder: 'stroke', stroke: 'rgba(5,12,20,0.85)', strokeWidth: 8}}>
            {lineas.map((l, j) => <tspan key={j} x={x} dy={j ? e.tam * 1.1 : 0}>{l}</tspan>)}
          </text>
        );
      })}

      <rect width={W} height={H} fill="url(#vin)" />
      <rect width={W} height={H} fill="#050b12" opacity={atenuar} />
    </svg>
  );
};

function mezcla(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
}

// ---------- Tarjetas de datos ----------
const Tarjeta = ({t, a, b, children, y = 560}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const k = ventana(t, a, b, 0.35);
  if (k <= 0) return null;
  const s = spring({frame: frame - t2f(a), fps, config: {damping: 14, mass: 0.7}});
  return (
    <div style={{
      position: 'absolute', left: 70, right: 70, top: y, padding: '48px 56px', borderRadius: 28,
      background: 'rgba(10,22,36,0.78)', border: '1.5px solid rgba(240,180,41,0.35)',
      boxShadow: '0 30px 80px rgba(0,0,0,0.5)', opacity: k,
      transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + s * 0.06})`, fontFamily: FONT, color: C.texto,
    }}>{children}</div>
  );
};

const Cifra = ({t}) => {
  const v = interpolate(t, [17.6, 19.2], [0, 20], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <Tarjeta t={t} a={15.2} b={23.5}>
      <div style={{fontSize: 34, fontWeight: 600, color: C.gris, letterSpacing: 4}}>MEDIA DE 2024</div>
      <div style={{fontSize: 210, fontWeight: 900, color: C.oro, lineHeight: 1.05, marginTop: 10}}>
        {Math.round(v)}<span style={{fontSize: 120}}> M</span>
      </div>
      <div style={{fontSize: 54, fontWeight: 800, lineHeight: 1.15}}>barriles de petróleo<br />al día por Ormuz</div>
      <div style={{fontSize: 46, fontWeight: 600, marginTop: 26, color: C.texto, opacity: ventana(t, 19.0, 30, 0.4)}}>
        ≈ <span style={{color: C.oro}}>1 de cada 5</span> barriles que consume el mundo
      </div>
      <div style={{fontSize: 26, color: C.gris, marginTop: 28}}>Fuente: EIA (2025), datos de 2024</div>
    </Tarjeta>
  );
};

const Asia = ({t}) => {
  const v = interpolate(t, [25.9, 27.2], [0, 84], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <Tarjeta t={t} a={25.6} b={31.3} y={1010}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
        <div style={{fontSize: 170, fontWeight: 900, color: C.oro, lineHeight: 1}}>{Math.round(v)}%</div>
        <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.15}}>del crudo de Ormuz<br />va a Asia</div>
      </div>
      <div style={{height: 22, background: '#1d3147', borderRadius: 11, marginTop: 30, overflow: 'hidden'}}>
        <div style={{width: `${v}%`, height: '100%', background: C.oro, borderRadius: 11}} />
      </div>
      <div style={{fontSize: 26, color: C.gris, marginTop: 22}}>Crudo y condensado, 2024 · Fuente: EIA (2025)</div>
    </Tarjeta>
  );
};

const Desvio = ({t}) => {
  const a = interpolate(t, [36.6, 38.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const barra = (lbl, val, max, color, k) => (
    <div style={{marginTop: 26}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 40, fontWeight: 700}}>
        <span>{lbl}</span><span style={{color}}>{(val * k).toFixed(val < 10 ? 1 : 0).replace('.', ',')} M</span>
      </div>
      <div style={{height: 44, background: '#1d3147', borderRadius: 12, marginTop: 12}}>
        <div style={{width: `${(val / max) * 100 * k}%`, height: '100%', background: color, borderRadius: 12}} />
      </div>
    </div>
  );
  return (
    <Tarjeta t={t} a={36.3} b={41.6} y={1060}>
      <div style={{fontSize: 34, fontWeight: 600, color: C.gris, letterSpacing: 3}}>MILLONES DE BARRILES AL DÍA</div>
      {barra('Por Ormuz', 20, 20, '#5c7fa3', 1)}
      {barra('Desvío posible', 2.6, 20, C.oro, a)}
      <div style={{fontSize: 52, fontWeight: 900, marginTop: 30, opacity: ventana(t, 39.8, 50, 0.3), color: C.oro}}>Ni la séptima parte.</div>
    </Tarjeta>
  );
};

// ---------- Gancho y cierre ----------
const Gancho = ({t}) => {
  const k = ventana(t, 0.1, 5.9, 0.35);
  if (k <= 0) return null;
  const palabrasG = ['1 DE CADA 5', 'BARRILES', 'DEL MUNDO'];
  return (
    <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, opacity: k}}>
      {palabrasG.map((p, i) => {
        const a = [2.3, 3.4, 5.2][i];
        const s = interpolate(t, [a, a + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
        return (
          <div key={i} style={{
            fontSize: i === 0 ? 128 : 96, fontWeight: 900, lineHeight: 1.08, color: i === 0 ? C.oro : C.texto,
            opacity: s, transform: `scale(${0.6 + s * 0.4})`, textShadow: '0 8px 30px rgba(0,0,0,0.7)',
          }}>{p}</div>
        );
      })}
    </div>
  );
};

const Cierre = ({t}) => {
  const k = ventana(t, 47.2, 60, 0.6);
  if (k <= 0) return null;
  const l = interpolate(t, [47.5, 48.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT, opacity: k}}>
      <div style={{fontSize: 40, letterSpacing: 14, color: C.gris, fontWeight: 600}}>CARTOGRAFÍA</div>
      <div style={{fontSize: 40, letterSpacing: 14, color: C.gris, fontWeight: 600}}>DEL</div>
      <div style={{fontSize: 118, letterSpacing: 10, color: C.texto, fontWeight: 900, lineHeight: 1.05}}>PODER</div>
      <div style={{width: 520 * l, height: 6, background: C.oro, marginTop: 26, borderRadius: 3}} />
      <div style={{fontSize: 36, color: C.texto, marginTop: 40, opacity: ventana(t, 48.3, 60, 0.4)}}>Fuentes en la descripción</div>
      <div style={{fontSize: 26, color: C.gris, marginTop: 18, opacity: ventana(t, 48.6, 60, 0.4)}}>Datos: EIA · Mapas: Natural Earth · Producido con IA</div>
    </AbsoluteFill>
  );
};

// ---------- Subtítulos palabra a palabra ----------
const BLOQUES = (() => {
  const vis = palabras.map((p) => ({...p, v: p.d === undefined ? p.t : p.d})).filter((p) => p.v !== '');
  const out = []; let cur = [];
  vis.forEach((p, i) => {
    cur.push(p);
    const fin = /[.,:?!]$/.test(p.t) || cur.length >= 3 || (vis[i + 1] && vis[i + 1].s - p.e > 0.35);
    if (fin) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out.map((b) => ({ps: b, a: b[0].s, z: b[b.length - 1].e}));
})();

const Subtitulos = ({t}) => {
  const i = BLOQUES.findIndex((b, j) => t >= b.a - 0.05 && t < (BLOQUES[j + 1] ? BLOQUES[j + 1].a - 0.05 : b.z + 0.6));
  if (i < 0 || t > 47.0) return null;
  const b = BLOQUES[i];
  const ent = interpolate(t, [b.a - 0.05, b.a + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1500, width: '100%', textAlign: 'center', fontFamily: FONT,
      transform: `translateY(${(1 - ent) * 14}px)`, opacity: ent}}>
      {b.ps.map((p, j) => {
        const activa = t >= p.s - 0.03;
        const pop = interpolate(t, [p.s - 0.03, p.s + 0.12], [1.12, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <span key={j} style={{
            display: 'inline-block', margin: '0 12px', fontSize: 76, fontWeight: 900, textTransform: 'uppercase',
            color: activa ? (t <= p.e + 0.08 ? C.oro : C.texto) : 'rgba(244,241,234,0.45)',
            transform: `scale(${activa ? pop : 1})`,
            textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.8)',
            WebkitTextStroke: '2px rgba(5,12,20,0.8)',
          }}>{p.v.replace(/[.,:]$/, '')}</span>
        );
      })}
    </div>
  );
};

// ---------- Cabecera ----------
const Cabecera = ({t}) => (
  <div style={{position: 'absolute', top: 90, left: 70, right: 70, fontFamily: FONT, opacity: ventana(t, 0, 47.2, 0.5)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: C.oro}} />
      <div style={{fontSize: 28, letterSpacing: 6, color: C.texto, fontWeight: 800}}>CARTOGRAFÍA DEL PODER</div>
    </div>
    <div style={{height: 4, background: 'rgba(255,255,255,0.12)', marginTop: 22, borderRadius: 2}}>
      <div style={{width: `${Math.min(100, (t / 47.2) * 100)}%`, height: '100%', background: C.oro, borderRadius: 2}} />
    </div>
  </div>
);

// ---------- Composición ----------
const Ormuz = ({musica}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS - OFFSET;
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mapa t={t} />
      <Gancho t={t} />
      <Cifra t={t} />
      <Asia t={t} />
      <Desvio t={t} />
      <Cabecera t={t} />
      <Subtitulos t={t} />
      <Cierre t={t} />
      <Sequence from={Math.round(OFFSET * FPS)}><Audio src={staticFile('narracion.mp3')} /></Sequence>
      {musica && (
        <Audio src={staticFile('musica.mp3')}
          volume={(f) => interpolate(f, [0, 20, DUR * FPS - 60, DUR * FPS], [0, 0.17, 0.17, 0], {extrapolateRight: 'clamp'}) *
            (f > t2f(47.0) ? 1.9 : 1)} />
      )}
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <>
    <Composition id="Ormuz" component={Ormuz} durationInFrames={Math.round(DUR * FPS)} fps={FPS}
      width={W} height={H} defaultProps={{musica: true}} />
    <Composition id="OrmuzCerrado" component={OrmuzCerrado} defaultProps={{tema: "noche"}} durationInFrames={Math.round(DUR_OC * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="OrmuzHorizontal" component={OrmuzCerrado} durationInFrames={Math.round(DUR_OC * FPS)} fps={FPS} width={1920} height={1080} defaultProps={{tema: "brasa"}} />
    <Composition id="DemoRelieve" component={DemoRelieve} durationInFrames={30} fps={FPS} width={1080} height={1920} defaultProps={{tema: 'noche', modo: 'relieve'}} />
    <Composition id="DemoRelieveLargo" component={DemoRelieve} durationInFrames={30} fps={FPS} width={1920} height={1080} defaultProps={{tema: 'noche', modo: 'relieve'}} />
    <Composition id="DemoLargo" component={DemoLargo} durationInFrames={16 * FPS} fps={FPS} width={1920} height={1080} defaultProps={{tema: "glaciar"}} />
    {VIDEOS.map((v) => (
      <Composition key={v.id} id={`V-${v.id}`} component={VideoGuion} fps={FPS}
        durationInFrames={Math.round(durGuion(v.guion, v.palabras) * FPS)}
        width={v.guion.formato === 'largo' ? 1920 : 1080} height={v.guion.formato === 'largo' ? 1080 : 1920}
        defaultProps={{guion: v.guion, palabras: v.palabras, id: v.id}} />
    ))}
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
  </>
));
