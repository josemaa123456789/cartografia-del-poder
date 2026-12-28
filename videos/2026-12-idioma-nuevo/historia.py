#!/usr/bin/env python3
"""Guion del piloto. Ejecutar para regenerar historia.json. N = narrador."""
import json
from pathlib import Path
P = []
def plano(f, n, a=(), o=(), **k): P.append(dict(f=f, n=[list(x) for x in n], a=list(a), o=list(o), **k))
def A(q, x, **k): return dict(q=q, x=x, **k)
def G(txt, x, y, **k): return dict(t="globo", txt=txt, x=x, y=y, **k)
def C(txt, **k): return dict(t="cartel", txt=txt, **k)
def M(i, o): return dict(t="marcador", idiomas=i, olvidados=o)
tumbado = dict(y=770, rota=-84)

# --- Gancho
plano("dormitorio", [("N","Suena el despertador, le das un manotazo y le gritas que se calle."),("leo","¡Urusai!"),("N","Eso es japonés."),("N","Tú no hablas japonés.")],
  [A("leo",860,y=930,p=[[0,"susto"],[1,"enfado_"],[1,"senalar"],[2,"quieto"],[3,"cabeza"]],c=[[0,"cansado"],[1,"enfado"],[2,"duda"],[3,"panico"]],m=[[0,[1,0]],[2,[0,0]]],salta=1)],
  [dict(t="reloj",txt="7:00",x=420,y=300,hasta=2),G("うるさい！",1130,200,raro=True,tam=80,px=-90,l=1,hasta=3)],golpe=1,cam=[1.05,960,540,1.32,900,470])
plano("vacio", [("N","A partir de hoy, cada mañana te vas a despertar hablando un idioma nuevo. Perfecto. Con acento y todo."),("N","Pero cada idioma que entra saca algo de tu cabeza."),("N","Y no son las tablas de multiplicar. Es una persona.")],
  [A("leo",960,y=960,e=1.05,p=[[0,"jarras"],[1,"pensar"],[2,"susto"]],c=[[0,"listo"],[1,"duda"],[2,"panico"]])],
  [G("Hello",420,300,l=0.2,hasta=1,cola=60),G("こんにちは",1500,280,raro=True,l=0.4,hasta=1,cola=-90),G("مرحبا",380,600,raro=True,l=0.55,hasta=1,cola=90),G("Olá",1520,600,l=0.7,hasta=1,cola=-90),C("+1 IDIOMA",x=470,y=330,tam=110,l=1),C("-1 PERSONA",x=1440,y=330,tam=110,color="#ff6b5e",rot=3,l=2)],golpe=2)
# --- Día 1
plano("dormitorio", [("N","Pero eso todavía no lo sabes. Hoy es el día uno, y estás encantado."),("N","Pones una serie japonesa sin subtítulos y descubres que llevan años traduciéndotela fatal."),("leo","¡Que no eran amigos! ¡Que eran primos!")],
  [A("leo",820,y=930,p=[[0,"arriba"],[1,"movil"],[2,"senalar"]],c=[[0,"risa"],[1,"sorpresa"],[2,"enfado"]],obj="movil",salta=0.3)],[C("DÍA 1",x=420,y=170,hasta=1),M(1,"?")|dict(l=1)],cam=[1.02,960,540,1.15,860,520])
plano("oficina", [("N","En la oficina llevas diez minutos hablando con el cliente de Osaka, y os estáis riendo de tu jefe."),("N","Tu jefe también se ríe. No sabe de qué.")],
  [A("leo",640,y=940,p=[[0,"hablar"],[1,"jarras"]],c=[[0,"risa"],[1,"listo"]],m=[[0,[1,0]]]),A("jefe",1330,y=940,gira=True,p=[[0,"quieto"],[1,"jarras"]],c=[[0,"duda"],[1,"risa"]])],[M(1,"?")])
# --- Día 2
plano("calle", [("N","Día dos. Árabe."),("N","Bajas a por un kebab, y el dueño te saluda como si te conociera de toda la vida.")],
  [A("leo",900,y=915,camina=1,c=[[0,"feliz"]],m=[[0,[1,0]]])],[C("DÍA 2",x=420,y=190,hasta=1),M(2,"?")|dict(l=1)],mueve=1)
