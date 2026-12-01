// Vídeo 1: «Ormuz, bloqueado» (Short, diciembre de 2026)
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {C as C0, FPS, TemaProvider, useTema, Mapa, Tarjeta, Subtitulos, bloquesSubtitulos, Cabecera, Cierre, ventana, sube} from './comun.jsx';
import palabras from './palabras-cerrado.json';

export const OFFSET = 0.5;
export const DUR = 59.1;
const FIN = 53.9;          // fin de la narración útil
const BLOQUES = bloquesSubtitulos(palabras);

const ORMUZ = [56.4, 26.5];
const FLUJO = [[49.6, 28.6], [52.5, 27.2], [55.2, 26.55], [56.4, 26.45], [57.4, 25.8], [58.8, 24.4], [61.5, 22.0], [64, 20]];
const RUTA_ASIA = [[56.4, 26.45], [58.8, 24.4], [62, 21], [68, 15], [76, 7.5], [82, 5.5], [92, 5.6], [98.5, 4.2], [103.6, 1.4], [106, 6], [110, 13], [114.5, 19.5], [119.5, 25.5], [122, 30.5]];
const RUTA_EUROPA = [[56.4, 26.45], [58.8, 22.5], [52, 13], [43.4, 12.6], [38.5, 19], [34.5, 26.5], [32.5, 30.5], [28, 33.2], [18, 35.5], [5, 37.5], [-5.6, 36]];
const OLEO_SAU = [[49.68, 25.94], [46.5, 25.2], [43, 24.6], [40, 24.3], [38.06, 24.09]];
const OLEO_EAU = [[53.7, 23.8], [55, 24.3], [56.33, 25.12]];

const CAM = [
  [-0.5, 58, 24, 60], [1.5, 58, 24, 55], [6.4, 56.4, 26.5, 9], [7.8, 56.4, 26.5, 8.5],
  [8.7, 54, 30, 24], [12.2, 54, 30, 23], [12.9, 56.4, 26.4, 8], [17.4, 56.4, 26.4, 7.5],
  [18.4, 80, 18, 70], [24.0, 80, 18, 66], [24.9, 47.5, 24.5, 24], [32.1, 47.5, 24.5, 22],
  [32.9, 56.4, 26.4, 9], [41.3, 56.4, 26.4, 8.5], [42.1, 56.6, 26.2, 3.6], [48.4, 56.6, 26.2, 3.4],
  [49.6, 40, 22, 80], [54, 40, 22, 84], [60, 40, 22, 90],
];

const RESALTE = {IRN: [0.6, 17.4], SAU: [24.9, 32.1], ARE: [24.9, 32.1], OMN: [41.6, 48.4]};

const ETIQUETAS = [
  {p: [54.5, 32.4], txt: 'IRÁN', a: 4.2, b: 7.9, tam: 40},
  {p: [53.5, 32.0], txt: 'IRÁN', a: 8.7, b: 12.3, tam: 44},
  {p: [57.3, 27.45], txt: 'ESTRECHO DE ORMUZ', a: 5.6, b: 7.9, tam: 34, oro: true},
  {p: [57.7, 25.55], txt: 'BLOQUEADO', a: 13.0, b: 17.4, tam: 38, rojo: true},
  {p: [102, 31], txt: 'ASIA', a: 19.0, b: 24.0, tam: 64, oro: true},
  {p: [44.5, 26.4], txt: 'ARABIA SAUDÍ', a: 26.6, b: 32.1, tam: 32},
  {p: [42.6, 22.4], txt: 'Oleoducto\nEste-Oeste', a: 27.0, b: 32.1, tam: 28, oro: true},
  {p: [39.8, 25.9], txt: 'Yanbu\n(mar Rojo)', a: 27.2, b: 32.1, tam: 24},
  {p: [54.0, 22.3], txt: 'EAU', a: 28.3, b: 32.1, tam: 28},
  {p: [56.6, 24.2], txt: 'Fuyaira', a: 28.6, b: 32.1, tam: 24},
  {p: [57.8, 26.15], txt: 'Ruta sur\n(no autorizada\npor Irán)', a: 45.3, b: 48.4, tam: 28, rojo: true},
  {p: [56.7, 27.45], txt: 'IRÁN', a: 42.2, b: 48.4, tam: 38},
  {p: [55.95, 25.55], txt: 'OMÁN', a: 42.2, b: 48.4, tam: 30},
];

const LINEAS = [
  {pts: [[56.33, 26.4], [56.47, 27.08]], a: 2.6, b: 17.4, dibujo: [2.6, 3.3], color: 'ROJO', ancho: 12},
  {pts: FLUJO, a: 13.0, b: 17.4, color: 'GRIS', particulas: {n: 3, vel: 0.04}},
  {pts: FLUJO, a: 18.2, b: 24.0, particulas: {n: 16, vel: 0.12}},
  {pts: RUTA_ASIA, a: 18.6, b: 24.0, dibujo: [19.2, 23.0]},
  {pts: OLEO_SAU, a: 26.4, b: 32.2, dibujo: [26.6, 28.2], ancho: 7},
  {pts: OLEO_EAU, a: 28.2, b: 32.2, dibujo: [28.3, 29.6], ancho: 7},
  {pts: [[55.7, 26.38], [56.3, 26.08], [56.75, 25.92], [57.3, 25.5]], a: 45.3, b: 48.4, color: 'ROJO', discontinua: true, ancho: 7},
  {pts: RUTA_ASIA, a: 50.0, b: 54.0, dibujo: [50.2, 52.4]},
  {pts: RUTA_EUROPA, a: 50.4, b: 54.0, dibujo: [50.6, 52.8]},
];

