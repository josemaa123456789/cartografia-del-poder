import React from 'react';
import {AbsoluteFill} from 'remotion';
import {geoOrthographic, geoEquirectangular, geoPath, geoGraticule10, geoGraticule} from 'd3-geo';
import mundo from '../public/mundo.json';

const C = {fondo: '#08121d', mar: '#0b1a2a', tierra: '#18293b', borde: '#2c4560', oro: '#f0b429', texto: '#f4f1ea', gris: '#8ea3ba'};
const FONT = 'Inter, sans-serif';

// Foto de perfil: globo ortográfico centrado en Ormuz/Oriente Medio con meridianos dorados
export const Avatar = () => {
  const S = 800;
  const proy = geoOrthographic().rotate([-45, -22]).scale(300).translate([S / 2, S / 2]).clipAngle(90);
  const camino = geoPath(proy);
  const grat = geoGraticule().step([20, 20])();
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <svg width={S} height={S}>
        <defs>
          <radialGradient id="g" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#14304b" />
            <stop offset="100%" stopColor="#081522" />
          </radialGradient>
          <filter id="b"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <circle cx={S / 2} cy={S / 2} r={300} fill="url(#g)" />
        {mundo.features.map((f, i) => (
          <path key={i} d={camino(f)} fill={f.properties.iso === 'IRN' || f.properties.iso === 'OMN' ? '#35577a' : C.tierra} stroke={C.borde} strokeWidth={1.2} />
        ))}
        <path d={camino(grat)} fill="none" stroke={C.oro} strokeOpacity={0.35} strokeWidth={1.4} />
        {/* meridiano principal resaltado */}
        <path d={camino({type: 'LineString', coordinates: Array.from({length: 37}, (_, i) => [56.4, -90 + i * 5])})}
          fill="none" stroke={C.oro} strokeWidth={5} />
        <circle cx={proy([56.4, 26.5])[0]} cy={proy([56.4, 26.5])[1]} r={16} fill={C.oro} filter="url(#b)" />
        <circle cx={proy([56.4, 26.5])[0]} cy={proy([56.4, 26.5])[1]} r={10} fill={C.oro} />
        <circle cx={S / 2} cy={S / 2} r={300} fill="none" stroke={C.oro} strokeWidth={10} />
        <circle cx={S / 2} cy={S / 2} r={330} fill="none" stroke={C.oro} strokeOpacity={0.35} strokeWidth={3} />
      </svg>
    </AbsoluteFill>
  );
};

// Banner 2560x1440; zona segura central 1546x423
export const Banner = () => {
  const W = 2560, H = 1440;
  const proy = geoEquirectangular().scale(W / (2 * Math.PI) * 1.05).translate([W / 2, H / 2 + 40]);
  const camino = geoPath(proy);
  return (
    <AbsoluteFill style={{background: C.fondo}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="v" cx="50%" cy="50%" r="60%">
            <stop offset="35%" stopColor="#08121d" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#08121d" stopOpacity="0.95" />
          </radialGradient>
          <linearGradient id="franja" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#08121d" stopOpacity="0" />
            <stop offset="50%" stopColor="#08121d" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#08121d" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={C.mar} />
        <path d={camino(geoGraticule10())} fill="none" stroke="#16304a" strokeWidth={1.5} />
        {mundo.features.map((f, i) => (
          <path key={i} d={camino(f)} fill={C.tierra} stroke={C.borde} strokeWidth={1.4} />
        ))}
        {/* rutas marítimas estilizadas */}
        {[[[56.4, 26.5], [62, 21], [76, 7.5], [98.5, 4.2], [103.6, 1.4], [114.5, 19.5], [122, 30.5]],
          [[56.4, 26.5], [58.8, 22], [51, 12.5], [43.4, 12.6], [38, 20], [32.5, 30], [25, 34], [12, 37.5], [-5.6, 36]],
          [[-79.6, 9], [-90, 15], [-118, 33], [-140, 38], [-165, 40]]].map((r, i) => (
          <path key={i} d={'M' + r.map((p) => proy(p).join(',')).join('L')} fill="none" stroke={C.oro} strokeOpacity={0.55}
            strokeWidth={4} strokeDasharray="14 10" />
        ))}
        {[[56.4, 26.5], [101, 2.5], [43.4, 12.6], [32.5, 30], [-5.6, 36], [-79.6, 9], [29, 41]].map((p, i) => {
          const [x, y] = proy(p);
          return <g key={i}><circle cx={x} cy={y} r={22} fill="none" stroke={C.oro} strokeWidth={3} opacity={0.6} /><circle cx={x} cy={y} r={9} fill={C.oro} /></g>;
        })}
        <rect width={W} height={H} fill="url(#v)" />
        <rect x={0} y={H / 2 - 260} width={W} height={520} fill="url(#franja)" />
      </svg>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', fontFamily: FONT, color: C.texto, textAlign: 'center'}}>
        <div style={{fontSize: 44, letterSpacing: 22, color: C.gris, fontWeight: 600}}>CARTOGRAFÍA DEL</div>
        <div style={{fontSize: 172, letterSpacing: 26, fontWeight: 900, lineHeight: 1}}>PODER</div>
        <div style={{width: 640, height: 7, background: C.oro, margin: '26px 0 26px', borderRadius: 4}} />
        <div style={{fontSize: 46, fontWeight: 600}}>Geopolítica explicada con mapas y datos</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