plano("kebab", [("samir","¡Leo, amigo! ¿Lo de siempre?"),("N","Tú no has visto a este señor en tu vida."),("N","Le contestas en árabe, por educación, y al hombre casi se le cae el cuchillo."),("samir","Tres años viniendo aquí. ¡Tres años! ¿Y ahora me dices que hablas árabe?"),("N","Tres años, dice. Pobre hombre. Te confunde con otro.")],
  [A("samir",1330,y=900,gira=True,p=[[0,"arriba"],[1,"jarras"],[2,"susto"],[3,"hablar"],[4,"quieto"]],c=[[0,"feliz"],[1,"feliz"],[2,"sorpresa"],[3,"sorpresa"],[4,"duda"]],salta=2.6),A("leo",620,y=960,p=[[0,"quieto"],[2,"hablar"],[3,"quieto"],[4,"jarras"]],c=[[0,"sorpresa"],[1,"duda"],[2,"feliz"],[4,"listo"]],m=[[0,[1,0]]])],
  [G("شكراً يا صديقي",660,315,tam=66,raro=True,l=2,hasta=2.7),M(2,"?")],frente="mostrador",cam=[1.02,960,540,1.14,1000,560])
# --- Racha
plano("vacio", [("N","Día tres, finés. Día cuatro, portugués. Día cinco, gallego, que te hace muchísima ilusión y no sabes explicar por qué.")],
  [A("leo",960,y=970,e=1.05,p=[[0,"jarras"],[0.33,"arriba"],[0.6,"hablar"]],c=[[0,"feliz"],[0.33,"risa"],[0.6,"llorafeliz"]],salta=0.6)],
  [G("Hyvää huomenta",420,330,hasta=0.3,cola=90),G("Bom dia!",1480,330,l=0.3,hasta=0.52,cola=-90),G("Bo día, ruliño",430,330,l=0.52,cola=90),M(5,"?")],colores=["#0f4c5c","#2fae9a"])
plano("oficina", [("N","El problema llega con el café."),("marta","Oye, Leo, ¿has visto mi grapadora?"),("N","Es simpática. Es pelirroja. Y no tienes ni la menor idea de quién es."),("leo","Perdona, ¿eres nueva?"),("N","Se ríe. Luego ve tu cara, y deja de reírse."),("marta","Leo… me siento a tu lado desde hace cuatro años.")],
  [A("leo",660,y=940,obj="cafe",p=[[0,"pensar"],[1,"quieto"],[3,"hablar"],[4,"quieto"],[5,"susto"]],c=[[0,"feliz"],[1,"normal"],[2,"duda"],[3,"feliz"],[4,"duda"],[5,"panico"]],m=[[0,[0,0]],[1,[1,0]]]),A("marta",1290,y=940,de=2050,gira=True,p=[[0,"quieto"],[1,"hablar"],[2,"jarras"],[4,"quieto"],[5,"hundido"]],c=[[0,"feliz"],[3.7,"risa"],[4.5,"duda"],[5,"triste"]])],
  [C("?",x=1290,y=130,tam=150,l=2,hasta=3,rot=8)],cam=[1.02,960,540,1.24,980,480],golpe=5)
plano("oficina", [("N","Abres la galería del móvil. Sales con ella en la playa, en su boda, disfrazados de langostinos."),("N","Tú lo recuerdas todo. La playa. La boda. El langostino."),("N","Pero en tu cabeza, a tu lado no hay nadie.")],
  [A("leo",960,y=960)],[dict(t="movil",titulo="Fotos",con="marta",borradas=[],hasta=2),dict(t="movil",titulo="Fotos",con="marta",borradas=[0,1,2,3,4,5],l=2)],golpe=2)
# --- Cuaderno
plano("salon", [("N","Esa noche compras un cuaderno y apuntas a todo el que te importa, por si acaso."),("N","Mamá. Papá. La abuela Carmen. Y Dani, tu mejor amigo, al que le debes veinte euros."),("N","Dani encuentra el cuaderno y añade un cero.")],
  [A("leo",960)],[dict(t="cuaderno",titulo="NO OLVIDAR",lineas=[dict(txt="Mamá: canta fatal, no decírselo",l=1),dict(txt="Papá: ronca, me enseñó a ir en bici",l=1.15),dict(txt="Abuela Carmen: residencia, hab. 12",l=1.35),dict(txt="Dani: le debo 20 €",l=1.6),dict(txt="(200 €, firmado: Dani)",l=2.4,color="#2fae7a")])],h="noche")
