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
import {Jirafa, Nota} from './motor.jsx';
export const MiniaturaMentira = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><defs><radialGradient id="fm2" cx=".35" cy=".5" r=".9"><stop offset="0" stopColor="#6fd6ff" /><stop offset="1" stopColor="#1f6fd0" /></radialGradient></defs><rect width="1280" height="720" fill="url(#fm2)" />
  <g transform="translate(1330 1730) scale(-1.55 1.55)"><Jirafa t={0.2} /></g>
  <Personaje quien="leo" pose={p('cabeza')} cara="panico" mira={[1, -0.3]} t={0.3} x={330} y={1110} escala={1.75} sombra={false} />
  <g stroke={TINTA} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle"><text fontFamily="Titular" x={850} y={655} fontSize={120} strokeWidth={26} fill="#ffc93c" transform="rotate(-3 840 640)">I MADE IT UP</text></g></svg>;

// Episodio 3: tres palabras y un calcetín en la boca.
export const MiniaturaPalabras = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><defs><radialGradient id="fm3" cx=".35" cy=".5" r=".9"><stop offset="0" stopColor="#ffe14d" /><stop offset="1" stopColor="#ff9a1f" /></radialGradient></defs><rect width="1280" height="720" fill="url(#fm3)" />
  <Personaje quien="leo" pose={p('cabeza')} cara="panico" mira={[1, -0.2]} t={0.3} x={360} y={1110} escala={1.75} sombra={false} />
  <g transform="translate(385 452) scale(1.7) rotate(-4)" stroke={TINTA} strokeWidth={6} strokeLinejoin="round"><path d="M-26 -8 H26 V58 Q26 78 46 84 L78 92 Q98 104 84 122 Q74 132 40 126 Q-26 118 -26 66Z" fill="#fff" /><path d="M-22 18 H22 M-22 36 H22" stroke="#e8453c" strokeWidth={9} /></g>
  <g transform="translate(955 350) rotate(4)"><rect x={-270} y={-275} width={540} height={550} rx={60} fill={TINTA} stroke="#fff" strokeWidth={14} /><text y={95} textAnchor="middle" fontFamily="Titular" fontSize={430} fill="#ff4d3d">3</text><text y={225} textAnchor="middle" fontFamily="Titular" fontSize={86} fill="#fff">WORDS LEFT</text></g></svg>;

// Episodio 4: el mismo Ollie, 53 días después.
const Hoja = ({x, mes, dia, g}) => <g transform={`translate(${x} 575) rotate(${g})`}><rect x={-150} y={-90} width={300} height={205} rx={26} fill="#fffaf0" stroke={TINTA} strokeWidth={12} /><path d="M-150 -18 V-64 a26 26 0 0 1 26 -26 H124 a26 26 0 0 1 26 26 V-18Z" fill="#e8453c" stroke={TINTA} strokeWidth={12} /><text y={-30} textAnchor="middle" fontFamily="Titular" fontSize={60} fill="#fff">{mes}</text><text y={98} textAnchor="middle" fontFamily="Titular" fontSize={125} fill={TINTA}>{dia}</text></g>;
export const MiniaturaEdad = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><rect width="1280" height="720" fill="#ffd23f" /><path d="M690 0H1280V720H590Z" fill="#7a2fc0" /><path d="M690 0L590 720" stroke="#fff" strokeWidth={16} />
  <Personaje quien="leo" pose={p('jarras')} cara="feliz" mira={[0.3, 0]} t={0.3} x={400} y={1040} escala={1.65} sombra={false} />
  <Personaje quien="leo81" pose={p('cabeza')} cara="panico" mira={[-0.6, 0]} t={0.3} x={885} y={1020} escala={1.7} sombra={false} />
  <Hoja x={165} mes="JAN" dia="1" g={-5} /><Hoja x={1115} mes="FEB" dia="23" g={5} /></svg>;

// Episodio 5: el botón que deshace los últimos diez segundos.
export const MiniaturaDeshacer = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><rect width="1280" height="720" fill="#35c3d6" /><g transform="translate(560 420)" opacity={0.28}>{[...Array(14)].map((_, i) => <path key={i} d="M0 0 L-90 -1400 L90 -1400Z" fill="#fff" transform={`rotate(${i * 360 / 14})`} />)}</g>
  <Personaje quien="june" pose={p('jarras')} cara="duda" mira={[1, 0]} t={0.3} x={1040} y={1075} escala={1.65} gira sombra={false} />
  <Personaje quien="leo" pose={p('arriba')} cara="panico" mira={[0.7, 0.5]} t={0.3} x={270} y={1060} escala={1.6} sombra={false} />
  <g stroke={TINTA} strokeWidth={14} strokeLinejoin="round"><path d="M390 640 V560 Q390 530 420 530 H860 Q890 530 890 560 V740 H390Z" fill="#2a2d3a" /><path d="M450 530 V450 Q450 330 640 330 Q830 330 830 450 V530Z" fill="#ff3b30" /><path d="M510 420 Q540 372 610 364" stroke="#fff" fill="none" strokeWidth={20} strokeLinecap="round" /></g>
  <g stroke={TINTA} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle"><text fontFamily="Titular" x={640} y={505} fontSize={150} strokeWidth={22} fill="#fff">UNDO</text><text fontFamily="Titular" x={640} y={665} fontSize={92} strokeWidth={10} fill="#ffc93c">10 SECONDS</text></g></svg>;

// Episodio 6: el número que flota sobre tu mejor amigo… y sobre tu vecino.
export const MiniaturaNota = () => <svg viewBox="0 0 1280 720" width="1280" height="720"><rect width="1280" height="720" fill="#8f5be8" /><path d="M0 0H430L390 720H0Z" fill="#2fbf71" /><path d="M850 0H1280V720H890Z" fill="#f0433a" /><path d="M430 0L390 720 M850 0L890 720" stroke="#fff" strokeWidth={14} />
  <Personaje quien="dani" pose={p('jarras')} cara="risa" t={0.3} x={195} y={1030} escala={1.3} sombra={false} /><Personaje quien="kowalski" pose={p('jarras')} cara="enfado" mira={[1, 0]} t={0.3} x={1085} y={1010} escala={1.32} gira sombra={false} />
  <Personaje quien="leo" pose={p('cabeza')} cara="panico" mira={[1, -0.2]} t={0.3} x={640} y={1110} escala={1.5} sombra={false} />
  <g stroke={TINTA} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle"><text fontFamily="Titular" x={200} y={215} fontSize={240} strokeWidth={34} fill="#fff">94</text><text fontFamily="Titular" x={1085} y={215} fontSize={240} strokeWidth={34} fill="#fff">12</text><text fontFamily="Titular" x={640} y={205} fontSize={220} strokeWidth={34} fill="#ffd23f">?</text></g></svg>;
