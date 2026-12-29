// Foto de perfil (800×800) y cabecera (2560×1440, lo importante dentro de los 1546×423 centrales) del canal «Good Luck, Ollie».
import React from 'react';
import {Personaje, mezclaPose, TINTA} from './personaje.jsx';
const p = (q) => mezclaPose(q, q, 1);
const Rayos = ({x, y, r, c}) => <g opacity={0.55}>{[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 16; return <path key={i} d={`M${x} ${y}L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}L${x + Math.cos(b) * r} ${y + Math.sin(b) * r}Z`} fill={c} />; })}</g>;
export const Avatar = () => <svg viewBox="0 0 800 800" width="800" height="800"><rect width="800" height="800" fill="#ffc93c" /><Rayos x={400} y={400} r={800} c="#ff9f2e" />
  <Personaje quien="leo" pose={p('quieto')} cara="panico" mira={[0, 0]} t={0.3} x={400} y={1265} escala={1.95} sombra={false} /></svg>;
export const Cabecera = () => { const f = [['delegado', 'enfado', 'jarras', 330], ['samir', 'risa', 'arriba', 560], ['marta', 'duda', 'pensar', 2030], ['dani', 'risa', 'jarras', 2230]];
  return <svg viewBox="0 0 2560 1440" width="2560" height="1440"><rect width="2560" height="1440" fill="#3b1d78" /><Rayos x={1280} y={720} r={1700} c="#4f2a99" /><rect y={905} width="2560" height="535" fill="#2b1459" />
    {f.map(([q, c, po, x], i) => <Personaje key={i} quien={q} cara={c} pose={p(po)} mira={[x < 1280 ? 1 : -1, 0]} gira={x > 1280} t={0.4 + i} semilla={i} x={x} y={922} escala={0.66} />)}
    <Personaje quien="leo" cara="panico" pose={p('cabeza')} mira={[0, 0]} t={0.3} x={800} y={922} escala={0.68} /><Personaje quien="abuela" cara="risa" pose={p('hablar')} mira={[-1, 0]} t={1} x={1870} y={922} escala={0.64} gira />
    <g textAnchor="middle" stroke={TINTA} strokeLinejoin="round" paintOrder="stroke"><text fontFamily="Titular" x={1325} y={660} fontSize={150} strokeWidth={30} fill="#fff" transform="rotate(-3 1325 660)">GOOD LUCK,</text><text fontFamily="Titular" x={1325} y={815} fontSize={180} strokeWidth={34} fill="#ffc93c" transform="rotate(-3 1325 815)">OLLIE!</text>
      <text fontFamily="Texto" fontWeight={800} x={1325} y={895} fontSize={38} strokeWidth={12} fill="#fff">What if it happened to you?</text></g></svg>; };