plano("salon", [("dani","A ver si lo entiendo. ¿Hablas suajili, pero no sabes quién es tu dentista?"),("leo","Hablo doce idiomas, Dani. ¡Doce!"),("dani","¿Y cómo se dice «tienes un problema» en los doce?"),("N","Se lo dices en los doce. Suena bien en todos.")],
  [A("dani",1330,y=940,gira=True,p=[[0,"hablar"],[1,"jarras"],[2,"hablar"],[3,"cabeza"]],c=[[0,"duda"],[1,"listo"],[2,"enfado"],[3,"triste"]]),A("leo",650,y=940,p=[[0,"quieto"],[1,"arriba"],[2,"quieto"],[3,"hablar"]],c=[[0,"duda"],[1,"risa"],[2,"duda"],[3,"listo"]],m=[[0,[1,0]]],salta=1.5)],[C("DÍA 12",x=960,y=170,hasta=1),M(12,12)|dict(l=1)],h="noche")
# --- Fama
plano("cumbre", [("N","Y entonces se entera el mundo."),("N","Día veinte. Dos países llevan una semana al borde de una guerra comercial por culpa de un queso."),("delegado","Ha dicho que nuestro queso es una amenaza."),("N","Tú levantas la mano.")],
  [A("delegado",560,y=850,p=[[0,"jarras"],[2,"senalar"]],c=[[0,"enfado"]],m=[[0,[1,0]]],obj="queso"),A("delegada",1390,y=850,gira=True,p=[[0,"jarras"],[2,"susto"]],c=[[0,"enfado"],[2,"sorpresa"]]),A("leo",975,y=860,e=0.92,p=[[0,"quieto"],[3,"senalar"]],c=[[0,"normal"],[2,"duda"],[3,"listo"]])],[C("DÍA 20",x=960,y=190,l=1,hasta=2),M(20,20)|dict(l=2)],frente="mesa")
plano("cumbre", [("leo","No ha dicho amenaza. Ha dicho que está de muerte. Es un piropo."),("N","Silencio. Alguien prueba el queso. Se dan un abrazo."),("N","Te ofrecen un millón de euros al año. Sales en todos los telediarios. Eres la persona más importante de la sala."),("N","Y no reconoces a nadie de los que te felicitan.")],
  [A("delegado",700,y=850,p=[[0,"quieto"],[1.6,"abrazo"]],c=[[0,"sorpresa"],[1.6,"llorafeliz"]],m=[[0,[1,0]]]),A("delegada",1220,y=850,gira=True,p=[[0,"quieto"],[1.6,"abrazo"]],c=[[0,"sorpresa"],[1.6,"llorafeliz"]]),A("leo",960,y=868,e=0.92,p=[[0,"hablar"],[1,"quieto"],[2,"arriba"],[3,"quieto"]],c=[[0,"listo"],[1,"feliz"],[2,"risa"],[3,"triste"]])],[M(20,20),C("1.000.000 €",y=210,l=2,hasta=3)],frente="mesa",cam=[1.02,960,540,1.3,960,520])
# --- Papá
plano("salon", [("N","Día veintitrés. Hay un hombre en tu salón."),("N","Calvo, con bigote, con llaves de tu casa. Abre los brazos y viene hacia ti."),("leo","¡Eh! ¡Quieto! ¿Quién es usted? ¡Voy a llamar a la policía!"),("N","El hombre se para. Mira el cuaderno en tu mano. Y baja los brazos muy despacio."),("padre","Soy papá, hijo.",1.0)],
  [A("padre",1310,y=930,gira=True,de=1600,dur=3,p=[[0,"quieto"],[1.5,"abrazo"],[3.4,"hundido"]],c=[[0,"feliz"],[2,"sorpresa"],[3,"triste"],[4,"llora"]]),A("leo",560,y=930,obj="cuaderno",p=[[0,"quieto"],[2,"susto"],[3,"quieto"],[4,"hundido"]],c=[[0,"sorpresa"],[1,"panico"],[3,"duda"],[4,"llora"]],m=[[0,[1,0]],[4.5,[0,1]]])],[M(23,23)|dict(hasta=2)],golpe=2,h="tarde",cam=[1,960,540,1.25,1000,500])
