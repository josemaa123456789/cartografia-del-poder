// Personaje articulado: brazos y piernas con dos huesos (IK), cara con expresiones, boca y parpadeo.
// El origen (0,0) está en el suelo, entre los pies. Mide unas 600 unidades de alto.
import React from 'react';
export const TINTA = '#221c35';

export const REPARTO = {
  leo:    {piel: '#ffd9b0', pelo: '#2b2140', peinado: 'tupe', ropa: '#e8453c', ropa2: '#ffc93c', pantalon: '#2f4a7a', zapato: '#fff'},
  dani:   {piel: '#c98a5b', pelo: '#1f1a24', peinado: 'rizos', ropa: '#2fae7a', ropa2: '#eafff5', pantalon: '#4a4458', zapato: '#ffc93c', gafas: true},
  marta:  {piel: '#ffd2b8', pelo: '#c4532d', peinado: 'melena', ropa: '#6b5bd2', ropa2: '#fff', pantalon: '#26304d', zapato: '#e8453c'},
  padre:  {piel: '#f6c79a', pelo: '#6b5a50', peinado: 'calvo', ropa: '#4b7fa8', ropa2: '#dcefff', pantalon: '#5a4b3c', zapato: '#3a2f28', bigote: true, ancho: 1.15},
  abuela: {piel: '#f7cfae', pelo: '#e9e6f2', peinado: 'mono', ropa: '#b85a86', ropa2: '#ffe3ef', pantalon: '#7c4562', zapato: '#4d3344', gafas: true, falda: true, alto: 0.86},
  abuelo: {piel: '#f3c6a0', pelo: '#e4e1ec', peinado: 'calvo', ropa: '#6f7f4f', ropa2: '#fff7e0', pantalon: '#5a4b3c', zapato: '#3a2f28', gafas: true, bigote: true, alto: 0.93, ancho: 1.08},
  samir:  {piel: '#c68b5c', pelo: '#241c1c', peinado: 'corto', ropa: '#f4f4f4', ropa2: '#e8453c', pantalon: '#3b3b4d', zapato: '#222', bigote: true, delantal: true, ancho: 1.08},
  paco:   {piel: '#ffc9a3', pelo: '#8a8a94', peinado: 'corto', ropa: '#dfeaf2', ropa2: '#2f6fb0', pantalon: '#2f4a7a', zapato: '#2f6f52', delantal: true, gorro: true, ancho: 1.2},
  kenji:  {piel: '#f3cfa2', pelo: '#2a2a30', peinado: 'corto', ropa: '#ffffff', ropa2: '#1d1d24', pantalon: '#ffffff', zapato: '#f3cfa2'},
  delegada: {piel: '#8d5a3a', pelo: '#1c1620', peinado: 'mono', ropa: '#24346b', ropa2: '#ffc93c', pantalon: '#24346b', zapato: '#111'},
  delegado: {piel: '#ffd9c0', pelo: '#d8b25a', peinado: 'corto', ropa: '#3b3f46', ropa2: '#e8453c', pantalon: '#3b3f46', zapato: '#111', ancho: 1.1},
  grace:  {piel: '#a86b43', pelo: '#2a1a1c', peinado: 'mono', ropa: '#f2a33a', ropa2: '#fff', pantalon: '#3a4a6b', zapato: '#fff'},
  novia:  {piel: '#a86b43', pelo: '#2a1a1c', peinado: 'mono', ropa: '#ffffff', ropa2: '#fff', pantalon: '#ffffff', zapato: '#fff', falda: true, flor: true},
  novio:  {piel: '#c98a5b', pelo: '#1f1a24', peinado: 'rizos', ropa: '#2b3350', ropa2: '#fff', pantalon: '#2b3350', zapato: '#111', gafas: true, traje: '#2fae7a'},
  padrino: {piel: '#ffd9b0', pelo: '#2b2140', peinado: 'tupe', ropa: '#a8323f', ropa2: '#fff', pantalon: '#3b2a4a', zapato: '#111', traje: '#ffc93c'},
  nina:   {piel: '#b97a4f', pelo: '#2a1a1c', peinado: 'coletas', ropa: '#ff7fa5', ropa2: '#ffe27a', pantalon: '#6b5bd2', zapato: '#ffc93c', falda: true},
  madre:  {piel: '#ffd9b0', pelo: '#5a3a3a', peinado: 'mono', ropa: '#8a5fb8', ropa2: '#ffe3ef', pantalon: '#3a3f6b', zapato: '#fff'},
  leo40:  {piel: '#fbd3aa', pelo: '#4b4358', peinado: 'tupe', ropa: '#e8453c', ropa2: '#ffc93c', pantalon: '#2f4a7a', zapato: '#fff', ancho: 1.1, barba: '#8b7f92', corta: true},
  leo58:  {piel: '#f6c9a2', pelo: '#a29bac', peinado: 'tupe', ropa: '#e8453c', ropa2: '#ffc93c', pantalon: '#2f4a7a', zapato: '#fff', ancho: 1.16, barba: '#b5aebf'},
  leo81:  {piel: '#f1c4a2', pelo: '#f1eff6', peinado: 'calvo', ropa: '#e8453c', ropa2: '#ffc93c', pantalon: '#2f4a7a', zapato: '#fff', ancho: 1.04, alto: 0.93, barba: '#f4f2f8', gafas: true},
  betty:  {piel: '#f3c9ae', pelo: '#f4eef8', peinado: 'rizos', ropa: '#28a5a8', ropa2: '#ffe27a', pantalon: '#1d6f7c', zapato: '#ff7fa5', alto: 0.88, gafas: true},
  june:   {piel: '#eebf95', pelo: '#1f8a94', peinado: 'bob', ropa: '#ffd02e', ropa2: '#fff4c2', pantalon: '#3b3468', zapato: '#e8453c', capucha: true},
  kowalski: {piel: '#f0bd9a', pelo: '#d9d5e2', peinado: 'calvo', ropa: '#8a5a3c', ropa2: '#f2e3c0', pantalon: '#4f5563', zapato: '#3a2f28', bigote: true, alto: 0.9, ancho: 1.2, chaqueta: true},
  jefe:   {piel: '#ffd9c0', pelo: '#8a8a94', peinado: 'corto', ropa: '#e9eef5', ropa2: '#3a86c8', pantalon: '#3b3f46', zapato: '#222', gafas: true, ancho: 1.2},
  vecino1: {piel: '#f3cfa2', pelo: '#3a2a22', peinado: 'melena', ropa: '#ff9f6e', ropa2: '#fff', pantalon: '#4a4458', zapato: '#222'},
  vecino2: {piel: '#a86b43', pelo: '#1c1620', peinado: 'corto', ropa: '#ffc93c', ropa2: '#2f4a7a', pantalon: '#2f4a7a', zapato: '#fff'},
  vecino3: {piel: '#ffd9c0', pelo: '#d8b25a', peinado: 'melena', ropa: '#4fb3a5', ropa2: '#fff', pantalon: '#26304d', zapato: '#e8453c', gafas: true},
  vecino4: {piel: '#ffc9a3', pelo: '#b9b4c4', peinado: 'calvo', ropa: '#8a6fc0', ropa2: '#fff', pantalon: '#5a4b3c', zapato: '#222', ancho: 1.2},
  vecino5: {piel: '#7a4b30', pelo: '#1c1620', peinado: 'rizos', ropa: '#f58ca0', ropa2: '#fff', pantalon: '#3b3b4d', zapato: '#fff'},
  vecino6: {piel: '#f7cfae', pelo: '#e9e6f2', peinado: 'mono', ropa: '#6f9f58', ropa2: '#fff', pantalon: '#4d3344', zapato: '#4d3344', falda: true, alto: 0.88},
  vecino7: {piel: '#ffd2b8', pelo: '#a0522d', peinado: 'corto', ropa: '#3a86c8', ropa2: '#ffc93c', pantalon: '#26304d', zapato: '#222', bigote: true},
};

