// Motor genérico: convierte videos/<carpeta>/guion.json + palabras.json en un vídeo.
// Cada escena empieza en su primera palabra narrada; mapa, etiquetas, rutas y tarjetas se sincronizan solos.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {geoOrthographic, geoPath, geoGraticule10, geoInterpolate} from 'd3-geo';
import paisesGeo from '../public/paises.json';
import {FPS, TemaProvider, useTema, Mapa, Tarjeta, Subtitulos, bloquesSubtitulos, Cabecera, Cierre, Capitulo, PantallaFinal, ventana, sube} from './comun.jsx';

export const OFFSET = 0.5;
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

// ---------- Cálculo de tiempos ----------
export function planificar(guion, palabras) {
  const escenas = [];
  let idx = 0;
  guion.escenas.forEach((e) => {
    const n = e.texto.trim().split(/\s+/).length;
    const s = palabras[Math.min(idx, palabras.length - 1)].s;
    escenas.push({...e, s, n});
    idx += n;
  });
  const fin = palabras[palabras.length - 1].e;
  escenas.forEach((e, i) => { e.z = i + 1 < escenas.length ? escenas[i + 1].s : fin + 0.4; });
  // fin de visibilidad de cada escena (con persistencia opcional "hasta": nº de escenas extra)
  const finDe = (i, extra = 0) => escenas[Math.min(escenas.length - 1, i + extra)].z;
  return {escenas, fin, finDe};
}

export function duracion(guion, palabras) {
  const fin = palabras[palabras.length - 1].e;
  return fin + OFFSET + (guion.formato === 'largo' ? 12 : 3.4);
}

function camaraDe(escenas, horizontal) {
  const cam = [];
  let prev = null;
  escenas.forEach((e) => {
    if (!e.cam) return;
    const [lon0, lat, ancho] = e.cam;
    const lon = horizontal && e.tarjeta ? lon0 + ancho * 0.2 : lon0;   // deja sitio al panel lateral
    const dur = e.z - e.s;
    if (prev) cam.push([e.s - 0.3, ...prev]);
    const tr = Math.min(1.4, Math.max(0.6, dur * 0.35));
    cam.push([e.s - 0.3 + tr, lon, lat, ancho]);
    cam.push([e.z - 0.3, lon, lat, ancho * 0.94]);   // acercamiento lento durante la escena
    prev = [lon, lat, ancho * 0.94];
  });
  if (!cam.length) cam.push([0, 0, 20, 100]);
  cam.unshift([-1, ...cam[0].slice(1)]);
  cam.push([9999, ...cam[cam.length - 1].slice(1)]);
  return cam;
}