plano("parque", [("N","Lees la página. «Papá. Ronca. Me enseñó a ir en bici.»"),("N","Y te acuerdas de aquella tarde. Del parque, de la bici roja, de una mano en la espalda que no te soltaba."),("N","Giras la cabeza para ver quién es."),("N","No hay nadie.",1.1)],
  [A("padre",760,y=915,e=0.95,p=[[0,"abrazo"]],c=[[0,"feliz"]],op=0.45,gris=1,l=1,hasta=2),A("leo",980,y=880,e=0.72,p=[[0,"bici"]],c=[[0,"feliz"],[1,"risa"],[2,"duda"],[3,"llora"]],m=[[0,[1,0]],[2,[-1.3,0]]])],[dict(t="bici",x=960,y=905,atras=True)],filtro="sepia(.35) saturate(1.1)",cam=[1.05,960,560,1.4,960,640])
# --- Plan
plano("dormitorio", [("N","Solución uno: no dormir nunca más."),("N","Aguantas sesenta y una horas. Te despiertas en el suelo, hablando húngaro.")],
  [A("leo",860,y=930,obj="cafe",p=[[0,"susto"],[1,"hundido"]],c=[[0,"panico"],[0.5,"cansado"]],hasta=1.35),A("leo",1190,y=850,rota=-88,l=1.35,c=[[0,"dormido"],[1.8,"sorpresa"]])],[dict(t="reloj",txt="61:00",x=1420,y=300),dict(t="zzz",x=640,y=700,l=1.35,hasta=1.8)],h="noche",cam=[1.05,960,540,1.25,860,560])
plano("dormitorio", [("N","Solución dos: entender el truco."),("N","Repasas la lista con papá. El japonés llegó cuando olvidaste a Kenji, tu profesor de kárate."),("N","El finés, con Marta, que estudió un año en Helsinki. El gallego, con Paco, el pescadero, que es de Vigo."),("leo","No son idiomas al azar. ¡Son los suyos!")],
  [A("leo",960)],[dict(t="cuaderno",titulo="EL TRUCO",lineas=[dict(txt="Japonés  =  Kenji",l=1.2,tacha=1.7),dict(txt="Árabe  =  Samir",l=1.75,tacha=1.95),dict(txt="Finés  =  Marta",l=2,tacha=2.3),dict(txt="Gallego  =  Paco",l=2.55,tacha=2.9),dict(txt="¡¡SE LLEVA A LA PERSONA!!",l=3,color="#e8453c")])],golpe=3)
plano("salon", [("N","Y siempre es la última persona en la que piensas antes de dormirte."),("dani","Entonces es facilísimo. Piensa en alguien que te dé igual."),("N","Es la mejor idea que ha tenido Dani en su vida, y la segunda no existe.")],
  [A("dani",1300,y=940,gira=True,p=[[0,"pensar"],[1,"senalar"],[2,"jarras"]],c=[[0,"duda"],[1,"listo"],[2,"risa"]],salta=1),A("leo",640,y=940,p=[[0,"pensar"],[2,"arriba"]],c=[[0,"duda"],[1,"sorpresa"],[2,"risa"]],m=[[0,[1,0]]])],[],h="noche")
plano("super", [("N","Así que vas al supermercado y te presentas a todo el mundo."),("leo","Hola, soy Leo. ¿De dónde es usted? Perfecto. Esta noche le voy a olvidar.")],
  [A("leo",480,y=950,p=[[0,"arriba"],[1,"hablar"]],c=[[0,"feliz"],[1,"risa"]],m=[[0,[1,0]]])],[dict(t="gente",n=8,atras=True)])
plano("dormitorio", [("N","Y funciona. Olvidas al cobrador del gas: rumano. A un turista que te preguntó una calle: coreano. A tu ex: ni te enteras."),("N","Tres semanas perfectas. Cuarenta y cinco idiomas, y no se te ha vuelto a borrar nadie que te importe.")],
  [A("leo",900,y=930,p=[[0,"jarras"],[1,"arriba"]],c=[[0,"listo"],[1,"risa"]],salta=1)],[C("DÍA 45",x=420,y=170,hasta=1),C("Rumano",x=1420,y=190,tam=90,l=0.25,hasta=0.5),C("Coreano",x=1420,y=190,tam=90,l=0.5,hasta=0.8),M(45,45)|dict(l=1)])
