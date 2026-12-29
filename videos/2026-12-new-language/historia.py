#!/usr/bin/env python3
"""Episode 1. Run to regenerate historia.json. N = narrator, leo = Ollie (drawing key), dani = Danny, marta = Maya."""
import json
from pathlib import Path
P, MU = [], ["comedia"]
def plano(f, n, a=(), o=(), **k): P.append(dict(f=f, n=n, a=list(a), o=list(o), musica=MU[0], **k))
def L(q, txt, tono=None, pausa=0, **d):   # frase: quién, texto, tono de ElevenLabs, pausa después; lee=/idioma= si no es lo escrito
    if tono: d["tono"] = f"[{tono}]"
    return [q, txt, pausa, d] if d else [q, txt, pausa]
def N(txt, tono=None, pausa=0, **d): return L("N", txt, tono, pausa, **d)
def A(q, x, **k): return dict(q=q, x=x, **k)
def G(txt, x, y, **k): return dict(t="globo", txt=txt, x=x, y=y, **k)
def C(txt, **k): return dict(t="cartel", txt=txt, **k)
def M(i, o, **k): return dict(t="marcador", idiomas=i, olvidados=o, **k)

# --- Hook
plano("dormitorio", [N("Your alarm goes off. You slap it, and you yell at it to shut up."), L("leo","Urusai!","shouting",lee="うるさい！",idioma="ja"), N("That's Japanese."), N("You don't speak Japanese.")],
  [A("leo",860,y=930,p=[[0,"susto"],[1,"senalar"],[2,"quieto"],[3,"cabeza"]],c=[[0,"cansado"],[1,"enfado"],[2,"duda"],[3,"panico"]],m=[[0,[1,0]],[2,[0,0]]],salta=1)],
  [dict(t="reloj",txt="7:00",x=420,y=300,hasta=2),G("うるさい！",1130,200,raro=True,tam=80,px=-90,l=1,hasta=3)],golpe=1,cam=[1.05,960,540,1.32,900,470],s=[["alarma",0,.5,2.4],["golpe",.42,.9],["impacto",3,.5]])
plano("vacio", [N("Starting today, every single morning, you're going to wake up fluent in a new language. Perfect grammar. Perfect accent."), N("But every language that moves in kicks something out of your head."), N("And it's not the multiplication tables. It's a person.")],
  [A("leo",960,y=960,e=1.05,p=[[0,"jarras"],[1,"pensar"],[2,"susto"]],c=[[0,"listo"],[1,"duda"],[2,"panico"]])],
  [G("Hola",420,300,l=0.2,hasta=1,cola=60),G("こんにちは",1500,280,raro=True,l=0.4,hasta=1,cola=-90),G("مرحبا",380,600,raro=True,l=0.55,hasta=1,cola=90),G("Bonjour",1520,600,l=0.7,hasta=1,cola=-90),C("+1 LANGUAGE",x=470,y=330,tam=104,l=1),C("-1 PERSON",x=1440,y=330,tam=110,color="#ff6b5e",rot=3,l=2)],golpe=2,s=[["impacto",2,.7]])
# --- Day 1
plano("dormitorio", [N("You don't know that yet, though. It's day one, and you're having a great time."), N("You put on an anime with no subtitles, and find out the translators have been lying to you for years."), L("leo","They weren't rivals! They were cousins!","excited")],
  [A("leo",820,y=930,p=[[0,"arriba"],[1,"movil"],[2,"senalar"]],c=[[0,"risa"],[1,"sorpresa"],[2,"enfado"]],obj="movil",salta=0.3)],[C("DAY 1",x=420,y=170,hasta=1),M(1,"?",l=1)],cam=[1.02,960,540,1.15,860,520])
plano("oficina", [N("At work, you spend ten minutes on the phone with the client from Osaka, laughing about your boss."), N("Your boss is laughing too. He has no idea why.")],
  [A("leo",640,y=940,obj="movil",p=[[0,"hablar"],[1,"jarras"]],c=[[0,"risa"],[1,"listo"]],m=[[0,[1,0]]]),A("jefe",1330,y=940,gira=True,p=[[0,"quieto"],[1,"jarras"]],c=[[0,"duda"],[1,"risa"]])],[M(1,"?")],s=[["oficina",0,.3,30],["risas",1,.35,3]])