// manos (respecto al hombro) y pies (respecto a la cadera); los codos se calculan solos
export const POSES = {
  quieto:   {ml: [-52, 150], mr: [52, 150], pl: [-34, 170], pr: [34, 170]},
  hablar:   {ml: [-70, 110], mr: [105, 40], pl: [-34, 170], pr: [34, 170], incl: 2},
  senalar:  {ml: [-52, 150], mr: [165, -25], pl: [-40, 170], pr: [40, 170], incl: 4},
  arriba:   {ml: [-105, -130], mr: [105, -130], pl: [-52, 168], pr: [52, 168]},
  susto:    {ml: [-95, -60], mr: [95, -60], pl: [-60, 166], pr: [60, 166], incl: -5},
  cabeza:   {ml: [-62, -138], mr: [62, -138], pl: [-34, 170], pr: [34, 170]},
  pensar:   {ml: [28, 78], mr: [2, -34], pl: [-34, 170], pr: [34, 170], incl: -2, cab: 6},
  jarras:   {ml: [-34, 92], mr: [34, 92], pl: [-50, 168], pr: [50, 168]},
  movil:    {ml: [30, 62], mr: [38, 28], pl: [-34, 170], pr: [34, 170], cab: 7},
  abrazo:   {ml: [60, 30], mr: [120, 24], pl: [-34, 170], pr: [34, 170], incl: 7},
  escribir: {ml: [10, 96], mr: [66, 92], pl: [-34, 170], pr: [34, 170], incl: 5, cab: 9},
  sentado:  {ml: [-22, 122], mr: [58, 118], pl: [46, 96], pr: [104, 96], alza: -74},
  sentadoHabla: {ml: [-22, 122], mr: [118, 26], pl: [46, 96], pr: [104, 96], alza: -74},
  sentadoManos: {ml: [40, 88], mr: [92, 70], pl: [46, 96], pr: [104, 96], alza: -74, incl: 6},
  signaA:   {ml: [-14, 62], mr: [30, 30], pl: [-34, 170], pr: [34, 170], incl: 2},
  signaB:   {ml: [-96, 30], mr: [96, 30], pl: [-34, 170], pr: [34, 170]},
  signaC:   {ml: [-10, 92], mr: [4, -56], pl: [-34, 170], pr: [34, 170], cab: 3},
  signaD:   {ml: [20, 20], mr: [112, -44], pl: [-34, 170], pr: [34, 170], incl: 3},
  tq:       {ml: [-40, 130], mr: [112, -84], pl: [-34, 170], pr: [34, 170]},
  hundido:  {ml: [-34, 160], mr: [34, 160], pl: [-30, 170], pr: [30, 170], incl: 6, cab: 14},
  bici:     {ml: [92, 74], mr: [104, 78], pl: [20, 120], pr: [54, 150], incl: 14, alza: -60},
};
const mezcla = (a, b, k) => a + (b - a) * k;
const mv = (a, b, k) => [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k)];
export const mezclaPose = (A, B, k) => {
  const a = POSES[A] || POSES.quieto, b = POSES[B] || POSES.quieto;
  return {ml: mv(a.ml, b.ml, k), mr: mv(a.mr, b.mr, k), pl: mv(a.pl, b.pl, k), pr: mv(a.pr, b.pr, k),
    incl: mezcla(a.incl || 0, b.incl || 0, k), cab: mezcla(a.cab || 0, b.cab || 0, k), alza: mezcla(a.alza || 0, b.alza || 0, k)};
};
const codo = (h, m, l1, l2, lado, brazo) => {
  const dx = m[0] - h[0], dy = m[1] - h[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1) || 1;
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx);
  const q = [1, -1].map((s) => [h[0] + Math.cos(b + s * a) * l1, h[1] + Math.sin(b + s * a) * l1]);
  if (!brazo) return q[lado > 0 ? 0 : 1];
  // brazo: el codo sale hacia fuera si la mano está abajo o por encima del hombro, y cuelga si está al frente
  return (dy > 70 || dy < 0) ? (q[0][0] * brazo > q[1][0] * brazo ? q[0] : q[1]) : (q[0][1] > q[1][1] ? q[0] : q[1]);
};
const Miembro = ({p, color, g}) => {
  const d = `M${p[0]} Q${p[1]} ${p[2]}`;
  return <><path d={d} stroke={TINTA} strokeWidth={g + 11} fill="none" strokeLinecap="round" />
    <path d={d} stroke={color} strokeWidth={g} fill="none" strokeLinecap="round" /></>;
};
const T = {stroke: TINTA, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round'};

// ojos: a = apertura, forma; cejas: ángulo y altura; boca: forma en reposo
const CARAS = {
  normal:   {a: 1, cj: [0, 0], b: 'sonrisa'},
  feliz:    {a: 1, cj: [-4, -8], b: 'abierta', col: true},
  risa:     {ojo: 'arco', cj: [-4, -10], b: 'abierta', col: true},
  listo:    {a: 0.55, cj: [9, 0], b: 'lado'},
  sorpresa: {a: 1.25, pup: 0.7, cj: [-6, -22], b: 'o'},
  panico:   {a: 1.35, pup: 0.45, cj: [-16, -20], b: 'dientes', sudor: true},
  triste:   {a: 0.85, cj: [-18, -4], b: 'triste'},
  llora:    {a: 0.7, cj: [-20, -4], b: 'triste', lagrima: true},
  llorafeliz: {ojo: 'arco', cj: [-14, -8], b: 'sonrisa', lagrima: true, col: true},
  duda:     {a: 0.8, cj: [-10, 6], cj2: [-6, -16], b: 'plana'},
  enfado:   {a: 0.8, cj: [20, 6], b: 'triste'},
  dormido:  {ojo: 'cerrado', cj: [0, 4], b: 'plana'},
  cansado:  {a: 0.42, cj: [-10, 4], b: 'plana', ojeras: true},
};
const Ojo = ({x, c, parp, mira}) => {
  if (c.ojo === 'arco' && !parp) return <path d={`M${x - 24} 6 Q${x} -26 ${x + 24} 6`} fill="none" {...T} strokeWidth={8} />;
  if (c.ojo === 'cerrado' || parp) return <path d={`M${x - 24} 0 Q${x} 16 ${x + 24} 0`} fill="none" {...T} strokeWidth={8} />;
  const ry = 34 * c.a, p = 13 * (c.pup || 1), id = `o${Math.round(x * 10 + 9999)}${Math.round(ry)}`;
  return <g>
    <clipPath id={id}><ellipse cx={x} cy={0} rx={27} ry={ry} /></clipPath>
    <ellipse cx={x} cy={0} rx={27} ry={ry} fill="#fff" />
    <g clipPath={`url(#${id})`}><circle cx={x + mira[0] * 11} cy={mira[1] * 12 + 2} r={p} fill={TINTA} />
      <circle cx={x + mira[0] * 11 + p * 0.35} cy={mira[1] * 12 - p * 0.35} r={p * 0.32} fill="#fff" /></g>
    <ellipse cx={x} cy={0} rx={27} ry={ry} fill="none" {...T} />
    {c.ojeras && <path d={`M${x - 20} ${ry + 9} Q${x} ${ry + 20} ${x + 20} ${ry + 9}`} fill="none" stroke="#a878a0" strokeWidth={5} strokeLinecap="round" />}
  </g>;
};
const Boca = ({b, abre}) => {
  if (abre > 0.08) {
    const h = 8 + abre * 30, w = 26 + abre * 5;
    return <g><path d={`M${-w} 0 Q0 ${-6} ${w} 0 Q${w * 0.8} ${h * 1.35} 0 ${h * 1.35} Q${-w * 0.8} ${h * 1.35} ${-w} 0Z`} fill="#7c1f33" {...T} />
      {h > 18 && <ellipse cx={0} cy={h * 1.02} rx={w * 0.5} ry={h * 0.24} fill="#ff7f86" />}</g>;
  }
  switch (b) {
    case 'abierta': return <g><path d="M-36 -4 Q0 6 36 -4 Q30 40 0 40 Q-30 40 -36 -4Z" fill="#7c1f33" {...T} /><path d="M-28 0 Q0 8 28 0 L25 9 Q0 16 -25 9Z" fill="#fff" /><ellipse cx={0} cy={31} rx={16} ry={7} fill="#ff7f86" /></g>;
    case 'o': return <ellipse cx={0} cy={12} rx={15} ry={20} fill="#7c1f33" {...T} />;
    case 'dientes': return <g><rect x={-36} y={-4} width={72} height={30} rx={12} fill="#fff" {...T} /><path d="M-36 11H36M-18 -4V26M0 -4V26M18 -4V26" stroke={TINTA} strokeWidth={3} /></g>;
    case 'triste': return <path d="M-26 16 Q0 -10 26 16" fill="none" {...T} strokeWidth={8} />;
    case 'plana': return <path d="M-20 8 Q0 4 20 8" fill="none" {...T} strokeWidth={8} />;
    case 'lado': return <path d="M-22 8 Q8 20 32 -6" fill="none" {...T} strokeWidth={8} />;
    default: return <path d="M-26 0 Q0 24 26 0" fill="none" {...T} strokeWidth={8} />;
  }
};
const PeloAtras = ({l}) => l.peinado === 'melena' ? <path d="M-112 -10 Q-130 -130 0 -136 Q130 -130 112 -10 Q124 90 92 118 L-92 118 Q-124 90 -112 -10Z" fill={l.pelo} {...T} />
  : l.peinado === 'bob' ? <path d="M-104 -60 Q0 -110 104 -60 Q132 20 124 70 Q118 104 84 96 L-84 96 Q-118 104 -124 70 Q-132 20 -104 -60Z" fill={l.pelo} {...T} />
  : l.peinado === 'coletas' ? <g fill={l.pelo} {...T}><circle cx={-122} cy={-62} r={44} /><circle cx={122} cy={-62} r={44} /><path d="M-94 -76 l-14 24 M94 -76 l14 24" stroke="#ffe27a" strokeWidth={14} /></g>
  : l.peinado === 'mono' ? <circle cx={0} cy={-128} r={46} fill={l.pelo} {...T} /> : null;
const Pelo = ({l}) => {
  const p = {fill: l.pelo, ...T};
  switch (l.peinado) {
    case 'tupe': return <path d="M-104 -22 Q-116 -92 -52 -112 Q-62 -140 -34 -150 Q-26 -126 4 -128 Q0 -160 40 -168 Q34 -136 66 -118 Q112 -88 104 -20 Q92 -56 62 -66 Q20 -46 -30 -70 Q-78 -70 -104 -22Z" {...p} />;
    case 'rizos': return <g>{[[-88, -56, 34], [-56, -100, 38], [-6, -120, 42], [46, -106, 38], [86, -62, 34], [-30, -84, 30], [26, -84, 30]].map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={c[2]} {...p} />)}
      {[[-52, -92, 30], [-4, -106, 34], [44, -96, 30], [-24, -80, 26], [24, -80, 26]].map((c, i) => <circle key={i} cx={c[0]} cy={c[1]} r={c[2]} fill={l.pelo} />)}</g>;
    case 'melena': return <path d="M-106 0 Q-118 -112 0 -122 Q118 -112 106 0 Q92 -50 50 -74 Q-20 -40 -74 -66 Q-98 -40 -106 0Z" {...p} />;
    case 'bob': return <g><path d="M-108 40 Q-132 -40 -92 -92 Q-50 -136 14 -128 Q92 -120 112 -52 Q122 -4 108 40 Q94 14 90 -28 Q84 -58 62 -74 Q20 -30 -50 -36 Q-76 -36 -90 -24 Q-94 14 -108 40Z" {...p} /><path d="M62 -74 Q48 -100 20 -112 M-50 -36 Q-20 -46 2 -66" fill="none" {...T} strokeWidth={5} /><path d="M-74 -74 Q-52 -102 -18 -108" fill="none" stroke="#fff" opacity={0.35} strokeWidth={11} strokeLinecap="round" /></g>;
    case 'coletas': case 'mono': return <path d="M-104 -10 Q-108 -112 0 -118 Q108 -112 104 -10 Q82 -76 0 -80 Q-82 -76 -104 -10Z" {...p} />;
    case 'calvo': return <g><path d="M-106 10 Q-122 -20 -100 -50 Q-84 -30 -88 10Z" {...p} /><path d="M106 10 Q122 -20 100 -50 Q84 -30 88 10Z" {...p} /><path d="M-20 -106 Q0 -130 22 -112" fill="none" {...T} stroke={l.pelo} /></g>;
    default: return <path d="M-104 -14 Q-112 -112 0 -120 Q112 -112 104 -14 Q92 -62 58 -72 L-58 -72 Q-92 -62 -104 -14Z" {...p} />;
  }
};