# --- Abuela
plano("salon", [("N","Hasta que llama tu madre."),("madre","Leo, ve a ver a la abuela Carmen. Ha empezado a hablar raro, y nadie la entiende.")],
  [A("leo",900,y=940,obj="movil",p=[[0,"movil"]],c=[[0,"feliz"],[1,"sorpresa"],[1.6,"triste"]])],[],h="tarde",cam=[1.05,960,540,1.35,900,480])
plano("residencia", [("N","La abuela nació en una aldea perdida entre montañas, con un idioma que allí hablaban cuarenta personas."),("N","Las otras treinta y nueve ya no están."),("N","Ahora, con noventa y dos años, se le ha ido borrando todo lo demás. El español. Los nombres. Tú."),("abuela","Esh talu mirén, ne… ne lumi aské."),("N","Repite la misma frase todo el día. Los médicos dicen que no significa nada.")],
  [A("abuela",1130,y=900,gira=True,p=[[0,"sentado"],[3,"sentadoHabla"],[4,"sentado"]],c=[[0,"normal"],[2,"triste"],[3,"duda"],[4,"triste"]],m=[[0,[0,0]],[3,[1,0]]]),A("leo",560,y=950,l=1.5,p=[[0,"quieto"],[3,"pensar"],[4,"hundido"]],c=[[0,"normal"],[2,"triste"],[3,"duda"],[4,"triste"]],m=[[0,[1,0]]])],
  [G("Esh talu mirén…",960,210,l=3,hasta=4,px=70,cola=40,color="#ffe3ef")],detras="sillon",h="tarde",cam=[1,960,540,1.2,960,560])
plano("residencia", [("N","Tú hablas cuarenta y cinco idiomas. Le pruebas los cuarenta y cinco."),("N","Nada."),("N","Solo hay una forma de aprender el suyo.")],
  [A("abuela",1130,y=900,gira=True,p=[[0,"sentado"]],c=[[0,"triste"]]),A("leo",620,y=950,p=[[0,"hablar"],[1,"hundido"],[2,"cabeza"]],c=[[0,"feliz"],[0.6,"duda"],[1,"triste"],[2,"llora"]],m=[[0,[1,0]]])],[],detras="sillon",h="tarde",cam=[1.15,900,540,1.45,700,460])
plano("dormitorio", [("N","Esa noche te sientas en la cama y abres el cuaderno por una página en blanco."),("N","Escribes. «Mañana, ve a la residencia. Habitación doce. Habrá una señora. No la vas a conocer. Escúchala.»"),("N","Luego apagas la luz."),("N","Y por primera vez en semanas, piensas en alguien que te importa.")],
  [A("leo",820,y=930,obj="boli",p=[[0,"escribir"],[2,"hundido"]],c=[[0,"triste"],[2,"llora"],[3,"llorafeliz"]])],
  [dict(t="cuaderno",titulo="MAÑANA",l=1,hasta=2,lineas=[dict(txt="Ve a la residencia. Hab. 12.",l=1.1),dict(txt="Habrá una señora.",l=1.4),dict(txt="No la vas a conocer.",l=1.6),dict(txt="Escúchala.",l=1.85,color="#e8453c")]),dict(t="negro",op=0.55,l=2)],h="noche",cam=[1.05,960,540,1.4,820,480])
# --- Clímax
plano("residencia", [("N","Día cuarenta y seis. Habitación doce."),("N","Hay una señora en un sillón. No la conoces de nada, pero el cuaderno dice que escuches, así que te sientas."),("abuela","Esh talu mirén, ne lumi aské."),("N","Y lo entiendes.",0.9)],
  [A("abuela",1180,y=900,gira=True,p=[[0,"sentado"],[2,"sentadoHabla"]],c=[[0,"triste"],[2,"duda"]],m=[[0,[1,0]]]),A("leo",620,y=900,p=[[0,"sentado"]],c=[[0,"normal"],[2,"duda"],[3,"sorpresa"]],m=[[0,[1,0]]])],
  [C("DÍA 46",x=960,y=150,tam=130,hasta=1),G("Esh talu mirén,\nne lumi aské",960,330,l=2,hasta=3,px=120,cola=60,color="#ffe3ef")],detras="dossillones",cam=[1.05,960,540,1.5,760,560])
plano("pasillo", [("N","Está diciendo: «Que alguien le deje encendida la luz del pasillo a mi nieto. Le da miedo la oscuridad.»",1.2)],
  [A("leo",960,y=1010,e=0.62,p=[[0,"quieto"]],c=[[0,"triste"],[0.5,"feliz"]])],[],cam=[1.0,960,540,1.25,960,640])