const MARCADORES = [
  {p: ORMUZ, a: 1.0, b: 12.3}, {p: ORMUZ, a: 12.9, b: 17.4, color: 'ROJO'},
  {p: ORMUZ, a: 32.9, b: 41.3}, {p: ORMUZ, a: 49.6, b: 54.0, color: 'ROJO'},
  {p: [56.55, 26.1], a: 44.45, b: 48.4, tipo: 'explosion', color: 'ROJO'},
  {p: [56.9, 25.86], a: 44.95, b: 48.4, tipo: 'explosion', color: 'ROJO'},
];

const ATENUAR = [[32.7, 41.3, 0.5], [54.0, 70, 0.6]];

// ---------- Tarjetas ----------
const Fila = ({t, a, fecha, texto, rojo}) => {
  const C = useTema(); const FONT = C.font;
  return (
  <div style={{display: 'flex', gap: 26, alignItems: 'baseline', marginTop: 22, opacity: ventana(t, a, 99, 0.3),
    transform: `translateX(${(1 - sube(t, a, a + 0.35)) * -30}px)`}}>
    <div style={{fontSize: 34, fontWeight: 900, color: rojo ? C.rojo : C.oro, minWidth: 170}}>{fecha}</div>
    <div style={{fontSize: 38, fontWeight: 700, lineHeight: 1.2}}>{texto}</div>
  </div>
  );
};

const Cronologia = ({t}) => {
  const C = useTema(); const FONT = C.font;
  return (
  <Tarjeta t={t} a={8.0} b={17.5} offset={OFFSET} y={1000}>
    <div style={{fontSize: 30, fontWeight: 600, color: C.gris, letterSpacing: 4}}>CRONOLOGÍA 2026</div>
    <Fila t={t} a={8.1} fecha="28 FEB" texto="Ataques de EE. UU. e Israel contra Irán" />
    <Fila t={t} a={8.6} fecha="" texto="Irán bloquea Ormuz" rojo />
    <Fila t={t} a={12.6} fecha="8 ABR" texto="Alto el fuego" />
    <Fila t={t} a={14.8} fecha="HOY" texto="Tráfico muy por debajo de lo normal" rojo />
  </Tarjeta>
  );
};

const Antes = ({t}) => {
  const C = useTema(); const FONT = C.font;
  const v = interpolate(t, [20.2, 21.6], [0, 20], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <Tarjeta t={t} a={17.9} b={24.1} offset={OFFSET} y={1000}>
      <div style={{fontSize: 30, fontWeight: 600, color: C.gris, letterSpacing: 4}}>ANTES DE LA GUERRA · 2024</div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
        <div style={{fontSize: 170, fontWeight: 900, color: C.oro, lineHeight: 1.05}}>{Math.round(v)}<span style={{fontSize: 100}}> M</span></div>
        <div style={{fontSize: 42, fontWeight: 800, lineHeight: 1.15}}>barriles<br />al día</div>
      </div>
      <div style={{fontSize: 38, fontWeight: 600}}>≈ <span style={{color: C.oro}}>1 de cada 5</span> del consumo mundial</div>
      <div style={{fontSize: 24, color: C.gris, marginTop: 20}}>Fuente: EIA (2025)</div>
    </Tarjeta>
  );
};

const Desvio = ({t}) => {
  const C = useTema(); const FONT = C.font;
  const a = sube(t, 30.3, 31.8);
  const barra = (lbl, val, color, k) => (
    <div style={{marginTop: 24}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 38, fontWeight: 700}}>
        <span>{lbl}</span><span style={{color}}>{(val * k).toFixed(val < 10 ? 1 : 0).replace('.', ',')} M</span>
      </div>
      <div style={{height: 42, background: C.barra, borderRadius: 12, marginTop: 10}}>
        <div style={{width: `${(val / 20) * 100 * k}%`, height: '100%', background: color, borderRadius: 12}} />
      </div>
    </div>
  );
  return (
    <Tarjeta t={t} a={28.9} b={32.3} offset={OFFSET} y={1040}>
      <div style={{fontSize: 30, fontWeight: 600, color: C.gris, letterSpacing: 3}}>MILLONES DE BARRILES AL DÍA</div>
      {barra('Por Ormuz (antes)', 20, C.barraB, 1)}
      {barra('Oleoductos de desvío', 2.6, C.oro, a)}
      <div style={{fontSize: 24, color: C.gris, marginTop: 20}}>Fuente: EIA (2025)</div>
    </Tarjeta>
  );
};