# --- Day 2
plano("calle", [N("Day two. Arabic."), N("You go out for a kebab, and the owner greets you like he's known you your whole life.")],
  [A("leo",900,y=915,camina=1,c=[[0,"feliz"]],m=[[0,[1,0]]])],[C("DAY 2",x=420,y=190,hasta=1),M(2,"?",l=1)],mueve=1,s=[["calle",0,.35,30]])
plano("kebab", [L("samir","Ollie, my friend! The usual?","cheerful"), N("You have never seen this man before."), N("You answer him in Arabic, to be polite, and he almost drops the knife."), L("samir","Three years you come here. Three years! And only now you tell me you speak Arabic?","incredulous"), N("Three years, he says. Poor guy. He must be thinking of someone else.")],
  [A("samir",1330,y=900,gira=True,p=[[0,"arriba"],[1,"jarras"],[2,"susto"],[3,"hablar"],[4,"quieto"]],c=[[0,"feliz"],[1,"feliz"],[2,"sorpresa"],[3,"sorpresa"],[4,"duda"]],salta=2.6),A("leo",620,y=960,p=[[0,"quieto"],[2,"hablar"],[3,"quieto"],[4,"jarras"]],c=[[0,"sorpresa"],[1,"duda"],[2,"feliz"],[4,"listo"]],m=[[0,[1,0]]])],
  [G("شكراً يا صديقي",660,315,tam=66,raro=True,l=2,hasta=2.7),M(2,"?")],frente="mostrador",cam=[1.02,960,540,1.14,1000,560],s=[["plancha",0,.3,40]])
# --- Streak
plano("vacio", [N("Day three, Finnish. Day four, Portuguese. Day five, Irish, which makes you weirdly emotional, and you can't explain why.")],
  [A("leo",960,y=970,e=1.05,p=[[0,"jarras"],[0.33,"arriba"],[0.6,"hablar"]],c=[[0,"feliz"],[0.33,"risa"],[0.6,"llorafeliz"]],salta=0.6)],
  [G("Hyvää huomenta",420,330,hasta=0.25,cola=90),G("Bom dia!",1480,330,l=0.25,hasta=0.45,cola=-90),G("Dia dhuit!",430,330,l=0.45,cola=90),M(5,"?")],colores=["#0f4c5c","#2fae9a"])
plano("oficina", [N("The trouble starts with the coffee."), L("marta","Hey, Ollie, have you seen my stapler?","casual"), N("She's nice. She has red hair. And you have absolutely no idea who she is."), L("leo","Sorry, are you new here?"), N("She laughs. Then she sees your face, and she stops laughing."), L("marta","Ollie… I've been sitting next to you for four years.","hurt")],
  [A("leo",660,y=940,obj="cafe",p=[[0,"pensar"],[1,"quieto"],[3,"hablar"],[4,"quieto"],[5,"susto"]],c=[[0,"feliz"],[1,"normal"],[2,"duda"],[3,"feliz"],[4,"duda"],[5,"panico"]],m=[[0,[0,0]],[1,[1,0]]]),A("marta",1290,y=940,de=2050,gira=True,p=[[0,"quieto"],[1,"hablar"],[2,"jarras"],[4,"quieto"],[5,"hundido"]],c=[[0,"feliz"],[3.7,"risa"],[4.5,"duda"],[5,"triste"]])],
  [C("?",x=1290,y=130,tam=150,l=2,hasta=3,rot=8)],cam=[1.02,960,540,1.24,980,480],golpe=5,s=[["oficina",0,.3,40],["frenazo",5,.6]])
plano("oficina", [N("You open your photos. There she is. With you at the beach. With you at her wedding. With you, dressed as a shrimp."), N("You remember all of it. The beach. The wedding. The shrimp."), N("But in your head, there's nobody standing next to you.","serious")],
  [A("leo",960,y=960)],[dict(t="movil",titulo="Photos",con="marta",borradas=[],hasta=2),dict(t="movil",titulo="Photos",con="marta",borradas=[0,1,2,3,4,5],l=2)],golpe=2,s=[["impacto",2,.6]])