plano("residencia", [("N","Lleva meses pidiendo lo mismo. Meses. Y nadie la entendía."),("N","A ti te daba miedo la oscuridad. Alguien te dejaba la luz encendida cada noche. Eso sí lo recuerdas."),("N","Nunca habías podido ver quién.")],
  [A("abuela",1180,y=900,gira=True,p=[[0,"sentado"]],c=[[0,"triste"]],m=[[0,[1,0]]]),A("leo",620,y=900,p=[[0,"sentado"],[1.5,"sentadoManos"]],c=[[0,"triste"],[1,"sorpresa"],[2,"llora"]],m=[[0,[1,0]]])],[],detras="dossillones",cam=[1.3,760,560,1.6,700,520])
plano("residencia", [("N","Le coges la mano, y le contestas en su idioma."),("leo","La luz está encendida, abuela.",0.9),("N","Y ella te mira, y sonríe, y se pone a hablar. Habla tres horas seguidas. Hacía meses que tenía cosas que contar.")],
  [A("abuela",1090,y=900,gira=True,p=[[0,"sentadoManos"],[2.3,"sentadoHabla"]],c=[[0,"duda"],[1,"sorpresa"],[1.7,"llorafeliz"],[2.4,"risa"]],m=[[0,[1,0]]]),A("leo",690,y=900,p=[[0,"sentadoManos"]],c=[[0,"triste"],[1,"llorafeliz"],[2,"risa"]],m=[[0,[1,0]]])],[],detras="dossillones",cam=[1.2,900,540,1.5,890,540])
# --- Final
plano("dormitorio", [("N","A la mañana siguiente suena el despertador, y le gritas que se calle."),("leo","¡Cállate!"),("N","En español. Se acabó. Quizá porque ya tenías el único que hacía falta."),("N","Los recuerdos no vuelven. Ni Marta, ni papá, ni ella.")],
  [A("leo",860,y=930,p=[[0,"susto"],[1,"senalar"],[2,"quieto"],[3,"hundido"]],c=[[0,"cansado"],[1,"enfado"],[2,"sorpresa"],[3,"triste"]],m=[[0,[1,0]],[2,[0,0]]],salta=1)],[dict(t="reloj",txt="7:00",x=420,y=300,hasta=2),G("¡Cállate!",1130,200,tam=80,px=-90,l=1,hasta=2)],golpe=1)
plano("salon", [("N","Así que abres el cuaderno por el principio y lo empiezas de nuevo."),("N","«Papá. Lo conocí hace tres semanas. Ronca.» «Marta. Tiene una grapadora. Es graciosísima.»"),("N","«Carmen. La conocí ayer. Es mi abuela.»",0.9),("dani","Y a mí me debes dos mil euros.")],
  [A("leo",960)],[dict(t="cuaderno",titulo="GENTE NUEVA",lineas=[dict(txt="Papá: lo conocí hace 3 semanas",l=1),dict(txt="Marta: tiene una grapadora",l=1.5),dict(txt="Carmen: la conocí ayer.",l=2),dict(txt="Es mi abuela.",l=2.5,color="#b85a86"),dict(txt="Dani: 2000 €  (sospechoso)",l=3.3,color="#2fae7a")])])
plano("residencia", [("N","¿Y tú? Si pudieras despertarte mañana hablando cualquier idioma, ¿cuál elegirías?"),("N","Y sobre todo: ¿en quién no pensarías antes de dormirte?")],
  [A("abuela",1090,y=900,gira=True,p=[[0,"sentadoHabla"],[1,"sentadoManos"]],c=[[0,"risa"],[1,"feliz"]],m=[[0,[1,0]]]),A("leo",690,y=900,p=[[0,"sentadoManos"]],c=[[0,"risa"],[1,"feliz"]],m=[[0,[1,0]],[1,[0,0]]])],[dict(t="negro",l=1.95,dur=3.5)],detras="dossillones",h="noche",cam=[1.45,890,540,1.05,960,540])
MUS = [("comedia", 0), ("emotiva", 13), ("comedia", 15), ("emotiva", 20), ("comedia", 28)]
for i, p in enumerate(P):
    p["musica"] = [m for m, k in MUS if i >= k][-1]
