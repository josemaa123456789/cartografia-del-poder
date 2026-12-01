// Plantilla común de Cartografía del Poder: mapa animado, tarjetas, subtítulos y cierre.
// Cada vídeo define sus datos (cámara, etiquetas, capas, tarjetas) y reutiliza estas piezas.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {geoMercator, geoPath, geoGraticule10} from 'd3-geo';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import paises from '../public/paises.json';

export const C = {
  fondo: '#08121d', mar: '#0b1a2a', tierra: '#18293b', borde: '#2c4560',
  resalte: '#2f4d6e', oro: '#f0b429', oroSuave: 'rgba(240,180,41,0.25)',
  rojo: '#e5484d', texto: '#f4f1ea', gris: '#8ea3ba',
};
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
 */
export const Mapa = ({t, cam, resalte = {}, etiquetas = [], lineas = [], marcadores = [], atenuar = []}) => {
  const [lon, lat, ancho] = camara(cam, t);
  const proy = geoMercator().center([lon, lat]).scale(W / (ancho * Math.PI / 180)).translate([W / 2, H * 0.44]);
  const camino = geoPath(proy);
  const linea = (pts) => 'M' + pts.map((p) => proy(p).map((v) => v.toFixed(1)).join(',')).join('L');
  const oscuro = Math.max(0, ...atenuar.map(([a, b, o]) => ventana(t, a, b, 0.5) * o));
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
      <path d={camino(geoGraticule10())} fill="none" stroke="#16304a" strokeWidth={1} />
      {paises.features.map((f, i) => {
        const r = resalte[f.properties.iso];
        const k = r ? ventana(t, r[0], r[1], 0.6) : 0;
        return <path key={i} d={camino(f)} fill={k > 0 ? mezcla(C.tierra, r[2] || C.resalte, k) : C.tierra}
          stroke={k > 0.01 ? mezcla(C.borde, '#9cc3e8', k) : C.borde} strokeWidth={k > 0.01 ? 1.2 + k * 1.6 : 1} />;
      })}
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
            fontFamily={FONT} fontSize={e.tam} fontWeight={e.agua ? 400 : 800} fontStyle={e.agua ? 'italic' : 'normal'}
            letterSpacing={e.agua ? 1 : 3} fill={e.rojo ? C.rojo : e.oro ? C.oro : e.agua ? '#7fa6cc' : C.texto}
            style={{paintOrder: 'stroke', stroke: 'rgba(5,12,20,0.85)', strokeWidth: 8}}>
            {ls.map((l, j) => <tspan key={j} x={x} dy={j ? e.tam * 1.1 : 0}>{l}</tspan>)}
          </text>
        );
      })}
      <rect width={W} height={H} fill="url(#vin)" />
      <rect width={W} height={H} fill="#050b12" opacity={oscuro} />
    </svg>
  );
};

export const Tarjeta = ({t, a, b, offset, children, y = 560}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const k = ventana(t, a, b, 0.35);
  if (k <= 0) return null;
  const s = spring({frame: frame - Math.round((a + offset) * fps), fps, config: {damping: 14, mass: 0.7}});
  return (
    <div style={{
      position: 'absolute', left: 70, right: 70, top: y, padding: '44px 52px', borderRadius: 28,
      background: 'rgba(10,22,36,0.82)', border: '1.5px solid rgba(240,180,41,0.35)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
      opacity: k, transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + s * 0.06})`, fontFamily: FONT, color: C.texto,
    }}>{children}</div>
  );
};

export function bloquesSubtitulos(palabras) {
  const vis = palabras.map((p) => ({...p, v: p.d === undefined ? p.t : p.d})).filter((p) => p.v !== '');
  const out = []; let cur = [];
  vis.forEach((p, i) => {
    cur.push(p);
    if (/[.,:?!]$/.test(p.t) || cur.length >= 3 || (vis[i + 1] && vis[i + 1].s - p.e > 0.35)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out.map((b) => ({ps: b, a: b[0].s, z: b[b.length - 1].e}));
}

export const Subtitulos = ({t, bloques, fin}) => {
  const i = bloques.findIndex((b, j) => t >= b.a - 0.05 && t < (bloques[j + 1] ? bloques[j + 1].a - 0.05 : b.z + 0.6));
  if (i < 0 || t > fin) return null;
  const b = bloques[i];
  const ent = interpolate(t, [b.a - 0.05, b.a + 0.12], [0, 1], CL);
  return (
    <div style={{position: 'absolute', top: 1500, width: '100%', textAlign: 'center', fontFamily: FONT,
      transform: `translateY(${(1 - ent) * 14}px)`, opacity: ent}}>
      {b.ps.map((p, j) => {
        const activa = t >= p.s - 0.03;
        const pop = interpolate(t, [p.s - 0.03, p.s + 0.12], [1.12, 1], CL);
        return (
          <span key={j} style={{
            display: 'inline-block', margin: '0 12px', fontSize: 76, fontWeight: 900, textTransform: 'uppercase',
            color: activa ? (t <= p.e + 0.08 ? C.oro : C.texto) : 'rgba(244,241,234,0.45)', transform: `scale(${activa ? pop : 1})`,
            textShadow: '0 4px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.8)', WebkitTextStroke: '2px rgba(5,12,20,0.8)',
          }}>{p.v.replace(/[.,:]$/, '')}</span>
        );
      })}
    </div>
  );
};

export const Cabecera = ({t, fin}) => (
  <div style={{position: 'absolute', top: 90, left: 70, right: 70, fontFamily: FONT, opacity: ventana(t, 0, fin, 0.5)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: C.oro}} />
      <div style={{fontSize: 28, letterSpacing: 6, color: C.texto, fontWeight: 800}}>CARTOGRAFÍA DEL PODER</div>
    </div>
    <div style={{height: 4, background: 'rgba(255,255,255,0.12)', marginTop: 22, borderRadius: 2}}>
      <div style={{width: `${Math.min(100, (t / fin) * 100)}%`, height: '100%', background: C.oro, borderRadius: 2}} />
    </div>
  </div>
);

export const Cierre = ({t, a, creditos}) => {
  const k = ventana(t, a, a + 99, 0.6);
  if (k <= 0) return null;
  const l = sube(t, a + 0.3, a + 1.4);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT, opacity: k}}>
      <div style={{fontSize: 40, letterSpacing: 14, color: C.gris, fontWeight: 600}}>CARTOGRAFÍA</div>
      <div style={{fontSize: 40, letterSpacing: 14, color: C.gris, fontWeight: 600}}>DEL</div>
      <div style={{fontSize: 118, letterSpacing: 10, color: C.texto, fontWeight: 900, lineHeight: 1.05}}>PODER</div>
      <div style={{width: 520 * l, height: 6, background: C.oro, marginTop: 26, borderRadius: 3}} />
      <div style={{fontSize: 36, color: C.texto, marginTop: 40, opacity: ventana(t, a + 1.1, a + 99, 0.4)}}>Fuentes en la descripción</div>
      <div style={{fontSize: 26, color: C.gris, marginTop: 18, opacity: ventana(t, a + 1.4, a + 99, 0.4)}}>{creditos}</div>
    </AbsoluteFill>
  );
};
