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

// Episodio 2: la jirafa que Ollie se acaba de inventar está detrás de él.
import {Jirafa} from './motor.jsx';
export const MiniaturaMentira = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><defs><radialGradient id="fm2" cx=".35" cy=".5" r=".9"><stop offset="0" stopColor="#6fd6ff" /><stop offset="1" stopColor="#1f6fd0" /></radialGradient></defs><rect width="1280" height="720" fill="url(#fm2)" />
  <g transform="translate(1330 1730) scale(-1.55 1.55)"><Jirafa t={0.2} /></g>
  <Personaje quien="leo" pose={p('cabeza')} cara="panico" mira={[1, -0.3]} t={0.3} x={330} y={1110} escala={1.75} sombra={false} />
  <g stroke={TINTA} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle"><text fontFamily="Titular" x={850} y={655} fontSize={120} strokeWidth={26} fill="#ffc93c" transform="rotate(-3 840 640)">I MADE IT UP</text></g></svg>;

// Episodio 3: tres palabras y un calcetín en la boca.
export const MiniaturaPalabras = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><defs><radialGradient id="fm3" cx=".35" cy=".5" r=".9"><stop offset="0" stopColor="#ffe14d" /><stop offset="1" stopColor="#ff9a1f" /></radialGradient></defs><rect width="1280" height="720" fill="url(#fm3)" />
  <Personaje quien="leo" pose={p('cabeza')} cara="panico" mira={[1, -0.2]} t={0.3} x={360} y={1110} escala={1.75} sombra={false} />
  <g transform="translate(385 452) scale(1.7) rotate(-4)" stroke={TINTA} strokeWidth={6} strokeLinejoin="round"><path d="M-26 -8 H26 V58 Q26 78 46 84 L78 92 Q98 104 84 122 Q74 132 40 126 Q-26 118 -26 66Z" fill="#fff" /><path d="M-22 18 H22 M-22 36 H22" stroke="#e8453c" strokeWidth={9} /></g>
  <g transform="translate(955 350) rotate(4)"><rect x={-270} y={-275} width={540} height={550} rx={60} fill={TINTA} stroke="#fff" strokeWidth={14} /><text y={95} textAnchor="middle" fontFamily="Titular" fontSize={430} fill="#ff4d3d">3</text><text y={225} textAnchor="middle" fontFamily="Titular" fontSize={86} fill="#fff">WORDS LEFT</text></g></svg>;
