// Muestra de la plantilla de vídeo largo (16:9): capítulo, mapa con panel lateral y pantalla final
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, TemaProvider, useTema, Mapa, Tarjeta, Capitulo, PantallaFinal, Cabecera} from './comun.jsx';

const CAM = [[0, 30, 50, 40], [6, 24, 58, 14], [12, 24, 58, 13]];
const Contenido = () => {
  const C = useTema();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <Mapa t={t} cam={CAM} resalte={{EST: [5.5, 12], RUS: [5.5, 12, '#5b2e2e']}}
        etiquetas={[{p: [25.5, 58.7], txt: 'ESTONIA', a: 6, b: 12, tam: 40}, {p: [33, 57.5], txt: 'RUSIA', a: 6.3, b: 12, tam: 48}]}
        lineas={[{pts: [[27.4, 57.5], [27.7, 58.0], [27.5, 58.5], [28.2, 59.4]], a: 6.5, b: 12, dibujo: [6.6, 8.2], color: C.rojo, ancho: 9}]}
        marcadores={[{p: [28.19, 59.38], a: 7.5, b: 12, color: C.rojo}]} atenuar={[[13, 30, 0]]} />
      <Cabecera t={t} fin={12} />
      <Tarjeta t={t} a={7.8} b={12} offset={0}>
        <div style={{fontSize: 28, color: C.gris, letterSpacing: 4, fontWeight: 600}}>EJEMPLO DE PANEL LATERAL</div>
        <div style={{fontSize: 52, fontWeight: 900, marginTop: 10, lineHeight: 1.1}}>La frontera de Narva, cerrada</div>
      </Tarjeta>
      <Capitulo t={t} a={0.2} b={5.2} num={1} titulo="El nuevo telón de acero" />
      <PantallaFinal t={t} a={12.5} />
    </AbsoluteFill>
  );
};
export const DemoLargo = ({tema = 'glaciar'}) => <TemaProvider tema={tema}><Contenido /></TemaProvider>;
