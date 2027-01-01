// Motor de historias animadas. Entrada: historia.json (planos) y tiempos.json (cuándo empieza y acaba cada frase).
// Los cambios de pose, cara y objetos van por número de frase dentro del plano: 1.5 = a mitad de la segunda frase.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Personaje, mezclaPose, TINTA} from './personaje.jsx';
import {FONDOS, FRENTES, DETRAS} from './fondos.jsx';
export const COLA = 5;
const clamp = (x) => Math.max(0, Math.min(1, x));
const sale = Easing.out(Easing.back(1.6)), suave = Easing.inOut(Easing.cubic);
const T = {stroke: TINTA, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};
const TIT = {fontFamily: 'Titular', stroke: TINTA, paintOrder: 'stroke', strokeLinejoin: 'round', textAnchor: 'middle'};
export const total = (tm) => tm.frases[tm.frases.length - 1].e + COLA;

const cuando = (l, frases, i0, n) => { const k = Math.min(Math.floor(l), n - 1), f = frases[i0 + k]; return f.s + (l - k) * (f.e - f.s); };
const estado = (lista, t, frases, i0, n, tr = 0.28) => {
  let a = lista[0][1], b = a, k = 1;
  for (const [l, v] of lista) { const s = l === 0 ? -1e9 : cuando(l, frases, i0, n); if (t >= s) { a = b; b = v; k = clamp((t - s) / tr); } }
  return [a, b, k];
};
const boca = (f, t) => { if (!f || t < f.s || t > f.e) return 0; const w = (f.p || []).some((p) => t >= p[0] - 0.03 && t <= p[1] + 0.02); return f.p && f.p.length && !w ? 0 : 0.35 + 0.65 * Math.abs(Math.sin(t * 17) * Math.cos(t * 7.3)); };

const Lineas = ({txt, x, y, tam, alto = 1.12, ...p}) => txt.split('\n').map((l, i, a) => <text key={i} x={x} y={y + (i - (a.length - 1) / 2) * tam * alto + tam * 0.35} fontSize={tam} {...p}>{l}</text>);
const Globo = ({o, k}) => { const ls = o.txt.split('\n'), tam = o.tam || 54, w = o.w || Math.max(...ls.map((l) => l.length)) * tam * (o.raro ? 0.86 : 0.56) + 90, h = ls.length * tam * 1.15 + 62, px = o.px === undefined ? 0 : o.px;
  return <g transform={`translate(${o.x} ${o.y}) scale(${k})`}><path d={`M${px - 26} ${h / 2 - 6} L${px + (o.cola || -30)} ${h / 2 + 58} L${px + 34} ${h / 2 - 6}`} fill={o.color || '#fff'} {...T} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={38} fill={o.color || '#fff'} {...T} /><path d={`M${px - 22} ${h / 2 - 9} h52 v8 h-52Z`} fill={o.color || '#fff'} />
    <Lineas txt={o.txt} x={0} y={-2} tam={tam} textAnchor="middle" fontFamily={o.raro ? 'Noto Sans CJK JP, Noto Sans JP, Noto Naskh Arabic, Noto Sans Arabic, DejaVu Sans, sans-serif' : 'Texto'} fontWeight={800} fill={TINTA} /></g>; };
const Cartel = ({o, k, t}) => <g transform={`translate(${o.x || 960} ${o.y || 210}) scale(${k}) rotate(${o.rot === undefined ? -3 : o.rot})`}><Lineas txt={o.txt} x={0} y={0} tam={o.tam || 170} {...TIT} strokeWidth={(o.tam || 170) * 0.17} fill={o.color || '#ffc93c'} /></g>;
const Cuaderno = ({o, t, t0, frases, i0, n}) => { const k = sale(clamp((t - t0) / 0.4)); return <g transform={`translate(0 ${(1 - k) * 700})`}><rect x={-300} y={-300} width={2520} height={1700} fill="#160f2c" opacity={0.55 * clamp((t - t0) / 0.3)} />
  <g transform={`translate(960 505) scale(.94) rotate(${o.rot || -2})`}><rect x={-560} y={-470} width={1120} height={960} rx={18} fill="#e8453c" {...T} /><rect x={-520} y={-450} width={1056} height={920} rx={8} fill="#fffaf0" {...T} />{[...Array(12)].map((_, i) => <path key={i} d={`M-500 ${-320 + i * 68}H520`} stroke="#b9d3ea" strokeWidth={3} />)}<path d="M-400 -450V470" stroke="#f3a0a0" strokeWidth={4} />{[...Array(9)].map((_, i) => <circle key={i} cx={-540} cy={-400 + i * 100} r={14} fill={TINTA} />)}
    <text x={60} y={-352} textAnchor="middle" fontFamily="Mano" fontSize={78} fill={TINTA}>{o.titulo}</text>
    {o.lineas.map((l, i) => { const ap = l.l === undefined ? t0 : cuando(l.l, frases, i0, n), kk = clamp((t - ap) / 0.45); const w = l.txt.length * 26; const tk = l.tacha === undefined ? 0 : clamp((t - cuando(l.tacha, frases, i0, n)) / 0.4); return <g key={i} opacity={kk > 0 ? 1 : 0}><clipPath id={`cl${i}`}><rect x={-390} y={-330 + i * 100} width={920 * kk} height={110} /></clipPath><text clipPath={`url(#cl${i})`} x={-370} y={-258 + i * 100} fontFamily="Mano" fontSize={62} fill={l.color || '#26304d'}>{l.txt}</text>{tk > 0 && <path d={`M-380 ${-278 + i * 100} L${-380 + w * tk} ${-284 + i * 100}`} stroke="#e8453c" strokeWidth={10} strokeLinecap="round" />}</g>; })}</g></g>; };