# --- Notebook
plano("salon", [N("That night you buy a notebook, and write down everyone who matters, just in case."), N("Mom. Dad. Grandma Rose. And Danny, your best friend, who you owe twenty dollars."), N("Danny finds the notebook, and adds a zero.")],
  [A("leo",960)],[dict(t="cuaderno",titulo="DO NOT FORGET",lineas=[dict(txt="Mom: can't sing. Never tell her",l=1),dict(txt="Dad: snores. Taught me to bike",l=1.15),dict(txt="Grandma Rose: care home, room 12",l=1.3),dict(txt="Danny: I owe him $20",l=1.55),dict(txt="($200. Signed: Danny)",l=2.4,color="#2fae7a")])],h="noche")
plano("salon", [L("dani","Let me get this straight. You speak Swahili, but you don't know who your dentist is?","skeptical"), L("leo","I speak twelve languages, Danny. Twelve!","excited"), L("dani","And how do you say, \"you have a problem\", in all twelve?"), N("You tell him, in all twelve. It sounds great in every single one.")],
  [A("dani",1330,y=940,gira=True,p=[[0,"hablar"],[1,"jarras"],[2,"hablar"],[3,"cabeza"]],c=[[0,"duda"],[1,"listo"],[2,"enfado"],[3,"triste"]]),A("leo",650,y=940,p=[[0,"quieto"],[1,"arriba"],[2,"quieto"],[3,"hablar"]],c=[[0,"duda"],[1,"risa"],[2,"duda"],[3,"listo"]],m=[[0,[1,0]]],salta=1.5)],[C("DAY 12",x=960,y=170,hasta=1),M(12,12,l=1)],h="noche",s=[["impacto_comico",3.8,.4]])
# --- Birthday
plano("salon", [N("Day sixteen. You come home, the lights snap on, and seven strangers scream at you."), L("leo","Take the TV! Just take it!","panicked"), L("dani","Ollie. It's a surprise party."), L("leo","Oh! For who?","whispering"), L("dani","For you, man. It's your birthday.","sad")],
  [A("leo",420,y=950,p=[[0,"quieto"],[0.6,"susto"],[1,"arriba"],[2,"quieto"],[3,"hablar"],[4,"hundido"]],c=[[0,"normal"],[0.6,"panico"],[2,"duda"],[3,"feliz"],[4,"triste"]],m=[[0,[1,0]]],salta=0.6),A("dani",790,y=960,gira=True,l=1.8,p=[[0,"quieto"],[2,"hablar"],[3,"cabeza"],[4,"quieto"]],c=[[0,"duda"],[4,"triste"]])],
  [dict(t="gente",n=7,caras=["risa","feliz","risa"],atras=True,l=0.55),C("SURPRISE!",x=1180,y=230,tam=150,l=0.6,hasta=1.9),C("DAY 16",x=420,y=190,hasta=0.55),M(16,16,l=2)],h="noche",golpe=0.6,s=[["fiesta",.58,.6,2.5],["frenazo",2,.5]])
plano("salon", [N("They sing to you. Seven people who know your middle name, your worst haircut, and what you're allergic to."), N("You blow out the candles and thank each of them in a different language. They think it's a bit.")],
  [A("leo",420,y=950,p=[[0,"quieto"],[1,"hablar"]],c=[[0,"triste"],[1,"feliz"],[1.8,"triste"]],m=[[0,[1,0]]]),A("dani",790,y=960,gira=True,p=[[0,"jarras"]],c=[[0,"feliz"],[1,"duda"]])],
  [dict(t="gente",n=7,caras=["risa","feliz","risa"],atras=True),M(16,16)],h="noche",cam=[1.02,960,540,1.3,560,540])