function mix(a, b, k) {
  const h = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const [pa, pb] = [h(a), h(b)];
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

// Coropleta: {valores: {comunidad: número}, color: 'oro' | 'rojo', titulo, sufijo, fuente}
// Escala lineal entre el mínimo y el máximo; la leyenda la dibuja LeyendaCoropleta.
export function coloresCoropleta(cp, C) {
  const vs = Object.values(cp.valores); const lo = Math.min(...vs), hi = Math.max(...vs);
  const fin = cp.color === 'rojo' ? C.rojo : C.oro;
  return Object.fromEntries(Object.entries(cp.valores).map(([k, v]) => [k, mix(C.tierra, fin, hi > lo ? 0.15 + 0.85 * (v - lo) / (hi - lo) : 1)]));
}

function capas(plan, C) {
  const {escenas, finDe} = plan;
  const col = (x) => ({rojo: C.rojo, oro: C.oro, gris: C.gris}[x] || x);
  const resalte = {}, etiquetas = [], lineas = [], marcadores = [], atenuar = [], regiones = [];
  escenas.forEach((e, i) => {
    const a = e.s, b = finDe(i, e.hasta || 0);
    Object.entries(e.resalte || {}).forEach(([iso, c]) => {
      (resalte[iso] = resalte[iso] || []).push([a - 0.2, b, c === 'rojo' ? mix(C.tierra, C.rojo, 0.45) : c === 'oro' ? mix(C.tierra, C.oro, 0.32) : undefined]);
    });
    (e.etiquetas || []).forEach((l, k) => etiquetas.push({
      p: l.p, txt: l.txt, tam: l.tam || 36, a: a + 0.3 + k * 0.25, b: finDe(i, l.hasta ?? e.hasta ?? 0),
      oro: l.estilo === 'oro', rojo: l.estilo === 'rojo', agua: l.estilo === 'agua',
    }));
    (e.lineas || []).forEach((l, k) => {
      const est = l.estilo || 'ruta';
      const bb = finDe(i, l.hasta ?? e.hasta ?? 0);
      if (est === 'flujo') lineas.push({pts: l.pts, a: a + 0.2, b: bb, color: col(l.color), particulas: {n: l.n || 14, vel: l.vel || 0.12}});
      else lineas.push({pts: l.pts, a: a + 0.2, b: bb, dibujo: [a + 0.3 + k * 0.4, a + 1.9 + k * 0.4], color: col(l.color || (est === 'rojo' ? 'rojo' : undefined)),
        ancho: l.ancho || (est === 'frontera' ? 10 : 6), discontinua: est === 'discontinua'});
    });
    (e.marcadores || []).forEach((m, k) => marcadores.push({p: m.p, tipo: m.tipo || 'pulso', color: col(m.color), a: a + 0.2 + k * 0.4, b: finDe(i, m.hasta ?? e.hasta ?? 0)}));
    if (e.atenuar) atenuar.push([a, e.z, e.atenuar]);
    if (e.coropleta) regiones.push({capa: 'ccaa', a: a - 0.2, b: finDe(i, e.coropleta.hasta ?? e.hasta ?? 0), valores: coloresCoropleta(e.coropleta, C)});
  });
  return {resalte, etiquetas, lineas, marcadores, atenuar, regiones};
}

// ---------- Tarjetas por tipo ----------
const Fuente = ({txt}) => {
  const C = useTema();
  return txt ? <div style={{fontSize: 24, color: C.gris, marginTop: 20}}>Fuente: {txt}</div> : null;
};
const Ante = ({txt}) => {
  const C = useTema();
  return txt ? <div style={{fontSize: 30, fontWeight: 600, color: C.gris, letterSpacing: 4, textTransform: 'uppercase'}}>{txt}</div> : null;
};

function TarjetaEscena({t, e, b}) {
  const C = useTema();
  const d = e.tarjeta; const a = e.s + 0.3;
  const {width, height} = useVideoConfig();
  const horizontal = width > height;
  const alta = d.tipo === 'hemiciclo' || (d.tipo === 'barras' && d.datos.length > 3) || ((d.tipo === 'lista' || d.tipo === 'cronologia') && (d.items || d.filas).length > 3);
  const altaNueva = ['versus', 'pregunta', 'pasos', 'linea', 'organigrama', 'retratos', 'documento'].includes(d.tipo);
  const y = d.posicion === 'arriba' ? 460 : d.posicion === 'abajo' ? 1000 : (e.imagen || e.clip) ? 1000
    : (alta || altaNueva || e.fondo === 'liso') ? 460 : 1000;
  const T = (props) => <Tarjeta t={t} a={a} b={b} offset={OFFSET} y={y} yH={d.posicion === 'abajo' ? 560 : 170} centro={e.fondo === 'liso'} {...props} />;
  const fmt = (v, dec) => { const [ent, fr] = v.toFixed(dec).split('.'); return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (fr ? ',' + fr : ''); };
  if (d.tipo === 'cifra') {
    const dec = d.decimales ?? (Number.isInteger(d.cifra) ? 0 : 1);
    const v = interpolate(t, [a + 0.3, a + 1.6], [0, d.cifra], {...CL, easing: Easing.out(Easing.cubic)});
    return (<T>
      <Ante txt={d.antetitulo} />
      <div style={{display: 'flex', alignItems: 'baseline', gap: 22, flexWrap: 'wrap'}}>
        <div style={{fontSize: horizontal ? 150 : 170, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.oro, lineHeight: 1.05}}>
          {d.prefijo || ''}{fmt(v, dec)}<span style={{fontSize: horizontal ? 80 : 96}}>{d.sufijo || ''}</span></div>
        <div style={{fontSize: 42, fontWeight: 800, lineHeight: 1.15, maxWidth: 520}}>{d.texto}</div>
      </div>
      {d.nota && <div style={{fontSize: 36, fontWeight: 600, marginTop: 8}}>{d.nota}</div>}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'barras') {
    const max = Math.max(...d.datos.map((x) => x.valor));
    return (<T>
      <Ante txt={d.titulo} />
      {d.datos.map((x, k) => {
        const kk = sube(t, a + 0.4 + k * 0.35, a + 1.4 + k * 0.35);
        const col = x.destacar ? C.oro : C.barraB;
        return (<div key={k} style={{marginTop: 20}}>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 36, fontWeight: 700}}>
            <span>{x.etiqueta}</span><span style={{color: col}}>{fmt(x.valor * kk, Number.isInteger(x.valor) ? 0 : 1)}{d.sufijo || ''}</span></div>
          <div style={{height: 36, background: C.barra, borderRadius: 10, marginTop: 8}}>
            <div style={{width: `${(x.valor / max) * 100 * kk}%`, height: '100%', background: col, borderRadius: 10}} /></div>
        </div>);
      })}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'lista' || d.tipo === 'cronologia') {
    const filas = d.tipo === 'lista' ? d.items.map((x) => ['▸', x]) : d.filas;
    const paso = Math.max(0.35, Math.min(1.2, (b - a - 1) / Math.max(1, filas.length)));
    return (<T>
      <Ante txt={d.titulo} />
      {filas.map(([f, txt], k) => {
        const kk = sube(t, a + 0.2 + k * paso, a + 0.5 + k * paso);
        return (<div key={k} style={{display: 'flex', gap: 22, alignItems: 'baseline', marginTop: 18, opacity: kk, transform: `translateX(${(1 - kk) * -24}px)`}}>
          <div style={{fontSize: 32, fontWeight: 900, color: C.oro, minWidth: d.tipo === 'lista' ? 30 : 150}}>{f}</div>
          <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.2}}>{txt}</div>
        </div>);
      })}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'hemiciclo') {
    // Escaños en filas semicirculares, de izquierda a derecha según el orden de d.partidos
    const total = d.partidos.reduce((s, p) => s + p.escanos, 0);
    const filas = 9, W = horizontal ? 680 : 860, R = W / 2 - 10, r0 = R * 0.42;
    const radios = Array.from({length: filas}, (_, i) => r0 + (R - r0) * (i / (filas - 1)));
    const cap = radios.map((r) => r);
    const suma = cap.reduce((a, b) => a + b, 0);
    const porFila = cap.map((c) => Math.round((c / suma) * total));
    porFila[filas - 1] += total - porFila.reduce((a, b) => a + b, 0);
    const puntos = [];
    radios.forEach((r, i) => { for (let j = 0; j < porFila[i]; j++) { const ang = Math.PI * (1 - (j + 0.5) / porFila[i]); puntos.push({ang, x: W / 2 + r * Math.cos(ang), y: R + 6 - r * Math.sin(ang)}); } });
    puntos.sort((p, q) => q.ang - p.ang);
    const colores = []; d.partidos.forEach((p) => { for (let k = 0; k < p.escanos; k++) colores.push(p.color); });
    const aparece = sube(t, a + 0.2, a + 2.0);
    const rad = (R - r0) / filas * 0.42;
    return (<T>
      <Ante txt={d.titulo} />
      <svg width={W} height={R + 16} style={{display: 'block', margin: '14px auto 0'}}>
        {puntos.map((p, k) => <circle key={k} cx={p.x} cy={p.y} r={rad} fill={k / total < aparece ? colores[k] : C.barra} />)}
        {d.mayoria && <line x1={W / 2} y1={R + 10} x2={W / 2} y2={R - R - 4} stroke={C.texto} strokeWidth={3} strokeDasharray="8 6" opacity={0.8} />}
      </svg>
      {d.mayoria && <div style={{textAlign: 'center', fontSize: 26, color: C.gris, marginTop: 4}}>Mayoría absoluta: {d.mayoria}</div>}
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '10px 22px', marginTop: 14, justifyContent: 'center'}}>
        {d.partidos.filter((p) => p.escanos >= (d.minLeyenda || 5)).map((p, k) => (
          <div key={k} style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 28, fontWeight: 700}}>
            <span style={{width: 18, height: 18, borderRadius: 9, background: p.color, display: 'inline-block'}} />{p.nombre} {p.escanos}</div>))}
      </div>
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'cita') {
    // Cita textual: comillas grandes, texto con serifa y autor
    return (<T>
      <div style={{fontSize: horizontal ? 50 : 54, fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontWeight: 700, lineHeight: 1.22}}>
        <span style={{color: C.oro, fontSize: '1.5em', lineHeight: 0.5}}>« </span>{d.texto}<span style={{color: C.oro, fontSize: '1.5em', lineHeight: 0.5}}> »</span></div>
      <div style={{fontSize: 34, fontWeight: 800, marginTop: 22, color: C.oro}}>— {d.autor}</div>
      {d.obra && <div style={{fontSize: 28, color: C.gris, marginTop: 4}}>{d.obra}</div>}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'concepto') {
    // Entrada de diccionario: término, categoría, definición y caso real
    const kk = sube(t, a + 0.9, a + 1.5);
    return (<T>
      <Ante txt={d.categoria || 'Concepto'} />
      <div style={{fontSize: horizontal ? 84 : 92, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.oro, lineHeight: 1.02, marginTop: 8}}>{d.termino}</div>
      <div style={{fontSize: 38, fontWeight: 600, lineHeight: 1.25, marginTop: 16}}>{d.definicion}</div>
      {d.ejemplo && <div style={{marginTop: 22, paddingLeft: 20, borderLeft: `6px solid ${C.oro}`, fontSize: 34, fontWeight: 700, opacity: kk, transform: `translateX(${(1 - kk) * -20}px)`}}>
        <span style={{color: C.gris, fontWeight: 600}}>{d.antes_ejemplo || 'En la práctica:'} </span>{d.ejemplo}</div>}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'versus') {
    // Dos columnas enfrentadas (sistemas, autores, partidos, épocas)
    const lados = [d.izq, d.der];
    return (<T>
      <Ante txt={d.titulo} />
      <div style={{display: 'flex', gap: 22, marginTop: 18}}>
        {lados.map((l, j) => {
          const col = l.color || (j ? C.rojo : C.oro);
          const kj = sube(t, a + 0.2 + j * 0.5, a + 0.8 + j * 0.5);
          return (<div key={j} style={{flex: 1, opacity: kj, transform: `translateY(${(1 - kj) * 30}px)`, borderTop: `8px solid ${col}`, paddingTop: 14}}>
            <div style={{fontSize: 44, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: col, lineHeight: 1.05}}>{l.nombre}</div>
            {(l.items || []).map((x, k) => {
              const ki = sube(t, a + 1.0 + j * 0.3 + k * 0.45, a + 1.4 + j * 0.3 + k * 0.45);
              return <div key={k} style={{fontSize: 32, fontWeight: 700, lineHeight: 1.2, marginTop: 14, opacity: ki}}>{x}</div>;
            })}
          </div>);
        })}
      </div>
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'pregunta') {
    // Pregunta al espectador con opciones; la correcta se revela al final de la escena (o en d.revelar s)
    const rev = a + (d.revelar ?? Math.max(1.6, b - a - 1.4));
    const kr = sube(t, rev, rev + 0.4);
    return (<T>
      <Ante txt={d.antetitulo || '¿Lo sabías?'} />
      <div style={{fontSize: horizontal ? 50 : 54, fontWeight: C.pesoTitulo, fontFamily: C.titulo, lineHeight: 1.12, marginTop: 8}}>{d.pregunta}</div>
      {d.opciones.map((o, k) => {
        const ok = k === d.correcta;
        const ko = sube(t, a + 0.5 + k * 0.3, a + 0.8 + k * 0.3);
        return (<div key={k} style={{marginTop: 16, padding: '16px 24px', borderRadius: Math.min(C.radio, 18), fontSize: 36, fontWeight: 800,
          border: `3px solid ${ok && kr > 0 ? C.oro : C.barraB}`, background: ok ? `rgba(255,255,255,${0.02 + kr * 0.06})` : 'transparent',
          color: ok ? (kr > 0.5 ? C.oro : C.texto) : C.texto, opacity: ko * (ok ? 1 : 1 - kr * 0.6), transform: `scale(${1 + (ok ? kr * 0.04 : 0)})`}}>
          {String.fromCharCode(65 + k)}. {o}{ok && kr > 0.5 ? '  ✓' : ''}</div>);
      })}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'linea') {
    // Gráfico de líneas que se dibuja: series [{nombre, color, valores: [..]}] sobre d.etiquetas (eje X)
    const series = d.series || [{nombre: '', valores: d.valores}];
    const todos = series.flatMap((x) => x.valores);
    const lo = d.min ?? Math.min(0, ...todos), hi = d.max ?? Math.max(...todos);
    const Wg = horizontal ? 660 : 840, Hg = horizontal ? 300 : 380, n = series[0].valores.length;
    const X = (j) => 20 + (j / Math.max(1, n - 1)) * (Wg - 40), Y = (v) => Hg - 30 - ((v - lo) / Math.max(1e-9, hi - lo)) * (Hg - 60);
    const kk = sube(t, a + 0.3, a + Math.max(1.5, Math.min(4, b - a - 1)), Easing.inOut(Easing.cubic));
    const fmtv = (v) => fmt(v, Number.isInteger(v) ? 0 : 1) + (d.sufijo || '');
    return (<T>
      <Ante txt={d.titulo} />
      <svg width={Wg} height={Hg} style={{display: 'block', marginTop: 14}}>
        {[0, 0.5, 1].map((q, j) => <line key={j} x1={20} x2={Wg - 20} y1={Y(lo + (hi - lo) * q)} y2={Y(lo + (hi - lo) * q)} stroke={C.barra} strokeWidth={2} />)}
        {series.map((sr, j) => {
          const col = sr.color === 'rojo' ? C.rojo : sr.color === 'gris' ? C.barraB : (sr.color || (j ? C.barraB : C.oro));
          const pts = sr.valores.map((v, q) => [X(q), Y(v)]);
          const largoT = pts.slice(1).reduce((acc, p, q) => acc + Math.hypot(p[0] - pts[q][0], p[1] - pts[q][1]), 0);
          const fin = pts[Math.min(pts.length - 1, Math.floor(kk * (pts.length - 1) + 1e-6))];
          return (<g key={j}>
            <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={col} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round"
              strokeDasharray={largoT} strokeDashoffset={largoT * (1 - kk)} />
            {kk > 0.98 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={11} fill={col} />}
            {kk > 0.98 && <text x={Math.min(Wg - 10, pts[pts.length - 1][0])} y={pts[pts.length - 1][1] - 22} textAnchor="end" fill={col} fontSize={34} fontWeight={900} fontFamily={C.font}>{fmtv(sr.valores[sr.valores.length - 1])}</text>}
            {fin && kk < 0.98 && <circle cx={fin[0]} cy={fin[1]} r={8} fill={col} />}
          </g>);
        })}
      </svg>
      {d.etiquetas && <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 26, color: C.gris, fontWeight: 700, width: Wg}}>
        <span>{d.etiquetas[0]}</span><span>{d.etiquetas[d.etiquetas.length - 1]}</span></div>}
      {series.length > 1 && <div style={{display: 'flex', gap: 24, marginTop: 10, fontSize: 28, fontWeight: 700}}>{series.map((sr, j) =>
        <span key={j}><span style={{color: sr.color === 'rojo' ? C.rojo : (sr.color || (j ? C.barraB : C.oro))}}>●</span> {sr.nombre}</span>)}</div>}
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'documento') {
    // Hoja de un texto legal o histórico con la frase clave subrayada con rotulador
    const kk = sube(t, a + 0.9, a + 1.9, Easing.inOut(Easing.cubic));
    const papel = '#f3ecdc', tinta = '#2a2218';
    return (<T>
      <div style={{background: papel, color: tinta, borderRadius: 6, padding: '30px 34px', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', transform: `rotate(${d.giro ?? -1.2}deg)`}}>
        <div style={{fontFamily: '"Playfair Display", serif', fontSize: 30, fontWeight: 900, letterSpacing: 1, textTransform: 'uppercase', borderBottom: `2px solid ${tinta}`, paddingBottom: 10}}>{d.titulo}</div>
        {d.articulo && <div style={{fontFamily: '"Playfair Display", serif', fontSize: 28, fontWeight: 700, marginTop: 14}}>{d.articulo}</div>}
        <div style={{fontFamily: '"Playfair Display", serif', fontSize: horizontal ? 32 : 36, lineHeight: 1.45, marginTop: 10}}>
          {d.antes}{' '}
          <span style={{backgroundImage: `linear-gradient(${C.oro}aa, ${C.oro}aa)`, backgroundRepeat: 'no-repeat', backgroundSize: `${kk * 100}% 100%`, fontWeight: 700, padding: '0 4px'}}>{d.destacado}</span>
          {' '}{d.despues}
        </div>
      </div>
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'organigrama') {
    // Raíz arriba y ramas debajo (poderes del Estado, instituciones, quién elige a quién)
    const hijos = d.ramas || [];
    const kr = sube(t, a + 0.2, a + 0.6);
    return (<T>
      <Ante txt={d.titulo} />
      <div style={{textAlign: 'center', marginTop: 14, opacity: kr}}>
        <div style={{display: 'inline-block', padding: '16px 30px', borderRadius: Math.min(C.radio, 16), background: C.oro, color: C.fondo, fontSize: 38, fontWeight: 900}}>{d.raiz}</div>
      </div>
      <div style={{height: 34, width: 4, background: C.barraB, margin: '0 auto', opacity: kr}} />
      <div style={{display: 'flex', gap: 14, justifyContent: 'center', borderTop: `4px solid ${C.barraB}`, paddingTop: 18, opacity: kr}}>
        {hijos.map((h, k) => {
          const kk = sube(t, a + 0.7 + k * 0.4, a + 1.1 + k * 0.4);
          return (<div key={k} style={{flex: 1, textAlign: 'center', opacity: kk, transform: `translateY(${(1 - kk) * 20}px)`}}>
            <div style={{padding: '14px 10px', borderRadius: Math.min(C.radio, 14), background: C.barra, fontSize: 32, fontWeight: 800, lineHeight: 1.1}}>{h.nombre}</div>
            {h.texto && <div style={{fontSize: 26, color: C.gris, marginTop: 8, lineHeight: 1.2}}>{h.texto}</div>}
          </div>);
        })}
      </div>
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'retratos') {
    // 2-3 retratos de archivo en fila, con nombre y años (imágenes: img<escena>_<n>.jpg, las baja montar.py)
    const ps = d.personas || [];
    return (<T>
      <Ante txt={d.titulo} />
      <div style={{display: 'flex', gap: 18, marginTop: 16}}>
        {ps.map((p, k) => {
          const kk = sube(t, a + 0.2 + k * 0.45, a + 0.7 + k * 0.45);
          return (<div key={k} style={{flex: 1, opacity: kk, transform: `scale(${0.9 + 0.1 * kk})`}}>
            <div style={{height: horizontal ? 300 : 380, borderRadius: Math.min(C.radio, 14), overflow: 'hidden', border: `3px solid ${p.destacar ? C.oro : C.barraB}`, position: 'relative'}}>
              <Img src={staticFile(`${e._id}/img/img${e._i}_${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${p.foco ?? 25}%`, filter: 'grayscale(1) contrast(1.15)'}} />
              <AbsoluteFill style={{background: C.oro, mixBlendMode: 'multiply', opacity: 0.25}} />
            </div>
            <div style={{fontSize: 32, fontWeight: 900, marginTop: 10, color: p.destacar ? C.oro : C.texto, lineHeight: 1.05}}>{p.nombre}</div>
            {p.texto && <div style={{fontSize: 26, color: C.gris, marginTop: 4}}>{p.texto}</div>}
          </div>);
        })}
      </div>
      <Fuente txt={d.fuente} />
    </T>);
  }
  if (d.tipo === 'titular') {
    // Frase grande palabra a palabra (cambio de ritmo; para escenas sobre fondo liso)
    const palabras = d.texto.split(' ');
    return (<div style={{position: 'absolute', left: horizontal ? 160 : 60, right: horizontal ? 160 : 60, top: horizontal ? 300 : 520, textAlign: 'center', fontFamily: C.titulo, fontWeight: C.pesoTitulo,
      fontSize: horizontal ? 110 : 112, lineHeight: 1.05, color: C.texto, textTransform: C.mayus ? 'uppercase' : 'none', opacity: ventana(t, a - 0.2, b, 0.3)}}>
      {d.antetitulo && <div style={{fontSize: 36, letterSpacing: 6, color: C.gris, marginBottom: 20, fontFamily: C.font}}>{d.antetitulo}</div>}
      {palabras.map((w, k) => {
        const kk = sube(t, a + k * (d.ritmo ?? 0.18), a + k * (d.ritmo ?? 0.18) + 0.25, Easing.out(Easing.back(2)));
        const oro = (d.destacar || []).includes(k);
        return <span key={k} style={{display: 'inline-block', margin: '0 14px', opacity: kk, transform: `translateY(${(1 - kk) * 40}px) scale(${0.7 + 0.3 * kk})`, color: oro ? C.oro : C.texto}}>{w}</span>;
      })}
    </div>);
  }
  if (d.tipo === 'pasos') {
    // Diagrama de proceso: cajas unidas por flechas que aparecen una a una
    const n = d.pasos.length;
    const paso = Math.max(0.4, Math.min(1.3, (b - a - 1) / Math.max(1, n)));
    return (<T>
      <Ante txt={d.titulo} />
      {d.pasos.map((x, k) => {
        const kk = sube(t, a + 0.2 + k * paso, a + 0.6 + k * paso);
        return (<div key={k} style={{opacity: kk, transform: `translateY(${(1 - kk) * 20}px)`}}>
          {k > 0 && <div style={{textAlign: 'center', fontSize: 34, color: C.oro, lineHeight: 1, margin: '6px 0'}}>▼</div>}
          <div style={{display: 'flex', gap: 18, alignItems: 'center', padding: '14px 20px', borderRadius: Math.min(C.radio, 16), background: C.barra}}>
            <div style={{fontSize: 34, fontWeight: 900, color: C.oro, minWidth: 40}}>{k + 1}</div>
            <div style={{fontSize: 34, fontWeight: 700, lineHeight: 1.2}}>{x}</div>
          </div>
        </div>);
      })}
      <Fuente txt={d.fuente} />
    </T>);
  }
  // texto
  return (<T>
    <Ante txt={d.antetitulo} />
    <div style={{fontSize: horizontal ? 52 : 56, fontWeight: C.pesoTitulo, fontFamily: C.titulo, marginTop: 10, lineHeight: 1.12}}>
      {d.titulo}{d.destacado && <span style={{color: C.oro}}> {d.destacado}</span>}</div>
    {d.texto && <div style={{fontSize: 36, fontWeight: 600, marginTop: 14, color: C.gris}}>{d.texto}</div>}
    <Fuente txt={d.fuente} />
  </T>);
}

// Fondo propio de una escena: foto o grabado de archivo (Wikimedia Commons, con «efecto Ken Burns») o fondo liso.
// Tapa el mapa mientras dura la escena; las tarjetas y subtítulos van encima.
export const archivoImagen = (e, i) => e.imagen.archivo || `img${i}.jpg`;
// Globo terráqueo (proyección ortográfica) que gira hasta un punto: «fondo": "globo", "globo": {"de": [lon, lat], "a": [lon, lat], "resalte": ["ESP"], "puntos": [[lon, lat]]}
function Globo({t, e, b}) {
  const C = useTema();
  const {width, height} = useVideoConfig();
  const k = ventana(t, e.s - 0.2, b, 0.35);
  if (k <= 0) return null;
  const g = e.globo || {};
  const a0 = g.de || [g.a ? g.a[0] - 60 : -30, 20], a1 = g.a || [-3.7, 40.4];
  const u = sube(t, e.s - 0.2, e.s + Math.min(3, Math.max(1.2, b - e.s - 0.5)), Easing.inOut(Easing.cubic));
  const [lon, lat] = geoInterpolate(a0, a1)(u);
  const R = Math.min(width, height) * (g.tam ?? 0.42);
  const proj = geoOrthographic().rotate([-lon, -lat]).scale(R).translate([width / 2, height * (width > height ? 0.5 : 0.42)]).clipAngle(90);
  const path = geoPath(proj);
  const res = new Set(g.resalte || []);
  return (
    <AbsoluteFill style={{opacity: k, background: `radial-gradient(circle at 50% 42%, ${mix(C.fondo, C.agua, 0.12)} 0%, ${C.fondo} 70%)`}}>
      <svg width={width} height={height}>
        <defs><radialGradient id="brilloGlobo" cx="38%" cy="32%" r="75%"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.16" /><stop offset="100%" stopColor="#000000" stopOpacity="0.45" /></radialGradient></defs>
        <circle cx={proj.translate()[0]} cy={proj.translate()[1]} r={R} fill={C.mar} stroke={C.borde} strokeWidth={2} />
        <path d={path(geoGraticule10())} fill="none" stroke={C.grat} strokeWidth={1.2} />
        {paisesGeo.features.map((f, j) => {
          const iso = f.properties.iso;
          const d = path(f);
          return d ? <path key={j} d={d} fill={res.has(iso) ? mix(C.tierra, C.oro, 0.75 * u) : mix(C.tierra, C.texto, 0.1)} stroke={C.borde} strokeWidth={1} /> : null;
        })}
        {(g.puntos || []).map((p, j) => {
          const xy = proj(p);
          const visible = geoPath(proj)({type: 'Point', coordinates: p});
          return xy && visible ? <circle key={j} cx={xy[0]} cy={xy[1]} r={10 + 6 * Math.sin(t * 5)} fill={C.rojo} opacity={u} /> : null;
        })}
        <circle cx={proj.translate()[0]} cy={proj.translate()[1]} r={R} fill="url(#brilloGlobo)" />
      </svg>
    </AbsoluteFill>
  );
}

// Entrada de una escena con fondo propio: fundido (por defecto), barrido, cortinilla, zoom o corte seco
function entrada(tipo, t, s, k, width) {
  const p = sube(t, s - 0.25, s + 0.25, Easing.inOut(Easing.cubic));
  if (tipo === 'barrido') return {opacity: k > 0 && t > s ? Math.min(1, k * 3) : k, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`};
  if (tipo === 'cortinilla') return {opacity: Math.min(1, k * 3), clipPath: `circle(${p * 75}% at 50% 45%)`};
  if (tipo === 'zoom') return {opacity: k, transform: `scale(${1.25 - 0.25 * p})`};
  if (tipo === 'corte') return {opacity: t >= s - 0.05 && k > 0 ? 1 : 0};
  return {opacity: k};
}

function Escenario({t, e, i, b, id}) {
  const C = useTema();
  const {width, height} = useVideoConfig();
  const k = ventana(t, e.s - 0.2, b, 0.35);
  if (k <= 0) return null;
  const u = Math.min(1, Math.max(0, (t - e.s + 0.2) / Math.max(1, b - e.s + 0.2)));
  // «clip»: vídeo real de archivo o de banco (Commons, Internet Archive, Pexels, Pixabay), sin sonido, recortado por montar.py
  // a clips/clip<n>.mp4 y con el mismo tratamiento de color que las fotos (tinte: "color" para dejarlo como viene)
  if (e.clip) {
    const cl = e.clip;
    const color = cl.tinte === 'color';
    const z = 1.04 + 0.06 * Math.min(1, Math.max(0, (t - e.s + 0.2) / Math.max(1, b - e.s + 0.2)));
    return (
      <AbsoluteFill style={{...entrada(e.transicion, t, e.s, k, width), overflow: 'hidden', background: C.oscuro}}>
        <Sequence from={Math.round((e.s - 0.2 + OFFSET) * FPS)} layout="none">
          <OffthreadVideo src={staticFile(`${id}/clips/clip${i}.mp4`)} muted
            style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(cl.foco || [50, 50])[0]}% ${(cl.foco || [50, 50])[1]}%`,
              transform: `scale(${z})`, filter: color ? 'saturate(0.9) contrast(1.05)' : 'grayscale(1) contrast(1.2) brightness(0.95)'}} />
        </Sequence>
        {!color && <AbsoluteFill style={{background: C.oro, mixBlendMode: 'multiply', opacity: 0.25}} />}
        <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.oscuro}cc 0%, transparent 22%, transparent 50%, ${C.oscuro}f0 100%)`}} />
        {cl.credito && <div style={{position: 'absolute', right: 24, top: width > height ? 1030 : 150, fontSize: 20, color: '#ffffffaa', fontFamily: C.font, textShadow: '0 1px 4px #000'}}>{cl.credito}</div>}
      </AbsoluteFill>
    );
  }
  if (e.imagen) {
    const im = e.imagen;
    // Movimientos de cámara sobre la imagen: acercar (por defecto), alejar, izquierda, derecha, subir, bajar, detalle, quieta
    const MOV = {acercar: [[1.05, 1.18], [0, 0]], alejar: [[1.25, 1.05], [0, 0]], izquierda: [[1.18, 1.18], [4, 0]], derecha: [[1.18, 1.18], [-4, 0]],
      subir: [[1.2, 1.2], [0, 4]], bajar: [[1.2, 1.2], [0, -4]], detalle: [[1.1, 1.6], [0, 0]], quieta: [[1.04, 1.04], [0, 0]],
      paneo: [[1.08, 1.12], [0, 0]], 'paneo-inverso': [[1.08, 1.12], [0, 0]]};
    const mov = MOV[im.mov] || MOV.acercar;
    const [z0, z1] = im.zoom || mov[0];
    let [fx, fy] = im.foco || [50, 30];
    // «paneo»: recorre de lado a lado un cuadro ancho (batallas, asambleas) sin recortarlo a la fuerza
    if (im.mov === 'paneo' || im.mov === 'paneo-inverso') fx = im.mov === 'paneo' ? 100 * Easing.inOut(Easing.sin)(u) : 100 - 100 * Easing.inOut(Easing.sin)(u);
    const der = im.deriva || mov[1];
    const ease = Easing.inOut(Easing.sin)(u);
    const dx = der[0] * ease, dy = der[1] * ease;
    const color = im.tinte === 'color';
    return (
      <AbsoluteFill style={{...entrada(e.transicion, t, e.s, k, width), overflow: 'hidden', background: C.oscuro}}>
        <Img src={staticFile(`${id}/img/${archivoImagen(e, i)}`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${fx}% ${fy}%`,
          transform: `scale(${z0 + (z1 - z0) * ease}) translate(${dx}%, ${dy}%)`, transformOrigin: `${fx}% ${fy}%`,
          filter: color ? 'saturate(0.85) contrast(1.05)' : 'grayscale(1) contrast(1.18) brightness(0.95)'}} />
        {!color && <AbsoluteFill style={{background: C.oro, mixBlendMode: 'multiply', opacity: 0.28}} />}
        <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.oscuro}cc 0%, transparent 22%, transparent 48%, ${C.oscuro}f0 100%)`}} />
        <AbsoluteFill style={{boxShadow: `inset 0 0 ${width * 0.25}px ${C.oscuro}`}} />
        {im.credito && <div style={{position: 'absolute', right: 24, top: width > height ? 1030 : 150, fontSize: 20, color: '#ffffffaa', fontFamily: C.font, textShadow: '0 1px 4px #000'}}>{im.credito}</div>}
      </AbsoluteFill>
    );
  }
  // «duo»: dos imágenes enfrentadas (arriba/abajo en vertical, izquierda/derecha en horizontal) con su rótulo.
  // «mosaico»: de 3 a 6 imágenes que aparecen una tras otra en rejilla. Campo «imagenes»: [{catalogo|commons|archivo, etiqueta, foco}]
  if ((e.fondo === 'duo' || e.fondo === 'mosaico') && e.imagenes) {
    const hz = width > height;
    const ims = e.imagenes;
    const n = ims.length;
    const duo = e.fondo === 'duo';
    const cols = duo ? (hz ? 2 : 1) : (hz ? Math.min(3, Math.ceil(n / 2)) : 2);
    const filas = Math.ceil(n / cols);
    const zona = duo ? {top: 0, h: height} : (hz ? {top: 140, h: height - 280} : {top: 170, h: 820});
    const w = width / cols, h = zona.h / filas;
    const paso = Math.min(0.6, Math.max(0.25, (b - e.s - 1) / Math.max(1, n)));
    return (
      <AbsoluteFill style={{...entrada(e.transicion, t, e.s, k, width), background: C.oscuro}}>
        {ims.map((p, j) => {
          const a = e.s + (duo ? j * 0.5 : j * paso);
          const q = sube(t, a - 0.2, a + 0.3, Easing.out(Easing.cubic));
          const x = (j % cols) * w, y = zona.top + Math.floor(j / cols) * h;
          const zz = 1.04 + 0.08 * Math.min(1, Math.max(0, (t - a) / 6));
          return (
            <div key={j} style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', opacity: q,
              transform: `translateY(${(1 - q) * 40}px)`, boxShadow: `inset 0 0 0 4px ${C.oscuro}`}}>
              <Img src={staticFile(`${id}/img/img${i}_m${j}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover',
                objectPosition: `50% ${(p.foco || [50, 25])[1]}%`, transform: `scale(${zz})`,
                filter: p.tinte === 'color' ? 'saturate(0.85)' : 'grayscale(1) contrast(1.15)'}} />
              <AbsoluteFill style={{background: `linear-gradient(180deg, transparent 55%, ${C.oscuro}e6 100%)`}} />
              {p.etiqueta && <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center',
                // en vertical el rótulo de abajo va arriba de su mitad: la parte baja la tapan los botones de Shorts
                ...(duo && !hz && j === 1 ? {top: 90} : {bottom: duo ? (hz ? 60 : 90) : 18}),
                fontFamily: C.titulo, fontWeight: C.pesoTitulo, fontSize: duo ? 64 : 38, color: j === e.destacar ? C.oro : C.texto,
                textShadow: '0 3px 12px #000', textTransform: 'uppercase'}}>{p.etiqueta}</div>}
            </div>);
        })}
        {duo && <div style={{position: 'absolute', left: hz ? width / 2 - 55 : width / 2 - 55, top: hz ? height / 2 - 55 : height / 2 - 55, width: 110, height: 110,
          borderRadius: 55, background: C.rojo, color: '#fff', fontFamily: C.titulo, fontWeight: 900, fontSize: 48, display: 'flex',
          alignItems: 'center', justifyContent: 'center', opacity: sube(t, e.s + 0.6, e.s + 0.9), boxShadow: '0 6px 30px #000a'}}>VS</div>}
      </AbsoluteFill>
    );
  }
  // fondo liso con rejilla tenue (escenas de concepto, cita o pregunta)
  return (
    <AbsoluteFill style={{...entrada(e.transicion, t, e.s, k, width), background: `radial-gradient(ellipse at 50% 30%, ${mix(C.fondo, C.oro, 0.10)} 0%, ${C.fondo} 65%)`}}>
      <AbsoluteFill style={{opacity: 0.5, backgroundImage: `linear-gradient(${C.grat} 1.5px, transparent 1.5px), linear-gradient(90deg, ${C.grat} 1.5px, transparent 1.5px)`,
        backgroundSize: '90px 90px', backgroundPosition: `${u * 40}px ${u * 60}px`}} />
    </AbsoluteFill>
  );
}