const Caras = ['#f58ca0', '#8fd3c8', '#ffd36e', '#9fb6f0', '#ff9f6e', '#bfe3a0'];
const Movil = ({o, t, t0}) => { const k = sale(clamp((t - t0) / 0.4)); return <g transform={`translate(0 ${(1 - k) * 900})`}><rect x={-300} y={-300} width={2520} height={1700} fill="#160f2c" opacity={0.5} /><g transform="translate(960 500) scale(.9) rotate(3)"><rect x={-300} y={-500} width={600} height={1040} rx={64} fill="#2a2d3a" {...T} /><rect x={-272} y={-460} width={544} height={960} rx={36} fill="#fff" /><text x={0} y={-390} textAnchor="middle" fontFamily="Texto" fontWeight={800} fontSize={44} fill={TINTA}>{o.titulo}</text>
  {[...Array(6)].map((_, i) => { const x = -256 + (i % 2) * 262, y = -350 + Math.floor(i / 2) * 270, b = (o.borradas || []).includes(i); return <g key={i} transform={`translate(${x} ${y})`}><rect width={250} height={256} rx={14} fill={Caras[i]} /><g transform="translate(76 250) scale(.3)"><Personaje quien="leo" cara="feliz" pose={mezclaPose('jarras', 'jarras', 1)} t={0} semilla={i} sombra={false} /></g><clipPath id={`mv${i}`}><rect width={250} height={256} rx={14} /></clipPath><g transform="translate(176 250) scale(.3)">{b ? <g><path d="M-62 0 V-250 Q-62 -300 0 -300 Q62 -300 62 -250 V0Z" fill="#cfd2dc" /><circle cy={-420} r={108} fill="#cfd2dc" /><text y={-370} textAnchor="middle" fontFamily="Titular" fontSize={170} fill="#8a8ea0">?</text></g> : <Personaje quien={o.con || 'marta'} cara="risa" pose={mezclaPose('jarras', 'jarras', 1)} t={0} semilla={i} sombra={false} />}</g></g>; })}</g></g>; };
const Marcador = ({o, t, t0}) => { const s = clamp((t - t0) / 0.35); const c = (x, txt, v, f) => <g transform={`translate(${x} 74) scale(${sale(s)})`}><rect x={-205} y={-44} width={410} height={88} rx={44} fill={f} {...T} /><text x={-20} y={16} textAnchor="middle" fontFamily="Texto" fontWeight={800} fontSize={36} fill="#fff">{txt}</text><text x={150} y={22} textAnchor="middle" fontFamily="Titular" fontSize={62} fill="#ffc93c" stroke={TINTA} strokeWidth={10} paintOrder="stroke">{v}</text></g>; return <g>{c(240, (o.rotulos || [])[0] || 'LANGUAGES', o.idiomas, '#3a86c8')}{o.olvidados !== undefined && c(1680, (o.rotulos || [])[1] || 'FORGOTTEN', o.olvidados, '#e8453c')}</g>; };
// Contador de palabras: baja en directo con cada palabra que dice Ollie (o.baja = [[momento, cuántas, segundos]] para lo que se cuenta sin oírlo)
const Palabras = ({o, t, frases, i0, n}) => { let v = o.v, ult = -9; frases.slice(i0, i0 + n).forEach((f) => { if (['leo', 'padrino'].includes(f.q)) (f.p || []).forEach(([a]) => { if (t >= a) { v -= 1; ult = Math.max(ult, a); } }); });
  (o.baja || []).forEach(([l, k, d = 1.4]) => { const s = cuando(l, frases, i0, n), q = clamp((t - s) / d); v -= Math.round(k * q); if (q > 0 && q < 1) ult = t - ((t * 9) % 1) * 0.1; });
  const g = clamp(1 - (t - ult) / 0.25), c = v <= 0 ? '#b9b4c4' : v < 50 ? '#ff6b5e' : v < 250 ? '#ffb03b' : '#ffe27a'; if (o.apaga && t > cuando(o.apaga, frases, i0, n)) return null;
  return <g transform={`translate(1650 118) scale(${1 + 0.1 * g})`}><rect x={-215} y={-82} width={430} height={164} rx={34} fill="#221c35" stroke="#fff" strokeWidth={7} /><text y={34} textAnchor="middle" fontFamily="Titular" fontSize={118} fill={c}>{Math.max(0, v).toLocaleString('en-US')}</text><text y={68} textAnchor="middle" fontFamily="Texto" fontWeight={800} fontSize={26} fill="#fff">{v === 1 ? 'WORD LEFT' : 'WORDS LEFT'}</text></g>; };