# --- Fame
plano("cumbre", [N("And then the world finds out."), N("Day twenty. Two countries have spent a week on the edge of a trade war, because of a cheese."), L("delegado","He said our cheese is a threat!","outraged"), N("You raise your hand.")],
  [A("delegado",560,y=850,p=[[0,"jarras"],[2,"senalar"]],c=[[0,"enfado"]],m=[[0,[1,0]]],obj="queso"),A("delegada",1390,y=850,gira=True,p=[[0,"jarras"],[2,"susto"]],c=[[0,"enfado"],[2,"sorpresa"]]),A("leo",975,y=860,e=0.92,p=[[0,"quieto"],[3,"senalar"]],c=[[0,"normal"],[2,"duda"],[3,"listo"]])],[C("DAY 20",x=960,y=190,l=1,hasta=2),M(20,20,l=2)],frente="mesa",s=[["murmullo",1,.4,40]])
plano("cumbre", [L("leo","She didn't say threat. She said it's to die for. It's a compliment.","calm"), N("Silence. Somebody tries the cheese. They hug."), N("They offer you a million dollars a year. You're on every news channel. You're the most important person in the room."), N("And you don't recognize a single person clapping for you.","serious")],
  [A("delegado",700,y=850,p=[[0,"quieto"],[1.6,"abrazo"]],c=[[0,"sorpresa"],[1.6,"llorafeliz"]],m=[[0,[1,0]]]),A("delegada",1220,y=850,gira=True,p=[[0,"quieto"],[1.6,"abrazo"]],c=[[0,"sorpresa"],[1.6,"llorafeliz"]]),A("leo",960,y=868,e=0.92,p=[[0,"hablar"],[1,"quieto"],[2,"arriba"],[3,"quieto"]],c=[[0,"listo"],[1,"feliz"],[2,"risa"],[3,"triste"]])],[M(20,20),C("$1,000,000",y=210,l=2,hasta=3)],frente="mesa",cam=[1.02,960,540,1.3,960,520],s=[["aplausos",1.6,.5,8]])
# --- Dad
MU[0] = "emotiva"
plano("salon", [N("Day twenty-three. There's a man in your living room."), N("Bald, mustache, holding keys to your house. He opens his arms and walks towards you."), L("leo","Hey! Stop! Who are you? I'm calling the police!","panicked"), N("The man stops. He looks at the notebook in your hand. And very slowly, he lowers his arms.","softly"), L("padre","It's Dad, son.","sad",1.0)],
  [A("padre",1310,y=930,gira=True,de=1600,dur=3,p=[[0,"quieto"],[1.5,"abrazo"],[3.4,"hundido"]],c=[[0,"feliz"],[2,"sorpresa"],[3,"triste"],[4,"llora"]]),A("leo",560,y=930,obj="cuaderno",p=[[0,"quieto"],[2,"susto"],[3,"quieto"],[4,"hundido"]],c=[[0,"sorpresa"],[1,"panico"],[3,"duda"],[4,"llora"]],m=[[0,[1,0]],[4.5,[0,1]]])],[M(23,23,hasta=2)],golpe=2,h="tarde",cam=[1,960,540,1.25,1000,500],s=[["puerta",0,.6],["frenazo",2,.5]])
plano("parque", [N("You read the page. \"Dad. Snores. Taught me to ride a bike.\""), N("And you remember that afternoon. The park, the red bike, a hand on your back that wouldn't let go.","nostalgic"), N("You turn your head to see who it is."), N("There's nobody there.","softly",1.1)],
  [A("padre",760,y=915,e=0.95,p=[[0,"abrazo"]],c=[[0,"feliz"]],op=0.45,gris=1,l=1,hasta=2),A("leo",980,y=880,e=0.72,p=[[0,"bici"]],c=[[0,"feliz"],[1,"risa"],[2,"duda"],[3,"llora"]],m=[[0,[1,0]],[2,[-1.3,0]]])],[dict(t="bici",x=960,y=905,atras=True)],filtro="sepia(.35) saturate(1.1)",cam=[1.05,960,560,1.4,960,640],s=[["parque",0,.4,22],["bici",1,.35,7]])