function LeyendaCoropleta({t, e, b}) {
  const C = useTema();
  const {width, height} = useVideoConfig();
  const hz = width > height;
  const cp = e.coropleta;
  if (cp.leyenda === false) return null;
  const k = ventana(t, e.s, b, 0.5);
  if (k <= 0) return null;
  const vs = Object.values(cp.valores); const lo = Math.min(...vs), hi = Math.max(...vs);
  const fin = cp.color === 'rojo' ? C.rojo : C.oro;
  const f = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',')) + (cp.sufijo || '');
  return (
    <div style={{position: 'absolute', left: hz ? 60 : 40, top: hz ? 150 : 520, width: hz ? 380 : 330, opacity: k, fontFamily: C.font, color: C.texto}}>
      {cp.titulo && <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.gris, textTransform: 'uppercase', marginBottom: 10}}>{cp.titulo}</div>}
      <div style={{height: 18, borderRadius: 9, background: `linear-gradient(90deg, ${mix(C.tierra, fin, 0.15)}, ${fin})`}} />
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 800, marginTop: 6}}><span>{f(lo)}</span><span>{f(hi)}</span></div>
      {cp.fuente && <div style={{fontSize: 20, color: C.gris, marginTop: 6}}>Fuente: {cp.fuente}</div>}
    </div>
  );
}