const Propuesta = ({t}) => {
  const C = useTema(); const FONT = C.font;
  const sello = sube(t, 39.3, 39.6, Easing.out(Easing.back(2.5)));
  return (
    <Tarjeta t={t} a={32.5} b={41.4} offset={OFFSET} y={520}>
      <div style={{fontSize: 30, fontWeight: 600, color: C.gris, letterSpacing: 4}}>LA PROPUESTA DE IRÁN</div>
      <div style={{fontSize: 56, fontWeight: 900, marginTop: 12, lineHeight: 1.1}}>Reabrir Ormuz en <span style={{color: C.oro}}>48 h</span></div>
      <div style={{fontSize: 36, fontWeight: 600, marginTop: 22, color: C.gris}}>si Estados Unidos:</div>
      <div style={{fontSize: 40, fontWeight: 700, marginTop: 12, opacity: ventana(t, 35.6, 99, 0.3)}}>▸ levanta el bloqueo de sus puertos</div>
      <div style={{fontSize: 40, fontWeight: 700, marginTop: 10, opacity: ventana(t, 37.4, 99, 0.3)}}>▸ descongela sus activos</div>
      <div style={{position: 'absolute', right: 40, bottom: -40, transform: `rotate(-8deg) scale(${sello})`, opacity: sello,
        border: `6px solid ${C.rojo}`, color: C.rojo, fontSize: 54, fontWeight: 900, padding: '10px 26px', borderRadius: 14,
        background: C.tarjeta, letterSpacing: 3}}>SIN ACUERDO</div>
    </Tarjeta>
  );
};

const Minas = ({t}) => {
  const C = useTema(); const FONT = C.font;
  return (
  <Tarjeta t={t} a={41.8} b={48.5} offset={OFFSET} y={1190}>
    <div style={{fontSize: 30, fontWeight: 600, color: C.gris, letterSpacing: 4}}>30 DE NOVIEMBRE</div>
    <div style={{fontSize: 48, fontWeight: 900, marginTop: 10, lineHeight: 1.15}}>
      <span style={{color: C.rojo}}>2 petroleros</span> alcanzan minas al salir por la ruta sur
    </div>
    <div style={{fontSize: 24, color: C.gris, marginTop: 18}}>Fuente: Reuters · ubicación en el mapa aproximada</div>
  </Tarjeta>
  );
};

const Gancho = ({t}) => {
  const C = useTema(); const FONT = C.font;
  const k = ventana(t, 0.1, 7.7, 0.35);
  if (k <= 0) return null;
  const linea = (txt, a, estilo) => {
    const s = interpolate(t, [a, a + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
    return <div style={{...estilo, opacity: s, transform: `scale(${0.6 + s * 0.4})`, textShadow: '0 8px 30px rgba(0,0,0,0.7)'}}>{txt}</div>;
  };
  return (
    <div style={{position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, opacity: k}}>
      {linea('DESDE EL 28 DE FEBRERO', 0.4, {fontSize: 46, fontWeight: 800, color: C.texto, letterSpacing: 4})}
      {linea('ORMUZ', 1.8, {fontSize: 150, fontWeight: C.pesoTitulo, fontFamily: C.titulo, color: C.texto, lineHeight: 1.05})}
      {linea('BLOQUEADO', 2.65, {fontSize: 110, fontWeight: 900, color: C.rojo, lineHeight: 1.05})}
    </div>
  );
};

const Contenido = () => {
  const C = useTema();
  const col = (x) => (x === 'ROJO' ? C.rojo : x === 'GRIS' ? C.gris : x);
  const lineas = LINEAS.map((l) => ({...l, color: col(l.color)}));
  const marcadores = MARCADORES.map((m) => ({...m, color: col(m.color)}));
  const frame = useCurrentFrame();
  const t = frame / FPS - OFFSET;
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mapa t={t} cam={CAM} resalte={RESALTE} etiquetas={ETIQUETAS} lineas={lineas} marcadores={marcadores} atenuar={ATENUAR} />
      <Gancho t={t} />
      <Cronologia t={t} />
      <Antes t={t} />
      <Desvio t={t} />
      <Propuesta t={t} />
      <Minas t={t} />
      <Cabecera t={t} fin={FIN} />
      <Subtitulos t={t} bloques={BLOQUES} fin={FIN} />
      <Cierre t={t} a={54.0} creditos="Datos: EIA, Reuters, EFE · Mapas: Natural Earth · Producido con IA" />
      <Sequence from={Math.round(OFFSET * FPS)}><Audio src={staticFile('narracion-cerrado.mp3')} /></Sequence>
      <Audio src={staticFile('musica-cerrado.mp3')}
        volume={(f) => interpolate(f, [0, 20, DUR * FPS - 60, DUR * FPS], [0, 0.16, 0.16, 0], {extrapolateRight: 'clamp'}) * (f > (FIN + OFFSET) * FPS ? 1.9 : 1)} />
    </AbsoluteFill>
  );
};

export const OrmuzCerrado = ({tema = 'noche'}) => <TemaProvider tema={tema}><Contenido /></TemaProvider>;