plano("salon", [N("Your dad stays that night. He sits down across from you, and says you can ask him anything."), L("leo","Did I fall? Off the bike?","softly"), L("padre","Eleven times. You got up twelve.","warmly",0.5), N("You write that down too.","softly")],
  [A("padre",1290,y=930,gira=True,p=[[0,"quieto"],[2,"hablar"],[3,"quieto"]],c=[[0,"triste"],[2,"feliz"],[3,"llorafeliz"]]),A("leo",640,y=930,obj="boli",p=[[0,"hundido"],[1,"hablar"],[3,"escribir"]],c=[[0,"triste"],[1,"duda"],[2,"sorpresa"],[3,"llorafeliz"]],m=[[0,[1,0]],[3,[0,1]]])],[],h="noche",cam=[1.05,960,540,1.25,960,520])
# --- The plan
MU[0] = "comedia"
plano("dormitorio", [N("Solution number one: never sleep again."), N("You last sixty-one hours. You wake up on the floor, speaking Hungarian.")],
  [A("leo",860,y=930,obj="cafe",p=[[0,"susto"],[1,"hundido"]],c=[[0,"panico"],[0.5,"cansado"]],hasta=1.35),A("leo",1190,y=850,rota=-88,l=1.35,c=[[0,"dormido"],[1.8,"sorpresa"]])],[dict(t="reloj",txt="61:00",x=1420,y=300),dict(t="zzz",x=640,y=700,l=1.35,hasta=1.8)],h="noche",cam=[1.05,960,540,1.25,860,560],s=[["ronquido",1.35,.5,2.5]])
plano("dormitorio", [N("Solution number two: figure out the trick."), N("You go through the list with your dad. Japanese showed up when you forgot Kenji, your karate teacher."), N("Finnish came with Maya, who spent a year in Helsinki. Irish, with Pat, the fish guy, who's from Galway."), L("leo","They're not random languages. They're theirs!","excited")],
  [A("leo",960)],[dict(t="cuaderno",titulo="THE TRICK",lineas=[dict(txt="Japanese  =  Kenji",l=1.4,tacha=1.75),dict(txt="Arabic  =  Samir",l=1.75,tacha=1.95),dict(txt="Finnish  =  Maya",l=2,tacha=2.4),dict(txt="Irish  =  Pat",l=2.55,tacha=2.9),dict(txt="IT TAKES THE PERSON!!",l=3,color="#e8453c")])],golpe=3,s=[["impacto",3,.6]])
plano("salon", [N("And it's always the last person you think about before you fall asleep."), L("dani","Then it's easy. Just think about somebody you don't care about.","cheerful"), N("It's the best idea Danny has ever had. There is no second place.")],
  [A("dani",1300,y=940,gira=True,p=[[0,"pensar"],[1,"senalar"],[2,"jarras"]],c=[[0,"duda"],[1,"listo"],[2,"risa"]],salta=1),A("leo",640,y=940,p=[[0,"pensar"],[2,"arriba"]],c=[[0,"duda"],[1,"sorpresa"],[2,"risa"]],m=[[0,[1,0]]])],[],h="noche")
plano("super", [N("So you go to the supermarket, and introduce yourself to everyone."), L("leo","Hi, I'm Ollie! Where are you from? Perfect. I'm going to forget you tonight.","cheerful")],
  [A("leo",480,y=950,p=[[0,"arriba"],[1,"hablar"]],c=[[0,"feliz"],[1,"risa"]],m=[[0,[1,0]]])],[dict(t="gente",n=8,atras=True)],s=[["super",0,.4,20]])
plano("dormitorio", [N("The first night, Danny sits next to your bed to make sure you do it right."), L("dani","Who are you thinking about?","whispering"), L("leo","Gary. From the gas company.","whispering"), L("dani","Good. Keep thinking about Gary. Do not think about your mom.","whispering"), L("leo","…Why would you say that?","panicked")],
  [A("leo",620,y=930,p=[[0,"quieto"],[2,"pensar"],[4,"cabeza"]],c=[[0,"cansado"],[2,"listo"],[3,"duda"],[4,"panico"]],m=[[0,[1,0]]],salta=4),A("dani",1260,y=930,gira=True,p=[[0,"jarras"],[1,"hablar"],[2,"quieto"],[3,"senalar"],[4,"susto"]],c=[[0,"listo"],[1,"duda"],[2,"feliz"],[3,"listo"],[4,"sorpresa"]])],
  [],h="noche",cam=[1.05,960,540,1.25,940,480],s=[["reloj_pared",0,.3,20]])
