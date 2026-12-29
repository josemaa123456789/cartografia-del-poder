// Miniatura (1280×720) del piloto: Leo ve borrarse a la persona que tiene al lado.
import React from 'react';
import {Personaje, mezclaPose, TINTA} from './personaje.jsx';
const p = (q) => mezclaPose(q, q, 1);
export const Miniatura = () => <svg viewBox="0 0 1280 720" width="1280" height="720">
  <defs><radialGradient id="fm" cx=".3" cy=".5" r=".9"><stop offset="0" stopColor="#ffd84a" /><stop offset="1" stopColor="#ff8a2a" /></radialGradient>
    <linearGradient id="bor" x1="0" x2="1"><stop offset=".1" stopColor="#fff" /><stop offset=".75" stopColor="#000" /></linearGradient><mask id="mb"><rect x="600" width="680" height="720" fill="url(#bor)" /></mask></defs>
  <rect width="1280" height="720" fill="url(#fm)" /><path d="M640 0H1280V720H560Z" fill="#3b1d78" /><path d="M640 0L560 720" stroke={TINTA} strokeWidth={14} />
  <Personaje quien="leo" pose={p('cabeza')} cara="panico" mira={[1, 0]} t={0.3} x={330} y={1090} escala={1.75} sombra={false} />
  <g mask="url(#mb)"><Personaje quien="abuela" pose={p('hablar')} cara="triste" mira={[-1, 0]} t={0.3} x={860} y={1060} escala={1.7} gira sombra={false} /></g>
  {[...Array(46)].map((_, i) => { const a = (i * 97) % 340, b = (i * 61) % 560; return <rect key={i} x={890 + a} y={110 + b} width={14 + (i % 4) * 9} height={14 + (i % 4) * 9} fill={['#b85a86', '#e6e0f0', '#f5c9a0'][i % 3]} opacity={1 - a / 420} transform={`rotate(${i * 31} ${890 + a} ${110 + b})`} />; })}
  <g stroke={TINTA} strokeLinejoin="round" paintOrder="stroke"><text fontFamily="Titular" x={955} y={132} textAnchor="middle" fontSize={106} strokeWidth={24} fill="#fff" transform="rotate(-3 955 128)">WHO IS SHE?</text></g>
</svg>;