for p in P:
    for a in p["a"]:
        if "p" in a: a["p"] = [x for x in a["p"] if x[1] != "enfado_"]
# Tono de voz (etiquetas de ElevenLabs) y lo que se lee si no es lo que se ve; clave = principio de la frase
TONO = {"¡Urusai!": ("[shouting]", "うるさい！", "ja"), "¡Que no eran": ("[excited]",), "¡Leo, amigo!": ("[cheerful]",), "Tres años viniendo": ("[incredulous]",),
 "Oye, Leo": ("[casual]",), "Leo… me siento": ("[hurt]",), "Pero en tu cabeza": ("[serious]",), "A ver si lo": ("[skeptical]",), "Hablo doce": ("[excited]",),
 "Ha dicho que nuestro": ("[outraged]",), "No ha dicho amenaza": ("[calm]",), "¡Eh! ¡Quieto!": ("[panicked]",), "Soy papá": ("[sad]",), "El hombre se para": ("[softly]",),
 "Y te acuerdas de": ("[nostalgic]",), "No hay nadie": ("[softly]",), "No son idiomas": ("[excited]",), "Entonces es facilísimo": ("[cheerful]",), "Hola, soy Leo": ("[cheerful]",),
 "Leo, ve a ver": ("[worried]",), "Las otras treinta": ("[softly]",), "Esh talu mirén, ne…": ("[weak]",), "Nada.": ("[softly]",), "Escribes.": ("[softly]",), "Luego apagas": ("[softly]",),
 "Y por primera vez": ("[softly]",), "Esh talu mirén, ne lumi": ("[softly]",), "Y lo entiendes": ("[softly]",), "Está diciendo": ("[emotional]",), "Lleva meses": ("[emotional]",),
 "Nunca habías podido": ("[softly]",), "La luz está": ("[tender]",), "Y ella te mira": ("[warmly]",), "¡Cállate!": ("[shouting]",), "Los recuerdos no": ("[softly]",),
 "«Carmen.": ("[warmly]",), "Y a mí me debes": ("[deadpan]",)}
# Efectos por plano: [efecto, momento (número de frase), volumen, segundos]. Los globos, carteles, cuaderno y móvil suenan solos.
SON = {0: [["alarma", 0, .5, 2.4], ["golpe", .42, .9], ["impacto", 3, .5]], 1: [["impacto", 2, .7]], 4: [["calle", 0, .35, 30]], 5: [["plancha", 0, .3, 40]], 3: [["oficina", 0, .3, 30], ["risas", 1, .35, 3]],
 7: [["oficina", 0, .3, 40], ["frenazo", 5, .6]], 8: [["impacto", 2, .6]], 10: [["impacto_comico", 1, .4]], 11: [["murmullo", 1, .4, 40]], 12: [["aplausos", 1.6, .5, 8]], 13: [["puerta", 0, .6], ["frenazo", 2, .5]],
 14: [["parque", 0, .4, 22], ["bici", 1, .35, 7]], 15: [["ronquido", 1.35, .5, 2.5]], 16: [["impacto", 3, .6]], 18: [["super", 0, .4, 20]], 19: [["acierto", 1, .5]], 20: [["telefono", 0, .5, 2]],
 21: [["reloj_pared", 0, .3, 30]], 22: [["reloj_pared", 0, .3, 20]], 23: [["interruptor", 2, .8]], 24: [["reloj_pared", 0, .3, 30]], 25: [["interruptor", .15, .8]], 28: [["alarma", 0, .5, 2.6], ["golpe", 1, .9]], 30: [["interruptor", 1.97, .8]]}
for i, x in SON.items(): P[i]["s"] = x
usados = set()
for p in P:
    for x in p["n"]:
        for k, v in TONO.items():
            if x[1].startswith(k):
                usados.add(k); x += [0] * (3 - len(x)) + [dict(zip(("tono", "lee", "idioma"), v))]
assert usados == set(TONO), set(TONO) - usados
d = Path(__file__).parent
(d / "historia.json").write_text(json.dumps({"titulo": "¿Y si cada día hablaras un idioma nuevo… pero olvidaras a alguien?", "version": 3, "planos": P}, ensure_ascii=False, indent=0), encoding="utf-8")
txt = [x[1] for p in P for x in p["n"]]
print(len(P), "planos", len(txt), "frases", sum(map(len, txt)), "caracteres", sum(len(t.split()) for t in txt), "palabras")