plano("dormitorio", [N("You don't fall asleep until five in the morning. You wake up speaking Romanian. Gary's family is from Bucharest."), N("Gary will never know how close he came to being your mother.")],
  [A("leo",900,y=930,p=[[0,"hundido"],[0.5,"arriba"],[1,"jarras"]],c=[[0,"cansado"],[0.5,"risa"],[1,"listo"]],salta=0.5)],[dict(t="reloj",txt="5:04",x=420,y=300,hasta=0.45),C("ROMANIAN!",x=1400,y=200,tam=120,l=0.5,hasta=1)],s=[["acierto",.5,.5],["impacto_comico",1.95,.4]])
plano("calle", [N("After that, it's a system. A tourist who asks you for directions: Korean. Your ex: you don't even notice."), N("Three perfect weeks. Forty-five languages, and you haven't lost a single person you love.")],
  [A("leo",900,y=915,camina=1,c=[[0,"listo"],[1,"risa"]],m=[[0,[1,0]]])],[C("KOREAN!",x=1420,y=190,tam=100,l=0.45,hasta=0.7),C("DAY 45",x=420,y=190,l=1),M(45,45,l=1)],mueve=1,s=[["calle",0,.35,30],["acierto",1,.5]])
# --- Grandma
MU[0] = "emotiva"
plano("salon", [N("Until your mom calls."), L("madre","Ollie, go see Grandma Rose. She's started talking strangely, and nobody can understand her.","worried")],
  [A("leo",900,y=940,obj="movil",p=[[0,"movil"]],c=[[0,"feliz"],[1,"sorpresa"],[1.6,"triste"]])],[],h="tarde",cam=[1.05,960,540,1.35,900,480],s=[["telefono",0,.5,2]])
plano("residencia", [N("Your grandma was born in a village lost in the mountains, with a language only forty people spoke."), N("The other thirty-nine are gone.","softly"), N("Now she's ninety-two, and everything else has slowly been erased. English. Names. You."), L("abuela","Esh talu mirén, ne… ne lumi aské.","weak",idioma="es"), N("She repeats the same sentence all day long. The doctors say it doesn't mean anything.")],
  [A("abuela",1130,y=900,gira=True,p=[[0,"sentado"],[3,"sentadoHabla"],[4,"sentado"]],c=[[0,"normal"],[2,"triste"],[3,"duda"],[4,"triste"]],m=[[0,[0,0]],[3,[1,0]]]),A("leo",560,y=950,l=1.5,p=[[0,"quieto"],[3,"pensar"],[4,"hundido"]],c=[[0,"normal"],[2,"triste"],[3,"duda"],[4,"triste"]],m=[[0,[1,0]]])],
  [G("Esh talu mirén…",960,210,l=3,hasta=4,px=70,cola=40,color="#ffe3ef")],detras="sillon",h="tarde",cam=[1,960,540,1.2,960,560],s=[["reloj_pared",0,.3,30]])
plano("residencia", [N("You speak forty-five languages. You try all forty-five."), N("Nothing.","softly"), N("There's only one way to learn hers.")],
  [A("abuela",1130,y=900,gira=True,p=[[0,"sentado"]],c=[[0,"triste"]]),A("leo",620,y=950,p=[[0,"hablar"],[1,"hundido"],[2,"cabeza"]],c=[[0,"feliz"],[0.6,"duda"],[1,"triste"],[2,"llora"]],m=[[0,[1,0]]])],[],detras="sillon",h="tarde",cam=[1.15,900,540,1.45,700,460],s=[["reloj_pared",0,.3,20]])