export const Personaje = ({quien, pose, cara = 'normal', abre = 0, mira = [0, 0], t = 0, semilla = 0, x = 0, y = 0, escala = 1, gira = false, camina = 0, gris = 0, opacidad = 1, objeto = null, sombra = true}) => {
  const l = REPARTO[quien] || REPARTO.leo, c = CARAS[cara] || CARAS.normal, P = {...pose};
  const an = l.ancho || 1, al = l.alto || 1;
  const resp = Math.sin(t * 2.1 + semilla) * 3;
  const fase = t * 9 + semilla;
  if (camina) { const s = Math.sin(fase), k = Math.cos(fase);
    P.pl = [s * 58, 168 - Math.max(0, k) * 30]; P.pr = [-s * 58, 168 - Math.max(0, -k) * 30];
    P.ml = [-s * 62 - 10, 128]; P.mr = [s * 62 + 10, 128]; }
  const bote = camina ? -Math.abs(Math.cos(fase)) * 9 : 0;
  const parp = !c.ojo && ((t * 0.31 + semilla * 0.37) % 1) < 0.035;
  const cad = [0, -178 + bote - (P.alza || 0) * 1], cx = 30 * an;
  const hy = -132 + resp * 0.6;                       // hombros respecto a la cadera
  const HL = [-50 * an, hy], HR = [50 * an, hy];
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mL = suma(HL, P.ml), mR = suma(HR, P.mr);
  const cL = codo(HL, mL, 84, 84, 1, -1), cR = codo(HR, mR, 84, 84, -1, 1);
  const pL = [P.pl[0], P.pl[1] - bote], pR = [P.pr[0], P.pr[1] - bote];
  const rL = codo([-cx, 0], pL, 92, 92, -1), rR = codo([cx, 0], pR, 92, 92, -1);
  const manga = l.delantal || quien === 'kenji' ? l.ropa : l.ropa;
  const pie = (p, k) => <path key={k} d={`M${p[0] - 24} ${p[1] + 6} Q${p[0] - 26} ${p[1] - 24} ${p[0] + 2} ${p[1] - 22} Q${p[0] + 44} ${p[1] - 14} ${p[0] + 44} ${p[1] + 6}Z`} fill={l.zapato} {...T} />;
  const yPie = -178;
  return (
    <g transform={`translate(${x} ${y}) scale(${(gira ? -1 : 1) * escala} ${escala * al})`} opacity={opacidad} style={gris ? {filter: `grayscale(${gris})`} : undefined}>
      {sombra && <ellipse cx={8} cy={4} rx={104 * an} ry={17} fill="#160f2c" opacity={0.24} />}
      <g transform={`translate(0 ${cad[1]})`}>
        <Miembro p={[[-cx, 0], rL, pL]} color={l.pantalon} g={42} /><Miembro p={[[cx, 0], rR, pR]} color={l.pantalon} g={42} />
        {pie(pL, 1)}{pie(pR, 2)}
        <g transform={`rotate(${P.incl || 0})`}>
          <Miembro p={[HL, cL, mL]} color={manga} g={35} />
          <circle cx={mL[0]} cy={mL[1]} r={23} fill={l.piel} {...T} />
          <path d={`M${-58 * an} ${hy - 8} Q0 ${hy - 34} ${58 * an} ${hy - 8} Q${70 * an} -60 ${62 * an} 16 Q0 34 ${-62 * an} 16 Q${-70 * an} -60 ${-58 * an} ${hy - 8}Z`} fill={l.ropa} {...T} />
          <path d={`M${20 * an} ${hy - 20} Q${70 * an} -60 ${58 * an} 18 Q30 26 16 26 Q44 -50 ${20 * an} ${hy - 20}Z`} fill="#160f2c" opacity={0.13} />
          {l.falda && <path d={P.alza < -30 ? 'M-62 -12 L62 -14 Q134 -8 134 24 L130 88 L22 88 L18 46 L-66 42Z' : `M${-62 * an} -8 L${-88 * an} 118 Q0 140 ${88 * an} 118 L${62 * an} -8Z`} fill={l.pantalon} {...T} />}
          {l.delantal && <path d={`M${-36 * an} ${hy + 34} H${36 * an} L${50 * an} 40 H${-50 * an}Z`} fill={l.ropa2} {...T} strokeWidth={5} />}
          {quien.startsWith('leo') && <g><path d={`M${-66 * an} -66 Q0 -46 ${66 * an} -66 L${66 * an} -44 Q0 -24 ${-66 * an} -44Z`} fill={l.ropa2} stroke={TINTA} strokeWidth={4} />
            <path d={`M-34 ${hy - 14} Q0 ${hy + 34} 34 ${hy - 14}`} fill="none" stroke={TINTA} strokeWidth={6} /><path d={`M-14 ${hy + 14} v30 M14 ${hy + 14} v26`} stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>}
          {(quien === 'delegada' || quien === 'delegado') && <path d={`M-20 ${hy - 18} L0 ${hy + 44} L20 ${hy - 18}Z`} fill="#fff" {...T} strokeWidth={4} />}
          {l.capucha && <g><path d={`M${-52 * an} ${hy - 2} Q0 ${hy + 46} ${52 * an} ${hy - 2} Q0 ${hy + 14} ${-52 * an} ${hy - 2}Z`} fill={l.ropa2} {...T} strokeWidth={5} /><path d={`M0 ${hy + 26} V22`} stroke={TINTA} strokeWidth={5} />{[46, 84, 122].map((d) => <circle key={d} cx={16} cy={hy + d} r={7} fill="#fff" {...T} strokeWidth={4} />)}</g>}
          {l.chaqueta && <g><path d={`M-26 ${hy - 18} L0 ${hy + 66} L26 ${hy - 18}Z`} fill={l.ropa2} {...T} strokeWidth={4} /><path d={`M0 ${hy + 66} V20`} stroke={TINTA} strokeWidth={5} />{[88, 118].map((d) => <circle key={d} cx={14} cy={hy + d} r={6} fill="#ffc93c" {...T} strokeWidth={3} />)}</g>}
          {l.traje && <g><path d={`M-24 ${hy - 18} L0 ${hy + 56} L24 ${hy - 18}Z`} fill="#fff" {...T} strokeWidth={4} /><path d={`M0 ${hy + 4} l-24 -14 v28Z M0 ${hy + 4} l24 -14 v28Z`} fill={l.traje} {...T} strokeWidth={4} /></g>}
          {quien === 'delegado' && <path d={`M-7 ${hy - 10} L7 ${hy - 10} L11 ${hy + 50} L0 ${hy + 64} L-11 ${hy + 50}Z`} fill={l.ropa2} {...T} strokeWidth={4} />}
          {quien === 'kenji' && <g><path d={`M-34 ${hy - 16} L14 -30 M34 ${hy - 16} L-14 -30`} {...T} fill="none" /><rect x={-62} y={-30} width={124} height={20} fill={l.ropa2} {...T} strokeWidth={4} /></g>}
          {['marta', 'padre', 'dani', 'abuela', 'abuelo'].includes(quien) && <path d={`M-26 ${hy - 20} Q0 ${hy + 12} 26 ${hy - 20}`} fill={l.ropa2} {...T} strokeWidth={5} />}
          {/* cabeza */}
          <g transform={`translate(${mira[0] * 3} ${hy - 118 + resp * 0.5}) rotate(${(P.cab || 0) + Math.sin(t * 1.3 + semilla) * 1.2})`}>
            <PeloAtras l={l} />
            <path d="M-22 78 L-22 112 L22 112 L22 78Z" fill={l.piel} {...T} />
            <circle cx={-106} cy={10} r={20} fill={l.piel} {...T} /><circle cx={106} cy={10} r={20} fill={l.piel} {...T} />
            <path d="M-106 -14 Q-106 -112 0 -112 Q106 -112 106 -14 Q108 98 0 100 Q-108 98 -106 -14Z" fill={l.piel} {...T} />
            <path d="M44 -100 Q106 -88 104 -8 Q104 86 10 97 Q92 60 80 -20 Q76 -76 44 -100Z" fill="#b3475a" opacity={0.13} />
            <g transform={`translate(${mira[0] * 13} ${mira[1] * 9})`}>
              {(c.col) && <g fill="#ff7b7b" opacity={0.42}><ellipse cx={-70} cy={38} rx={19} ry={11} /><ellipse cx={70} cy={38} rx={19} ry={11} /></g>}
              <Ojo x={-38} c={c} parp={parp} mira={mira} /><Ojo x={38} c={c} parp={parp} mira={mira} />
              {l.gafas && <g fill="none" stroke={TINTA} strokeWidth={6}><rect x={-76} y={-38} width={70} height={74} rx={26} /><rect x={6} y={-38} width={70} height={74} rx={26} /><path d="M-6 -6 H6" /></g>}
              <g stroke={quien === 'abuela' ? '#9a93ad' : l.pelo} strokeWidth={11} strokeLinecap="round">
                <path d="M-20 0 H20" transform={`translate(-38 ${-54 + c.cj[1]}) rotate(${c.cj[0]})`} />
                <path d="M-20 0 H20" transform={`translate(38 ${-54 + (c.cj2 || c.cj)[1]}) rotate(${-(c.cj2 || c.cj)[0]})`} /></g>
              <path d="M-4 24 Q8 30 6 18" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
              {l.barba && <path d={l.corta ? 'M-94 14 Q-90 92 0 96 Q90 92 94 14 Q80 52 44 34 Q0 22 -44 34 Q-80 52 -94 14Z' : 'M-102 0 Q-100 118 0 140 Q100 118 102 0 Q84 50 46 30 Q0 18 -46 30 Q-84 50 -102 0Z'} fill={l.barba} opacity={l.corta ? 0.45 : 1} {...(l.corta ? {} : T)} strokeWidth={5} />}
              <g transform="translate(0 52)"><Boca b={c.b} abre={abre} /></g>
              {l.bigote && <path d="M0 38 Q-22 24 -46 46 Q-22 54 0 46 Q22 54 46 46 Q22 24 0 38Z" fill={l.pelo} {...T} strokeWidth={4} />}
              {c.lagrima && [-1, 1].map((s) => { const k = ((t * 0.7 + (s > 0 ? 0.5 : 0)) % 1); return <path key={s} d={`M${s * 52} ${26 + k * 60} q-12 18 0 24 q12 -6 0 -24Z`} fill="#6cc8ff" stroke="#2d7fc0" strokeWidth={3} opacity={1 - k * 0.5} />; })}
              {c.sudor && <path d={`M86 ${-66 + ((t * 40) % 26)} q-14 22 0 30 q14 -8 0 -30Z`} fill="#8fd8ff" stroke="#2d7fc0" strokeWidth={3} />}
            </g>
            <Pelo l={l} />
            {l.flor && <g transform="translate(64 -96)">{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={0} cy={-15} r={12} fill="#fff" {...T} strokeWidth={4} transform={`rotate(${r})`} />)}<circle r={9} fill="#ffc93c" /></g>}
            {l.gorro && <path d="M-100 -58 Q-104 -128 0 -132 Q104 -128 100 -58 Q0 -86 -100 -58Z" fill={l.ropa2} {...T} />}
          </g>
          <Miembro p={[HR, cR, mR]} color={manga} g={35} />
          {objeto && <g transform={`translate(${mR[0]} ${mR[1]})`}>{objeto}</g>}
          <circle cx={mR[0]} cy={mR[1]} r={23} fill={l.piel} {...T} />
        </g>
      </g>
    </g>
  );
};