// Calendario de pared con la fecha y la edad de Ollie; pasos = [[momento, fecha, edad], …]
const Calendario = ({o, t, t0, frases, i0, n}) => { const ps = o.pasos || [[0, o.fecha, o.edad]]; let a = ps[0], s = t0; ps.forEach((x) => { const q = x[0] ? cuando(x[0], frases, i0, n) : t0; if (t >= q) { a = x; s = q; } }); const g = clamp(1 - (t - s) / 0.35), [mes, dia] = a[1].split(' ');
  return <g transform={`translate(190 170) rotate(${-3 + g * 7}) scale(${1 + g * 0.12})`}><rect x={-130} y={-135} width={260} height={290} rx={22} fill="#fffaf0" {...T} strokeWidth={8} /><path d="M-130 -60 V-113 a22 22 0 0 1 22 -22 H108 a22 22 0 0 1 22 22 V-60Z" fill={o.color || '#e8453c'} {...T} strokeWidth={8} /><text y={-78} textAnchor="middle" fontFamily="Titular" fontSize={54} fill="#fff">{mes}</text><text y={56} textAnchor="middle" fontFamily="Titular" fontSize={122} fill={TINTA}>{dia}</text><rect x={-104} y={76} width={208} height={62} rx={16} fill={TINTA} /><text y={121} textAnchor="middle" fontFamily="Titular" fontSize={46} fill="#ffe27a">AGE {a[2]}</text></g>; };
