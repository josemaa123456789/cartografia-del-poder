import React from 'react';
import {registerRoot, Composition, Still} from 'remotion';
import '@fontsource/montserrat/800.css';
import '@fontsource/lilita-one/400.css';
import '@fontsource/patrick-hand/400.css';
import {Historia, total, Corto, duraCorto} from './historia/motor.jsx';
import {Avatar, Cabecera} from './historia/marca.jsx';
import {Miniatura, MiniaturaMentira, MiniaturaPalabras, MiniaturaEdad, MiniaturaDeshacer, MiniaturaNota} from './historia/miniatura.jsx';
import historia from './historia/datos/historia.json';
import tiempos from './historia/datos/tiempos.json';
import corto from './historia/corto.json';   // lo copia corto.yml desde la carpeta del episodio
const Fuentes = () => <style>{`@font-face{font-family:Titular;src:local('Lilita One')}text[font-family=Titular]{font-family:'Lilita One'}text[font-family=Mano]{font-family:'Patrick Hand'}text[font-family=Texto]{font-family:Montserrat}`}</style>;
const Todo = (p) => <><Fuentes /><Historia historia={historia} tiempos={tiempos} {...p} /></>;
registerRoot(() => <><Still id="Avatar" component={() => <><Fuentes /><Avatar /></>} width={800} height={800} /><Still id="Cabecera" component={() => <><Fuentes /><Cabecera /></>} width={2560} height={1440} /><Still id="Miniatura" component={() => <><Fuentes /><Miniatura /></>} width={1280} height={720} /><Still id="MiniaturaMentira" component={() => <><Fuentes /><MiniaturaMentira /></>} width={1280} height={720} /><Still id="MiniaturaPalabras" component={() => <><Fuentes /><MiniaturaPalabras /></>} width={1280} height={720} /><Still id="MiniaturaEdad" component={() => <><Fuentes /><MiniaturaEdad /></>} width={1280} height={720} /><Still id="MiniaturaDeshacer" component={() => <><Fuentes /><MiniaturaDeshacer /></>} width={1280} height={720} /><Still id="MiniaturaNota" component={() => <><Fuentes /><MiniaturaNota /></>} width={1280} height={720} /><Composition id="Historia" component={Todo} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(total(tiempos) * 30)} defaultProps={{audio: tiempos.audio || null}} /><Composition id="Corto" component={(p) => <><Fuentes /><Corto corto={corto} historia={historia} tiempos={tiempos} {...p} /></>} width={1080} height={1920} fps={30} durationInFrames={duraCorto(corto, historia, tiempos)} defaultProps={{audio: tiempos.audio || null}} /></>);
