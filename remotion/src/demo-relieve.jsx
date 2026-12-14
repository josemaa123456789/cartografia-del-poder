// Prueba visual: el mismo encuadre sin relieve, con relieve y con coropleta por comunidades.
// Los valores de la coropleta son DE EJEMPLO (no son datos reales).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, TemaProvider, useTema, Mapa, Cabecera, Tarjeta} from './comun.jsx';

const EJEMPLO = {'Andalucía': 0.9, 'Región de Murcia': 0.8, 'Comunitat Valenciana': 0.7, 'Canarias': 0.85, 'Extremadura': 0.75,
  'Castilla-La Mancha': 0.6, 'Comunidad de Madrid': 0.35, 'Cataluña': 0.45, 'Illes Balears': 0.5, 'Aragón': 0.3,
  'Galicia': 0.25, 'Principado de Asturias': 0.3, 'Cantabria': 0.2, 'País Vasco': 0.1, 'Navarra': 0.12, 'La Rioja': 0.18,
  'Castilla y León': 0.28, 'Ceuta': 0.95, 'Melilla': 0.95};

const Contenido = ({modo, cam}) => {
  const C = useTema();
  const t = useCurrentFrame() / FPS;
  const col = (k) => {
    const a = [0x2f, 0x4d, 0x6e], b = [0xf0, 0xb4, 0x29];
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
  };
  const valores = Object.fromEntries(Object.entries(EJEMPLO).map(([k, v]) => [k, col(v)]));
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mapa t={t} cam={cam} relieve={modo === 'plano' ? 0 : 0.85}
        regiones={modo === 'coropleta' ? {capa: 'ccaa', a: 0, b: 99, valores} : null}
        resalte={modo === 'coropleta' ? {} : {ESP: [0, 99]}}
        etiquetas={modo === 'coropleta' ? [] : [{p: [-3.7, 40.4], txt: 'ESPAÑA', a: 0, b: 99, tam: 54}, {p: [-6.5, 33.5], txt: 'MARRUECOS', a: 0, b: 99, tam: 38}]} />
      <Cabecera t={t} fin={99} />
      {modo === 'coropleta' && <Tarjeta t={t} a={0} b={99} offset={0}>
        <div style={{fontSize: 26, color: C.gris, letterSpacing: 4, fontWeight: 600}}>EJEMPLO DE COROPLETA POR COMUNIDADES</div>
        <div style={{fontSize: 44, fontWeight: 900, marginTop: 8, lineHeight: 1.1}}>Datos ficticios, solo para ver el estilo</div>
      </Tarjeta>}
    </AbsoluteFill>
  );
};
export const DemoRelieve = ({tema = 'noche', modo = 'relieve', cam = [[0, -3.5, 40, 16]]}) =>
  <TemaProvider tema={tema}><Contenido modo={modo} cam={cam} /></TemaProvider>;