// Efectos de sonido (remotion/public/sfx, sintéticos): «whoosh» cuando la cámara se mueve, «pop» al entrar una tarjeta
function efectos(escenas) {
  const ef = [];
  let prev = null;
  escenas.forEach((e) => {
    if (e.cam) {
      if (prev && (Math.abs(e.cam[0] - prev[0]) + Math.abs(e.cam[1] - prev[1]) > prev[2] * 0.15 || Math.abs(Math.log(e.cam[2] / prev[2])) > 0.4))
        ef.push(['whoosh', e.s - 0.45, 0.22]);
      prev = e.cam;
    }
    if (e.imagen || e.clip || ['liso', 'globo', 'duo', 'mosaico'].includes(e.fondo)) ef.push(['whoosh', e.s - 0.35, 0.18]);
    if (e.tarjeta) ef.push(['pop', e.s + 0.3, 0.28]);
  });
  return ef;
}

// La música baja mientras habla la voz y sube un poco en las pausas
function hablando(palabras, t) {
  let lo = 0, hi = palabras.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (palabras[m].e < t - 0.35) lo = m + 1; else hi = m; }
  const w = palabras[lo];
  return w && w.s < t + 0.25 && w.e > t - 0.35;
}

const Gancho = ({t, lineas, z}) => {
  const C = useTema();
  const k = ventana(t, 0.05, z - 0.1, 0.35);
  if (k <= 0 || !lineas) return null;
  const est = {
    pequeno: {fontSize: 46, fontWeight: 800, color: C.texto, letterSpacing: 4},
    grande: {fontSize: 140, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.texto, lineHeight: 1.05},
    alerta: {fontSize: 104, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.rojo, lineHeight: 1.05},
    oro: {fontSize: 104, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.oro, lineHeight: 1.05},
  };
  return (
    <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: C.font, opacity: k, padding: '0 40px', boxSizing: 'border-box'}}>
      {lineas.map((l, i) => {
        const a = l.a ?? 0.2 + i * 0.8;
        const s = interpolate(t, [a, a + 0.35], [0, 1], {...CL, easing: Easing.out(Easing.back(2))});
        return <div key={i} style={{...est[l.estilo || 'grande'], opacity: s, transform: `scale(${0.6 + s * 0.4})`, textShadow: `0 8px 30px ${C.trazo}`}}>{l.txt}</div>;
      })}
    </div>
  );
};