plano("dormitorio", [N("That night you sit on your bed, and open the notebook to a blank page."), N("You write: \"Tomorrow, go to the care home. Room twelve. There will be a lady there. You won't know her. Listen to her.\"","softly"), N("Then you turn off the light.","softly"), N("And for the first time in weeks, you think about someone you love.","softly",0.6)],
  [A("leo",820,y=930,obj="boli",p=[[0,"escribir"],[2,"hundido"]],c=[[0,"triste"],[2,"llora"],[3,"llorafeliz"]])],
  [dict(t="cuaderno",titulo="TOMORROW",l=1,hasta=2,lineas=[dict(txt="Go to the care home. Room 12.",l=1.1),dict(txt="There will be a lady there.",l=1.45),dict(txt="You won't know her.",l=1.68),dict(txt="Listen to her.",l=1.85,color="#e8453c")]),dict(t="negro",op=0.55,l=2)],h="noche",cam=[1.05,960,540,1.4,820,480],s=[["interruptor",2,.8]])
# --- Climax
plano("residencia", [N("Day forty-six. Room twelve."), N("There's a lady in an armchair. You've never seen her before, but the notebook says to listen. So you sit down."), L("abuela","Esh talu mirén, ne lumi aské.","softly",idioma="es"), N("And you understand.","softly",0.9)],
  [A("abuela",1180,y=900,gira=True,p=[[0,"sentado"],[2,"sentadoHabla"]],c=[[0,"triste"],[2,"duda"]],m=[[0,[1,0]]]),A("leo",620,y=900,p=[[0,"sentado"]],c=[[0,"normal"],[2,"duda"],[3,"sorpresa"]],m=[[0,[1,0]]])],
  [C("DAY 46",x=960,y=150,tam=130,hasta=1),G("Esh talu mirén,\nne lumi aské",960,330,l=2,hasta=3,px=120,cola=60,color="#ffe3ef")],detras="dossillones",cam=[1.05,960,540,1.5,760,560],s=[["reloj_pared",0,.3,30]])
plano("pasillo", [N("She's saying: \"Somebody leave the hallway light on for my grandson. He's afraid of the dark.\"","emotional",1.2)],
  [A("leo",960,y=1010,e=0.62,p=[[0,"quieto"]],c=[[0,"triste"],[0.5,"feliz"]])],[],cam=[1.0,960,540,1.25,960,640],s=[["interruptor",.3,.8]])
plano("residencia", [N("She's been asking for the same thing for months. Months. And nobody understood her.","emotional"), N("You were afraid of the dark. Somebody left the light on for you, every single night. That, you remember."), N("You just never could see who.","softly",0.4)],
  [A("abuela",1180,y=900,gira=True,p=[[0,"sentado"]],c=[[0,"triste"]],m=[[0,[1,0]]]),A("leo",620,y=900,p=[[0,"sentado"],[1.5,"sentadoManos"]],c=[[0,"triste"],[1,"sorpresa"],[2,"llora"]],m=[[0,[1,0]]])],[],detras="dossillones",cam=[1.3,760,560,1.6,700,520])
plano("residencia", [N("You take her hand, and you answer her in her own language."), L("leo","The light is on, Grandma.","tender",0.9), N("And she looks at you, and she smiles, and she starts to talk. She talks for three hours straight. She'd been saving it up for months.","warmly")],
  [A("abuela",1090,y=900,gira=True,p=[[0,"sentadoManos"],[2.3,"sentadoHabla"]],c=[[0,"duda"],[1,"sorpresa"],[1.7,"llorafeliz"],[2.4,"risa"]],m=[[0,[1,0]]]),A("leo",690,y=900,p=[[0,"sentadoManos"]],c=[[0,"triste"],[1,"llorafeliz"],[2,"risa"]],m=[[0,[1,0]]])],[],detras="dossillones",cam=[1.2,900,540,1.5,890,540])
# --- Ending
MU[0] = "comedia"
plano("dormitorio", [N("The next morning your alarm goes off, and you yell at it to shut up."), L("leo","Shut up!","shouting"), N("In English. It's over. Maybe because you finally had the only one you needed."), N("The memories don't come back. Not Maya. Not your dad. Not her.","softly")],
  [A("leo",860,y=930,p=[[0,"susto"],[1,"senalar"],[2,"quieto"],[3,"hundido"]],c=[[0,"cansado"],[1,"enfado"],[2,"sorpresa"],[3,"triste"]],m=[[0,[1,0]],[2,[0,0]]],salta=1)],[dict(t="reloj",txt="7:00",x=420,y=300,hasta=2),G("Shut up!",1130,200,tam=80,px=-90,l=1,hasta=2)],golpe=1,s=[["alarma",0,.5,2.6],["golpe",1,.9]])
