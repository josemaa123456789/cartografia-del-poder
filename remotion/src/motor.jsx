// Motor genérico: convierte videos/<carpeta>/guion.json + palabras.json en un vídeo.
// Cada escena empieza en su primera palabra narrada; mapa, etiquetas, rutas y tarjetas se sincronizan solos.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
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
  const y = d.posicion === 'arriba' || (alta && d.posicion !== 'abajo') ? 460 : 1000;
  const T = (props) => <Tarjeta t={t} a={a} b={b} offset={OFFSET} y={y} yH={d.posicion === 'abajo' ? 560 : 170} {...props} />;
  const fmt = (v, dec) => v.toFixed(dec).replace('.', ',');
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
  // texto
  return (<T>
    <Ante txt={d.antetitulo} />
    <div style={{fontSize: horizontal ? 52 : 56, fontWeight: C.pesoTitulo, fontFamily: C.titulo, marginTop: 10, lineHeight: 1.12}}>
      {d.titulo}{d.destacado && <span style={{color: C.oro}}> {d.destacado}</span>}</div>
    {d.texto && <div style={{fontSize: 36, fontWeight: 600, marginTop: 14, color: C.gris}}>{d.texto}</div>}
    <Fuente txt={d.fuente} />
  </T>);
}

function LeyendaCoropleta({t, e, b}) {
  const C = useTema();
  const {width, height} = useVideoConfig();
  const hz = width > height;
  const cp = e.coropleta;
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
      <Mapa t={t} cam={cam} {...c} relieve={guion.relieve ?? 0.8} atenuar={[...c.atenuar, [fin + 0.3, fin + 99, 0.6]]} />
      {!largo && <Gancho t={t} lineas={guion.gancho} z={escenas[0].z} />}
      {escenas.map((e, i) => e.tarjeta && <TarjetaEscena key={i} t={t} e={e} b={finDe(i, e.tarjeta.hasta || 0)} />)}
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