function Contenido({guion, palabras, id}) {
  const C = useTema();
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const horizontal = width > height;
  const t = frame / FPS - OFFSET;
  const plan = planificar(guion, palabras);
  const {escenas, fin, finDe} = plan;
  const cam = camaraDe(escenas, horizontal);
  const c = capas(plan, C);
  const bloques = bloquesSubtitulos(palabras, horizontal ? 6 : 3);
  const largo = guion.formato === 'largo';
  // ducking suavizado: 0,8 con voz, 1,25 en pausas (precalculado una vez por fotograma)
  const duckMusica = React.useMemo(() => {
    const out = new Float32Array(durationInFrames); let v = 1;
    for (let f = 0; f < durationInFrames; f++) {
      const obj = hablando(palabras, f / FPS - OFFSET) ? 0.8 : 1.25;
      v += (obj - v) * 0.12; out[f] = v;
    }
    return out;
  }, [palabras, durationInFrames]);
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mapa t={t} cam={cam} {...c} relieve={guion.relieve ?? 0.7} atenuar={[...c.atenuar, [fin + 0.3, fin + 99, 0.6]]} />
      {escenas.map((e, i) => (e.imagen || e.clip || ['liso', 'duo', 'mosaico'].includes(e.fondo)) && <Escenario key={'f' + i} t={t} e={e} i={i} id={id} b={finDe(i, e.hasta || 0)} />)}
      {escenas.map((e, i) => e.fondo === 'globo' && <Globo key={'g' + i} t={t} e={e} b={finDe(i, e.hasta || 0)} />)}
      {!largo && <Gancho t={t} lineas={guion.gancho} z={escenas[0].z} />}
      {escenas.map((e, i) => e.tarjeta && <TarjetaEscena key={i} t={t} e={{...e, _id: id, _i: i}} b={finDe(i, e.tarjeta.hasta || 0)} />)}
      <Cabecera t={t} fin={fin} />
      <Subtitulos t={t} bloques={bloques} fin={fin} />
      {largo && escenas.map((e, i) => e.capitulo && <Capitulo key={i} t={t} a={e.s - 0.1} b={e.s + 2.8} num={e.num || ''} titulo={e.capitulo} />)}
      {largo ? <PantallaFinal t={t} a={fin + 0.4} /> : <Cierre t={t} a={fin + 0.2} creditos={guion.cierre} />}
      {escenas.map((e, i) => e.coropleta && <LeyendaCoropleta key={'l' + i} t={t} e={e} b={finDe(i, e.coropleta.hasta ?? e.hasta ?? 0)} />)}
      <Sequence from={Math.round(OFFSET * FPS)}><Audio src={staticFile(`${id}/narracion.mp3`)} /></Sequence>
      {guion.sfx !== false && efectos(escenas).map(([n, s, v], i) => s + OFFSET > 0 &&
        <Sequence key={'sfx' + i} from={Math.round((s + OFFSET) * FPS)} durationInFrames={FPS * 2}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>)}
      {guion.musica && <Audio src={staticFile(`${id}/musica.mp3`)}
        volume={(f) => interpolate(f, [0, 20, durationInFrames - 60, durationInFrames], [0, 0.16, 0.16, 0], CL) * (f > (fin + OFFSET) * FPS ? 1.9 : (duckMusica[f] ?? 1))} />}
    </AbsoluteFill>
  );
}

export const VideoGuion = ({guion, palabras, id}) => (
  <TemaProvider tema={guion.tema}><Contenido guion={guion} palabras={palabras} id={id} /></TemaProvider>
);