plano("oficina", [N("So you go to work, and walk up to the desk next to yours."), L("leo","Hi. I'm Ollie. I think that's your stapler."), L("marta","Hi, Ollie. I'm Maya.","warmly"), L("leo","I speak Finnish now, by the way."), L("marta","Minäkin.","playful",idioma="fi"), N("It means \"me too\". And you didn't need anybody to translate it.","warmly")],
  [A("leo",660,y=940,p=[[0,"quieto"],[1,"hablar"],[2,"quieto"],[3,"jarras"],[5,"arriba"]],c=[[0,"normal"],[1,"feliz"],[3,"listo"],[4,"sorpresa"],[5,"risa"]],m=[[0,[1,0]]]),A("marta",1270,y=940,gira=True,p=[[0,"quieto"],[2,"hablar"],[3,"quieto"],[4,"jarras"]],c=[[0,"triste"],[1,"sorpresa"],[2,"llorafeliz"],[3,"feliz"],[4,"risa"]])],
  [G("Minäkin!",1240,250,l=4,hasta=5,px=30,cola=40)],cam=[1.02,960,540,1.2,970,490],s=[["oficina",0,.3,40]])
plano("salon", [N("That night, you open the notebook to the first page, and you start over."), N("\"Dad. Met him three weeks ago. Snores.\" \"Maya. Owns a stapler. Hilarious.\""), N("\"Rose. Met her yesterday. She's my grandma.\"","warmly",0.9), L("dani","And you owe me two thousand dollars.","deadpan")],
  [A("leo",960)],[dict(t="cuaderno",titulo="NEW PEOPLE",lineas=[dict(txt="Dad: met him 3 weeks ago",l=1),dict(txt="Maya: owns a stapler",l=1.55),dict(txt="Rose: met her yesterday.",l=2),dict(txt="She's my grandma.",l=2.55,color="#b85a86"),dict(txt="Danny: $2,000  (suspicious)",l=3.3,color="#2fae7a")])],h="noche")
MU[0] = "emotiva"
plano("residencia", [N("What about you? If you could wake up tomorrow speaking any language in the world, which one would you pick?"), N("And, more importantly: who would you try not to think about?")],
  [A("abuela",1090,y=900,gira=True,p=[[0,"sentadoHabla"],[1,"sentadoManos"]],c=[[0,"risa"],[1,"feliz"]],m=[[0,[1,0]]]),A("leo",690,y=900,p=[[0,"sentadoManos"]],c=[[0,"risa"],[1,"feliz"]],m=[[0,[1,0]],[1,[0,0]]])],[dict(t="negro",l=1.95,dur=3.5)],detras="dossillones",h="noche",cam=[1.45,890,540,1.05,960,540],s=[["interruptor",1.97,.8]])

VOCES = {"N": "VCgLBmBjldJmfphyB8sZ", "leo": "yl2ZDV1MzN4HbQJbMihG", "dani": "6OzrBCQf8cjERkYgzSg8", "padre": "pCL8Ua4MoAGISUaDmw69", "marta": "WtA85syCrJwasGeHGH2p",
         "samir": "q0IMILNRPxOgtBTS4taI", "delegado": "1riC9LCgsmhq4ZULTvAz", "abuela": "5u41aNhyCU6hXOcjPPv0", "madre": "A0g6t0RQc9zkMPsGNEIG"}
if __name__ == "__main__":
    (Path(__file__).parent / "historia.json").write_text(json.dumps({"titulo": "What If You Learned a New Language Every Night, But Forgot Someone You Love?", "version": 1, "idioma": "en", "voces": VOCES, "planos": P}, ensure_ascii=False, indent=0), encoding="utf-8")
    txt = [x[1] for p in P for x in p["n"]]
    print(len(P), "planos", len(txt), "frases", sum(map(len, txt)), "caracteres", sum(len(t.split()) for t in txt), "palabras")