// La pantalla rebobina 10 segundos: rojo, el botón de Ollie; azul, el otro
const Rebobina = ({o, t, t0}) => { const q = t - t0, k = clamp(q / 0.08), c = o.color || '#e8453c'; if (q > (o.dur || 1.1)) return null; return <g opacity={k}><rect x={-20} y={-20} width={1960} height={1120} fill={c} opacity={0.3} />
  {[...Array(15)].map((_, i) => <rect key={i} x={-20} y={((i * 149 - q * 2600) % 1200 + 1200) % 1200 - 60} width={1960} height={8 + (i % 4) * 11} fill="#fff" opacity={0.28 + (i % 3) * 0.16} />)}
  <g transform={`translate(960 540) scale(${sale(clamp(q / 0.25))})`}><circle r={215} fill={c} stroke="#fff" strokeWidth={18} /><g transform={`rotate(${-q * 560})`}><path d="M-128 -62 A142 142 0 1 1 -142 20" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" /><path d="M-172 -84 L-88 -84 L-122 -6Z" fill="#fff" stroke="#fff" strokeWidth={10} strokeLinejoin="round" transform="rotate(-16 -128 -62)" /></g><text y={44} textAnchor="middle" fontFamily="Titular" fontSize={130} fill="#fff">{Math.min(10, Math.ceil(q * 11))}</text></g></g>; };
const Pato = ({o, t, t0}) => { const q = t - t0, x = o.x + (o.v || 0) * q; return <g transform={`translate(${x} ${o.y + Math.sin(t * 5) * 5}) scale(${o.gira ? -(o.e || 1) : (o.e || 1)} ${o.e || 1})`}><path d="M-96 -40 Q-120 -96 -70 -74 Q-20 -96 30 -74 Q60 -70 62 -110 Q54 -176 106 -180 Q156 -176 152 -128 Q148 -104 126 -90 Q128 10 20 14 Q-70 16 -96 -40Z" fill="#fff" {...T} /><path d="M62 -112 Q54 -176 106 -180 Q156 -176 152 -128 Q148 -108 130 -96 Q92 -84 62 -112Z" fill="#2f8f5a" {...T} /><path d="M150 -140 L198 -128 L150 -112Z" fill="#ff9a2e" {...T} strokeWidth={5} /><circle cx={118} cy={-142} r={9} fill={TINTA} /><path d="M-60 -48 Q-10 -70 36 -40 Q0 -4 -60 -48Z" fill="#c9ccd6" {...T} strokeWidth={5} />
  {o.boton && <g transform="translate(206 -112) rotate(14)"><rect x={-30} y={-12} width={64} height={28} rx={8} fill="#2a2d3a" {...T} strokeWidth={5} /><path d="M-18 -12 q0 -20 20 -20 q20 0 20 20Z" fill="#e8453c" {...T} strokeWidth={5} /></g>}<path d="M-130 20 q40 -14 80 0 t80 0 t80 0" stroke="#fff" strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" /></g>; };
const OBJ = {
  boton: <g transform="rotate(-8)"><rect x={-44} y={-34} width={88} height={40} rx={12} fill="#2a2d3a" {...T} strokeWidth={5} /><path d="M-30 -34 q0 -28 30 -28 q30 0 30 28Z" fill="#e8453c" {...T} strokeWidth={5} /><path d="M-14 -48 q8 -8 16 -6" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" /></g>,
  botonazul: <g transform="rotate(-8)"><rect x={-44} y={-34} width={88} height={40} rx={12} fill="#2a2d3a" {...T} strokeWidth={5} /><path d="M-30 -34 q0 -28 30 -28 q30 0 30 28Z" fill="#3a86c8" {...T} strokeWidth={5} /><path d="M-14 -48 q8 -8 16 -6" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" /></g>,
  chocolate: <g transform="rotate(-12)"><path d="M-44 -18 Q-44 -56 6 -58 Q58 -56 58 -18 Q58 10 6 10 Q-44 10 -44 -18Z" fill="#c9853f" {...T} strokeWidth={5} /><path d="M-38 -26 Q-34 -54 6 -56 Q50 -54 52 -26 Q30 -12 6 -24 Q-16 -10 -38 -26Z" fill="#ff7fa5" {...T} strokeWidth={4} /></g>,
  sopa: <g><path d="M-52 -34 H68 Q64 20 8 20 Q-48 20 -52 -34Z" fill="#3a86c8" {...T} strokeWidth={5} /><ellipse cx={8} cy={-34} rx={60} ry={13} fill="#ff8a3c" {...T} strokeWidth={5} /><path d="M-10 -60 q-12 -18 0 -34 M24 -60 q-12 -18 0 -34" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" /></g>,
  tarta: <g><path d="M-46 10 H66 L58 -34 H-38Z" fill="#ff9fb6" {...T} strokeWidth={5} /><path d="M-38 -34 q12 18 24 0 q12 18 24 0 q12 18 24 0 q12 18 24 0" fill="#fff" {...T} strokeWidth={5} />{[-18, 10, 38].map((x) => <g key={x}><path d={`M${x} -36 v-34`} stroke="#3a86c8" strokeWidth={9} strokeLinecap="round" /><path d={`M${x} -74 q-12 -12 0 -26 q12 14 0 26Z`} fill="#ffc93c" {...T} strokeWidth={3} /></g>)}</g>,
  baston: <g><path d="M8 150 V-24 q0 -34 -34 -30" fill="none" stroke={TINTA} strokeWidth={25} strokeLinecap="round" /><path d="M8 150 V-24 q0 -34 -34 -30" fill="none" stroke="#a86b3f" strokeWidth={14} strokeLinecap="round" /></g>,
  jarra: <g><rect x={-24} y={-70} width={58} height={84} rx={8} fill="#ffc23c" {...T} strokeWidth={5} /><path d="M34 -50 q30 0 30 24 q0 24 -30 24" fill="none" {...T} strokeWidth={8} /><path d="M-32 -64 q4 -24 24 -18 q14 -18 30 0 q22 -4 18 18Z" fill="#fff" {...T} strokeWidth={5} /></g>,
  tq: <g fill="#ffd9b0" {...T} strokeWidth={5}><path d="M-21 -8 V-58 a8 8 0 0 1 16 0 V-8Z M7 -8 V-50 a7 7 0 0 1 14 0 V-8Z" /><path d="M-12 4 L-46 -16 a8 8 0 0 0 -10 12 L-16 20Z" /></g>,
  bebe: <g transform="translate(-34 -6) rotate(-14)"><ellipse rx={92} ry={50} fill="#bfe6ff" {...T} strokeWidth={5} /><circle cx={-52} cy={-14} r={42} fill="#d69a6c" {...T} strokeWidth={5} /><path d="M-66 -52 q14 -22 26 0" fill="none" {...T} strokeWidth={6} /><path d="M-72 -16 q8 8 16 0 M-46 -16 q8 8 16 0" fill="none" {...T} strokeWidth={5} /><path d="M-58 4 q8 8 16 0" fill="none" {...T} strokeWidth={4} /><path d="M-10 -46 Q20 0 -14 46" fill="none" {...T} strokeWidth={5} /></g>,
  brocoli: <g transform="rotate(12)"><path d="M-12 10 L-16 -40 H16 L12 10Z" fill="#a9d977" {...T} strokeWidth={5} /><path d="M-44 -44 Q-56 -84 -20 -84 Q0 -112 24 -86 Q58 -84 46 -44 Q0 -26 -44 -44Z" fill="#3f9b4f" {...T} strokeWidth={5} /></g>,
  peon: <g transform="translate(6 0)"><path d="M-26 6 H26 L12 -52 H-12Z" fill="#fffaf0" {...T} strokeWidth={5} /><circle cy={-66} r={19} fill="#fffaf0" {...T} strokeWidth={5} /></g>,
  movil: <g><rect x={-20} y={-72} width={46} height={84} rx={9} fill="#2a2d3a" {...T} strokeWidth={5} /><rect x={-13} y={-62} width={32} height={62} fill="#8fd8ff" /></g>,
  boli: <path d="M0 0 L34 -62" stroke="#3a86c8" strokeWidth={12} strokeLinecap="round" />,
  cuaderno: <g transform="rotate(-10)"><rect x={-10} y={-84} width={96} height={118} rx={6} fill="#e8453c" {...T} strokeWidth={5} /><rect x={4} y={-70} width={70} height={92} fill="#fffaf0" /></g>,
  kebab: <g transform="rotate(16)"><path d="M-30 6 Q-40 -92 10 -100 Q56 -92 40 6 Q6 26 -30 6Z" fill="#f2d3a0" {...T} strokeWidth={5} /><path d="M-24 -70 q14 -26 26 -6 q14 -24 32 2" fill="none" stroke="#2fae7a" strokeWidth={13} strokeLinecap="round" /></g>,
  cafe: <g><path d="M-22 -66 H34 L26 14 H-14Z" fill="#fff" {...T} strokeWidth={5} /><path d="M-20 -46 H32 L29 -18 H-17Z" fill="#a86b3f" /></g>,
  queso: <g><path d="M-30 0 L70 -46 L70 6 L-30 20Z" fill="#ffc93c" {...T} strokeWidth={5} /><circle cx={34} cy={-8} r={8} fill="#e0a020" /></g>,
};
export const Jirafa = ({t}) => { const m = '#c98a2e', p = Math.sin(t * 5) * 14; return <g><g {...T} fill="#ffcf5c">{[-150, -90, 70, 130].map((x, i) => <path key={i} d={`M${x} -330 L${x + (i % 2 ? p : -p)} 0 h34 L${x + 44} -330Z`} />)}<path d="M-190 -430 Q-200 -300 -120 -290 H130 Q210 -300 190 -420 L300 -860 L230 -880 L110 -500 Q-120 -520 -190 -430Z" /><path d="M-186 -420 q-60 40 -40 130" fill="none" stroke="#7a5320" strokeWidth={10} />
  <g transform={`translate(270 -890) rotate(${Math.sin(t * 2) * 4})`}><path d="M-46 -60 L-90 -96 L-34 -92Z" /><path d="M-10 -84 v-54 M26 -84 v-54" strokeWidth={14} /><circle cx={-10} cy={-142} r={13} fill="#7a5320" /><circle cx={26} cy={-142} r={13} fill="#7a5320" /><path d="M-54 -20 Q-56 -92 10 -92 Q60 -90 84 -40 L150 -6 Q166 40 110 46 L10 44 Q-50 40 -54 -20Z" /><path d="M88 -28 L150 -6 Q166 40 110 46 L76 45Z" fill="#fff0c8" /><circle cx={24} cy={-40} r={22} fill="#fff" /><circle cx={30} cy={-38} r={11} fill={TINTA} stroke="none" /><circle cx={136} cy={10} r={5} fill={TINTA} stroke="none" /><path d={`M96 ${28 + Math.sin(t * 9) * 4} q24 10 44 0`} fill="none" /></g></g>
  <g fill={m}>{[[-120, -400, 34], [-40, -430, 30], [40, -370, 36], [120, -420, 30], [-60, -340, 24], [190, -560, 22], [222, -680, 20], [250, -790, 17], [160, -480, 18]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} />)}</g></g>; };
const Extra = ({o, t, t0, ctx}) => { const k = sale(clamp((t - t0) / 0.32));
  switch (o.t) {
    case 'globo': return <Globo o={o} k={k} />;
    case 'cartel': return <Cartel o={o} k={k} t={t} />;
    case 'cuaderno': return <Cuaderno o={o} t={t} t0={t0} {...ctx} />;
    case 'movil': return <Movil o={o} t={t} t0={t0} />;
    case 'marcador': return <Marcador o={o} t={t} t0={t0} />;
    case 'palabras': return <Palabras o={o} t={t} {...ctx} />;
    case 'calendario': return <Calendario o={o} t={t} t0={t0} {...ctx} />;
    case 'rebobina': return <Rebobina o={o} t={t} t0={t0} />;
    case 'pato': return <Pato o={o} t={t} t0={t0} />;
    case 'confeti': return <g>{[...Array(90)].map((_, i) => { const x = (i * 211) % 2200 - 140, y = ((i * 367) % 1300 + (t - t0) * (240 + (i % 5) * 60)) % 1300 - 100; return <rect key={i} x={x + Math.sin(t * 3 + i) * 20} y={y} width={16} height={24} rx={3} fill={['#ffc93c', '#ff7fa5', '#8fe0ff', '#7be08a', '#fff'][i % 5]} transform={`rotate(${(t * 160 + i * 40) % 360} ${x + 8} ${y + 12})`} />; })}</g>;
    case 'turno': return <g transform={`translate(${o.x} ${o.y})`}><rect x={-190} y={-100} width={380} height={200} rx={20} fill="#2a2d3a" {...T} /><text y={-44} textAnchor="middle" fontFamily="Texto" fontWeight={800} fontSize={34} fill="#fff">NOW SERVING</text><text y={72} textAnchor="middle" fontFamily="Titular" fontSize={120} fill="#ff6b5e">{o.n}</text></g>;
    case 'nevera': return <g transform={`translate(${o.x} ${o.y}) scale(${k})`}><rect x={-150} y={-560} width={300} height={560} rx={26} fill="#eaf6fb" {...T} /><path d="M-150 -360 H150 M108 -500 v90 M108 -320 v130" {...T} strokeWidth={14} fill="none" /><path d="M0 -580 q-70 -70 -80 -10 q10 40 80 10 q70 -70 80 -10 q-10 40 -80 10 M-6 -560 V0" fill="#e8453c" stroke="#e8453c" strokeWidth={22} /></g>;
    case 'calcetin': return <g transform={`translate(${o.x} ${o.y - 376}) scale(${k})`}><path d="M-26 -8 H26 V58 Q26 78 46 84 L78 92 Q98 104 84 122 Q74 132 40 126 Q-26 118 -26 66Z" fill="#fff" {...T} /><path d="M-24 18 H24 M-24 36 H24" stroke="#e8453c" strokeWidth={9} /></g>;
    case 'silla': return <g transform={`translate(${o.x} ${o.y})`}><path d="M-60 0 L-74 110 M60 0 L74 110 M-60 0 V-150 M60 0 V-150 M-60 -140 H60 M-60 -90 H60" fill="none" stroke={TINTA} strokeWidth={24} strokeLinecap="round" /><path d="M-60 0 L-74 110 M60 0 L74 110 M-60 0 V-150 M60 0 V-150 M-60 -140 H60 M-60 -90 H60" fill="none" stroke="#fff7e8" strokeWidth={13} strokeLinecap="round" /><rect x={-82} y={-8} width={164} height={26} rx={10} fill="#fff7e8" {...T} /></g>;
    case 'jirafa': return <g clipPath={o.ventana ? 'url(#cven)' : undefined}>{o.ventana && <clipPath id="cven"><rect x={203} y={153} width={514} height={324} /></clipPath>}<g transform={`translate(${o.x + (o.v || 0) * (t - t0)} ${o.y + (o.ventana ? (1 - k) * 300 : 0)}) scale(${o.e || 1})`}><Jirafa t={t} /></g></g>;
    case 'lluvia': return <g stroke="#dfeaf6" strokeWidth={4} strokeLinecap="round" opacity={0.55}>{[...Array(90)].map((_, i) => { const x = (i * 173) % 2300 - 150, y = ((i * 311) % 1300 + t * 1500) % 1300 - 100; return <path key={i} d={`M${x} ${y} l-10 46`} />; })}</g>;
    case 'zzz': return <g>{[0, 1, 2].map((i) => { const q = ((t * 0.5 + i / 3) % 1); return <text key={i} x={o.x + q * 90} y={o.y - q * 170} fontSize={50 + q * 50} {...TIT} strokeWidth={14} fill="#fff" opacity={1 - q}>Z</text>; })}</g>;
    case 'bici': return <g transform={`translate(${o.x} ${o.y})`}><g fill="none" {...T} strokeWidth={10}><circle cx={-120} cy={0} r={70} /><circle cx={130} cy={0} r={70} />{[-120, 130].map((c) => <g key={c} transform={`translate(${c} 0) rotate(${t * 220})`} strokeWidth={4}><path d="M-66 0H66M0 -66V66M-46 -46L46 46M46 -46L-46 46" /></g>)}</g><path d="M-120 0 L-30 -110 L90 -110 L0 10 L-120 0 M-30 -110 L0 10 M90 -110 L130 0 M90 -110 L80 -158 h44" fill="none" stroke="#e8453c" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" /><path d="M-64 -124 h62" stroke={TINTA} strokeWidth={20} strokeLinecap="round" /></g>;
    case 'reloj': return <g transform={`translate(${o.x || 960} ${o.y || 240}) scale(${k})`}><rect x={-230} y={-90} width={460} height={180} rx={28} fill="#2a2d3a" {...T} /><text y={46} textAnchor="middle" fontFamily="Titular" fontSize={130} fill="#ff6b5e">{o.txt}</text></g>;
    case 'gente': return <g>{[...Array(o.n || 9)].map((_, i) => <g key={i} opacity={clamp((t - t0 - i * 0.12) / 0.2)}><Personaje quien={`vecino${(i % 7) + 1}`} cara={(o.caras || ['normal', 'duda', 'feliz', 'sorpresa'])[i % (o.caras || [1, 1, 1, 1]).length]} pose={mezclaPose('quieto', 'jarras', i % 2)} t={t} semilla={i * 2.3} x={860 + (i % 5) * 220 + Math.floor(i / 5) * 90} y={820 + Math.floor(i / 5) * 90} escala={0.72} gira /></g>)}</g>;
    case 'negro': return <rect x={-300} y={-300} width={2520} height={1700} fill="#0d0a1c" opacity={(o.op || 1) * clamp((t - t0) / (o.dur || 0.8))} />;
    default: return null; } };

const Plano = ({p, i0, t, ini, fin, frases}) => {
  const n = p.n.length, F = FONDOS[p.f] || FONDOS.vacio, ctx = {frases, i0, n};
  const k = suave(clamp((t - ini) / Math.max(1, fin - ini))), c = p.cam || [1.02, 960, 540, 1.1, 960, 520];
  const z = c[0] + (c[3] - c[0]) * k, cx = c[1] + (c[4] - c[1]) * k, cy = c[2] + (c[5] - c[2]) * k;
  const g = p.golpe !== undefined ? clamp(1 - (t - cuando(p.golpe, frases, i0, n)) / 0.45) * (t >= cuando(p.golpe, frases, i0, n) ? 1 : 0) : 0;
  const tx = Math.min(0, Math.max(1920 - 1920 * z, 960 - cx * z)) + Math.sin(t * 90) * 16 * g, ty = Math.min(0, Math.max(1080 - 1080 * z, 540 - cy * z)) + Math.cos(t * 77) * 16 * g;
  const Dt = p.detras && DETRAS[p.detras], Fr = p.frente && FRENTES[p.frente];
  const vis = (o) => { const s = o.l ? cuando(o.l, frases, i0, n) : ini, e = o.hasta === undefined ? 1e9 : cuando(o.hasta, frases, i0, n); return t >= s && t < e ? s : null; };
  const fijas = (p.o || []).filter((o) => ['cuaderno', 'movil', 'marcador', 'palabras', 'calendario', 'cartel', 'negro', 'rebobina'].includes(o.t)), dentro = (p.o || []).filter((o) => !fijas.includes(o));
  return <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{position: 'absolute', filter: p.filtro}}>
    <g transform={`translate(${tx} ${ty}) scale(${z})`}>
      <F t={t} hora={p.h || 'dia'} mueve={p.mueve || 0} luz={p.luz === undefined ? 1 : p.luz} c={p.colores} />{Dt && <Dt t={t} />}
      {dentro.filter((o) => o.atras).map((o, i) => { const s = vis(o); return s === null ? null : <Extra key={i} o={o} t={t} t0={s} ctx={ctx} />; })}
      {(p.a || []).map((a, i) => { const [pa, pb, pk] = estado(a.p || [[0, 'quieto']], t, frases, i0, n), [, cb] = estado(a.c || [[0, 'normal']], t, frases, i0, n), [ma, mb, mk] = estado(a.m || [[0, [0, 0]]], t, frases, i0, n);
        const hab = frases.slice(i0, i0 + n).find((f) => f.q === (a.voz || a.q) && t >= f.s && t <= f.e);
        const dw = a.de !== undefined ? clamp((t - ini) / (a.dur || 1.6)) : 1, x = a.de !== undefined ? a.de + (a.x - a.de) * dw : a.x;
        if ((a.l !== undefined && t < cuando(a.l, frases, i0, n)) || (a.hasta !== undefined && t >= cuando(a.hasta, frases, i0, n))) return null;
        const salto = a.salta !== undefined ? (() => { const s = cuando(a.salta, frases, i0, n), q = clamp((t - s) / 0.4); return t >= s ? -Math.sin(q * Math.PI) * 70 : 0; })() : 0;
        return <g key={i} transform={a.rota ? `rotate(${a.rota} ${x} ${a.y || 900})` : undefined}><Personaje quien={a.q} pose={mezclaPose(pa, pb, suave(pk))} cara={cb} mira={[ma[0] + (mb[0] - ma[0]) * mk, ma[1] + (mb[1] - ma[1]) * mk]} abre={hab ? boca(hab, t) : 0} t={t} semilla={i * 1.7 + (a.q || '').length} x={x} y={(a.y || 900) + salto} escala={a.e || 1} gira={a.gira} camina={a.camina || (a.de !== undefined && dw < 1) ? 1 : 0} gris={a.gris || 0} opacidad={a.op === undefined ? 1 : a.op} objeto={OBJ[a.obj] || null} sombra={!a.rota} /></g>; })}
      {Fr && <Fr t={t} />}
      {dentro.filter((o) => !o.atras).map((o, i) => { const s = vis(o); return s === null ? null : <Extra key={i} o={o} t={t} t0={s} ctx={ctx} />; })}
    </g>
    {fijas.map((o, i) => { const s = vis(o); return s === null ? null : <Extra key={i} o={o} t={t} t0={s} ctx={ctx} />; })}
  </svg>;
};
const Subtitulos = ({frases, t}) => { const f = frases.find((q) => t >= q.s - 0.05 && t < q.e + 0.12); if (!f || !f.p || !f.p.length || f.mudo) return null;
  const pal = f.txt.split(/\s+/), g = []; let cur = []; pal.forEach((w, i) => { cur.push(i); const l = cur.map((j) => pal[j]).join(' ').length; if (l > 30 || (/[.,;:!?…»]$/.test(w) && l > 12)) { g.push(cur); cur = []; } }); if (cur.length) g.push(cur);
  const ini = (i) => (f.p[Math.min(i, f.p.length - 1)] || [f.s])[0]; let act = g[0]; for (const q of g) if (t >= ini(q[0]) - 0.05) act = q;
  return <div style={{position: 'absolute', left: 0, right: 0, bottom: 46, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 54, lineHeight: 1.1}}>{act.map((i) => <span key={i} style={{color: t >= ini(i) - 0.03 ? '#ffe27a' : '#fff', WebkitTextStroke: '16px ' + TINTA, paintOrder: 'stroke fill', margin: '0 8px'}}>{pal[i]}</span>)}</div>; };

export const Historia = ({historia, tiempos, audio}) => {
  const fr = useCurrentFrame(), {fps} = useVideoConfig(), t = fr / fps, F = tiempos.frases;
  let i0 = 0; const pl = historia.planos.map((p, i) => { const o = {p, i0, i, ini: i === 0 ? 0 : F[i0].s - 0.12}; i0 += p.n.length; return o; });
  pl.forEach((o, i) => { o.fin = i + 1 < pl.length ? pl[i + 1].ini : F[F.length - 1].e + COLA; });
  const a = pl.filter((o) => t >= o.ini).pop();
  return <AbsoluteFill style={{background: '#0d0a1c'}}>
    <Plano {...a} t={t} frases={F} key={a.i} />
    <Subtitulos frases={F} t={t} />
    {audio && <Audio src={staticFile(audio)} />}
  </AbsoluteFill>;
};
