# 오라 157종 문양 (64px). 이름 -> 문양 함수, 색은 게임과 같은 색상환(index*137.5)에서 가져온다
import re, math, colorsys, json
from pixkit import *
src=open("../main.js",encoding="utf8").read()
names=re.findall(r'"([^"]+)"',src[src.index("const auraNames"):src.index("];")])
P=lambda c,pts,R,v,v2=None:c.poly(pts,R,v,v2)
def drop(c,x,y,r,R): 
    c.poly([(x,y-r*2.1),(x+r*.86,y-r*.5),(x-r*.86,y-r*.5)],R,.75); c.ball(x,y,r,R)
def stone(c,k): c.glow(32,36,26,c.A); n=[(30,38,17)],[(26,40,14),(42,43,10)],[(24,42,12),(40,38,14),(32,26,8)]; [c.ball(x,y,r,c.A,lambda a,b,z:.16*W(a*6+k,b*6),bounce=c.B) for x,y,r in n[k%3]]; c.ring(32,52,24,5,0,.8,c.B,0,.35); c.spark(18+k*3,18,2)
def dust(c,k):
    c.glow(32,32,30,c.A); r=random.Random(k*7+3)
    for i in range(26):
        a=i*.62; d=4+i*.95; c.ball(32+math.cos(a)*d,32+math.sin(a)*d*.7,max(1,4.2-i*.13),c.A if i%3 else c.B,bounce=c.A)
def leaf(c,k):
    c.glow(32,32,29,c.A)
    for a,L,R in((-1.1+k*.1,30,c.A),(.35+k*.1,22,c.B)):
        x,y=24,48; f=lambda u,v:(x+math.cos(a)*u-math.sin(a)*v,y+math.sin(a)*u+math.cos(a)*v)
        P(c,[f(0,0),f(L*.35,-8),f(L*.75,-7),f(L,0)],R,.85,.6); P(c,[f(0,0),f(L*.35,8),f(L*.75,7),f(L,0)],R,.55,.35); c.curve([f(-5,0),f(L*.5,1),f(L-3,0)],.9,.5,R,.2,.3)
    c.spark(48,18,3); c.dust(k,7)
def wind(c,k):
    c.glow(32,32,29,c.A)
    for i,(y,w) in enumerate(((20,20),(31,26),(43,18))): c.curve([(32-w,y+3),(32,y-7+k%3),(32+w*.9,y+2),(32+w,y-11),(32+w*.45,y-8)],1,3.2 if i==1 else 2.4,(c.A,c.B,c.A)[i],.5,.95)
    c.dust(k+4,12,12,28)
def flame(c,k):
    c.glow(32,36,30,c.G)
    for dx,h,w,R,v in((-9,28,8,c.A,.4),(9,30,8,c.A,.34),(0,46,14,c.A,.55),(-1,33,10,c.G,.7),(0,20,6,c.G,1)):
        x=32+dx; P(c,[(x,54-h),(x+w*.45,54-h*.62),(x+w,54-h*.3),(x+w*.7,55),(x-w*.7,55),(x-w,54-h*.34),(x-w*.35,54-h*.6)],R,v+.2,v-.1)
    for i in range(6): c.put(15+i*7,8+(i*k*5+i*7)%18,c.G[5])
def water(c,k): c.glow(32,34,28,c.A); drop(c,30,38,14,c.A); drop(c,48,24,5,c.B); drop(c,15,24,4,c.B); c.ring(32,54,20,4,0,.9,c.B,0,.6); c.curve([(22,38),(22,46),(30,48)],1,.5,c.A,.95,.8)
def mist(c,k):
    c.glow(32,32,30,c.B)
    for x,y,r in((20,36,9),(32,30,13),(45,36,9),(28,40,8),(38,41,8)): c.ball(x,y,r,c.A,amb=.34,bounce=c.A)
    for y,w in((50,20),(55,13)): c.curve([(32-w,y),(32,y+3),(32+w,y)],1.4,1.4,c.B,.6,.3)
    c.spark(46,16,3)
def flower(c,k):
    c.glow(32,30,30,c.A); c.curve([(32,34),(34,48),(30,60)],1.6,1.2,ramp_(130),.5,.3); n=5+k%3
    for i in range(n):
        a=i*6.283/n-1.57; c.ball(32+math.cos(a)*12,27+math.sin(a)*12,7.5,c.A,bounce=c.B)
    c.ball(32,27,6,c.G,amb=.3); c.ball(44,50,4,ramp_(130)); c.dust(k,7)
def crystal(c,k): i1(c)
def gem(c,k):
    c.glow(32,34,30,c.A); t=(17,24,40,47); 
    P(c,[(32,57),(10,27),(22,27)],c.A,.62,.5); P(c,[(32,57),(22,27),(42,27)],c.A,.5,.3); P(c,[(32,57),(42,27),(54,27)],c.A,.3,.12); P(c,[(10,27),(19,14),(22,27)],c.A,.9); P(c,[(19,14),(32,14),(22,27)],c.A,.74); P(c,[(32,14),(22,27),(42,27)],c.A,1.0,.85); P(c,[(32,14),(45,14),(42,27)],c.A,.55); P(c,[(45,14),(54,27),(42,27)],c.A,.4); c.spark(20,17,5); c.spark(50,44,2); c.dust(k,5)
def metal(c,k):
    c.glow(32,36,29,c.A)
    for x,y in((20,46),(44,46),(32,31)): P(c,[(x-7,y-5),(x+7,y-5),(x+11,y+6),(x-11,y+6)],c.A,.6,.38); P(c,[(x-7,y-5),(x-4,y-9),(x+10,y-9),(x+7,y-5)],c.A,1); P(c,[(x+7,y-5),(x+10,y-9),(x+14,y+2),(x+11,y+6)],c.A,.22)
    c.spark(27,20,5,c.G); c.spark(52,34,2)
def comet(c,k): i2(c)
def nebula(c,k): i5(c)
def star(c,k): (i0 if k%2 else i6)(c)
def sun(c,k): i6(c)
def moon(c,k): i3(c)
def planet(c,k): (i4 if k%2 else i17)(c)
def hole(c,k): i16(c)
def halo(c,k): i18(c)
def aurora(c,k):
    c.glow(32,30,31,c.A)
    for j,R in enumerate((c.A,c.B,c.A)):
        for x in range(6,58):
            y=20+j*9+6*math.sin(x*.15+j+k); 
            for d in range(15):
                v=.85-d*.055
                if v>.2 and BAY[(int(y+d)&3)*4+(x&3)]<v*16: c.put(x,int(y-d+12),c.q(R,v,x,d))
    c.spark(16,12,2); c.spark(48,10,3)
def mount(c,k):
    c.glow(32,26,30,c.B)
    for x,y,w,h in((46,54,16,26),(18,54,15,24),(32,54,22,42)): P(c,[(x,y-h),(x,y),(x-w,y)],c.A,.72,.5); P(c,[(x,y-h),(x+w,y),(x,y)],c.A,.36,.14); P(c,[(x,y-h),(x+w*.3,y-h*.7),(x+2,y-h*.62),(x-2,y-h*.72),(x-w*.3,y-h*.68)],c.B,.98,.8)
    c.ring(32,54,27,4,0,1,c.B,1,.6); c.spark(50,12,3); c.dust(k,6)
def wave(c,k):
    c.glow(32,34,29,c.A); c.curve([(8,52),(18,20),(48,4),(56,30),(42,32)],11,3,c.A,.3,.7); c.curve([(6,50),(16,22),(44,6),(54,26),(42,30)],4,1.5,c.B,.7,1); c.curve([(6,54),(32,60),(58,50)],5,4,c.A,.45,.25); c.curve([(8,50),(32,56),(58,46)],1.4,1,c.B,.9,.7)
    for x,y in((40,36),(46,38),(36,40),(50,22),(57,36)): c.ball(x,y,1.6,c.B,amb=.6)
def storm(c,k):
    c.glow(32,32,30,c.A)
    for i in range(9): w=25-i*2.6; c.ring(32+3*math.sin(i*1.1+k),11+i*5.2,w,max(1.6,w*.24),0,2,c.A if i%2 else c.B,0,.62)
    c.dust(k,10)
def snow(c,k):
    c.glow(32,32,30,c.A)
    for i in range(6):
        a=i*math.pi/3+.0; f=lambda u,v:(32+math.cos(a)*u-math.sin(a)*v,32+math.sin(a)*u+math.cos(a)*v)
        c.curve([f(0,0),f(14,0),f(26,0)],2,1.1,c.A,.95,.7)
        for u,w in((13,6),(20,5)): c.curve([f(u,0),f(u+w*.6,w)],1,.7,c.B,.85,.8); c.curve([f(u,0),f(u+w*.6,-w)],1,.7,c.B,.85,.8)
    star4(c,32,32,9,.6,c.A); c.dust(k,6)
def bolt(c,k):
    c.glow(32,32,31,c.G)
    for x,y,r in((20,19,8),(32,15,11),(45,19,8)): c.ball(x,y,r,c.A,amb=.2)
    P(c,[(35,20),(20,41),(30,41),(25,60),(46,33),(35,33),(42,20)],c.G,1,.55); c.curve([(14,30),(10,38),(14,44)],1,.6,c.B,.9,.6); c.curve([(52,28),(56,38),(51,46)],1,.6,c.B,.9,.6)
def tree(c,k): i10(c)
def sword(c,k):
    c.glow(32,32,30,c.A); P(c,[(14,14),(50,14),(50,34),(32,58),(14,34)],c.A,.6,.25); P(c,[(14,14),(32,14),(32,58),(14,34)],c.A,.8,.4); P(c,[(18,18),(46,18),(46,33),(32,52),(18,33)],c.B,.4,.2)
    P(c,[(32,4),(36,10),(36,42),(28,42),(28,10)],c.G,.45); P(c,[(32,4),(32,42),(28,42),(28,10)],c.G,.95); P(c,[(21,42),(43,42),(43,46),(21,46)],c.G,.7); P(c,[(30,46),(34,46),(34,56),(30,56)],c.A,.3); c.ball(32,57,3,c.B); c.spark(32,10,4,c.G)
def beast(c,k):   # 뿔 달린 환수의 얼굴과 눈
    c.glow(32,34,31,c.A)
    for s in(-1,1): f=lambda x,y:(32+s*x,y); c.curve([f(10,24),f(22,20),f(25,5)],4.5,.6,c.B,.4,.95); P(c,[f(14,28),f(29,22),f(19,38)],c.A,.6 if s<0 else .35)
    P(c,[(32,14),(48,24),(45,42),(36,58),(28,58),(19,42),(16,24)],c.A,.62,.3); P(c,[(32,14),(32,58),(28,58),(19,42),(16,24)],c.A,.82,.45); P(c,[(32,16),(36,30),(32,46),(28,30)],c.B,.9,.5)
    for s in(-1,1): f=lambda x,y:(32+s*x,y); P(c,[f(4,36),f(13,30),f(11,37)],c.G,1); c.put(32+s*9,34,OUT); P(c,[f(1,52),f(4,52),f(3,61)],c.G,.95)
    if k%2: star4(c,32,20,6,.45,c.G)
    c.dust(k,5)
def wings(c,k,fire=False):
    c.glow(32,32,31,c.G if fire else c.A)
    for s in(-1,1):
        for i in range(6):      # 아래 깃털부터 위로 겹친다
            q=5-i; a=-1.12+q*.33; L=28-q*2.4; bx,by=32+s*5,36; tx,ty=bx+s*math.cos(a)*L,by+math.sin(a)*L
            R=c.G if fire and q%2 else c.A
            c.curve([(bx,by),(bx+s*math.cos(a-.55)*L*.62,by+math.sin(a-.55)*L*.62),(tx,ty)],3.4,.9,R,(.5 if s<0 else .38),(1 if s<0 else .8))
        for i in range(4):
            a=-1.0+i*.36; c.curve([(32+s*4,35),(32+s*(4+math.cos(a)*9),35+math.sin(a)*9),(32+s*(4+math.cos(a)*14),36+math.sin(a)*13)],2.4,1,c.B,.6,.92)
    P(c,[(32,24),(38,35),(32,58),(26,35)],c.G,.95,.45); c.ball(32,33,5,c.B,amb=.35,bounce=c.G); c.ring(32,11,9,3,0,1.1,c.G,0,.95); c.ball(32,20,3.6,c.G,amb=.45,bounce=c.G)
def phoenix(c,k): wings(c,k,True)
def serpent(c,k):
    c.glow(32,32,30,c.A); c.ring(32,56,24,4,0,1.2,c.B,0,.5); c.curve([(12,54),(62,52),(0,34),(54,28),(40,10)],4,7,c.A,.35,.7); c.curve([(12,54),(62,55),(0,37),(54,31),(40,13)],1.5,2.4,c.B,.7,.9)
    P(c,[(30,12),(44,6),(54,15),(42,22)],c.A,.8,.5); c.put(44,12,c.G[6]); c.put(45,12,c.G[6]); P(c,[(34,9),(28,2),(40,7)],c.B,.9); c.spark(14,18,3)
def ghost(c,k):
    c.glow(32,32,31,c.A)
    for x,y in c.area(12,8,52,60):
        h=abs(x-32); top=28-math.sqrt(max(0,324-h*h)) if h<=18 else 99
        if top<=y<=52+4*math.sin(x*.7+k): c.put(x,y,c.q(c.A,.9-(y-10)*.013-(x-18)*.008,x,y,1))
    for s in(-1,1): c.ball(32+s*7,27,3.6,c.B,lambda a,b,z:-.7,bounce=c.B); c.put(32+s*7-1,26,CREAM)
    c.ball(32,37,2.4,c.B,lambda a,b,z:-.7); c.ball(50,42,3,c.G,amb=.5); c.ball(13,18,2,c.G,amb=.5); c.dust(k,6)
def clock(c,k):
    c.glow(32,32,31,c.G); c.ball(32,32,25,c.G,amb=.35,bounce=c.G); c.ball(32,32,21,c.A,lambda x,y,z:-.28)
    for i in range(12): a=i*math.pi/6; c.ball(32+math.cos(a)*18,32+math.sin(a)*18,1.6 if i%3==0 else .8,c.G,amb=.6)
    c.curve([(32,32),(32,18)],1.4,.8,c.B,.95,.95); c.curve([(32,32),(43,38)],1.4,.8,c.B,.95,.95); c.ball(32,32,2.6,c.G,amb=.6); c.spark(51,12,4,c.G)
def rune(c,k):
    c.glow(32,32,31,c.A); n=3+k%5
    for q,R,rd in((0,c.A,27),(math.pi/n,c.B,20)):
        pts=[(32+math.cos(i*6.2832/n-1.5708+q)*rd,32+math.sin(i*6.2832/n-1.5708+q)*rd) for i in range(n)]
        for i in range(n): c.curve([pts[i-1],pts[i]],1.6,1.6,R,.85,.5)
        for p in pts: c.ball(*p,2.8,c.G,amb=.4,bounce=c.G)
    c.ball(32,32,8,c.A,amb=.2); c.spark(29,29,4)
def yinyang(c,k):
    c.glow(32,32,31,c.A)
    for x,y in c.area(7,7,57,57):
        dx,dy=x-32,y-32; d=math.hypot(dx,dy)
        if d<24.5:
            t=dx<0
            if math.hypot(dx,dy+12)<12.2: t=True
            if math.hypot(dx,dy-12)<12.2: t=False
            if math.hypot(dx,dy+12)<4: t=False
            if math.hypot(dx,dy-12)<4: t=True
            c.put(x,y,c.q(c.A if t else c.B,(.74 if t else .34)-.007*(dx+dy),x,y))
    c.ring(32,32,26,26,0,1.2,c.G,0,.75); c.dust(k,6)
def heart(c,k): 
    c.glow(32,32,31,c.A); t=lambda x,y,z:0
    for x,y in c.area(6,8,58,60):
        a=(x-32)/19.5; b=-(y-31)/19.5
        if (a*a+b*b-1)**3-a*a*b**3<0: c.put(x,y,c.q(c.A,.72-.22*a+.28*b,x,y))
    c.ball(23,22,4,c.A,amb=.85); c.curve([(6,40),(32,58),(58,26)],1.3,1.3,c.G,.9,.6); c.spark(50,14,4)
def scales(c,k):
    c.glow(32,28,30,c.G); P(c,[(30,12),(34,12),(35,54),(29,54)],c.G,.7,.45); P(c,[(20,54),(44,54),(48,60),(16,60)],c.G,.8,.4); c.curve([(10,20),(32,12),(54,20)],1.8,1.8,c.G,.95,.6); c.ball(32,11,4,c.A,amb=.3)
    for x,R in((12,c.A),(52,c.B)):
        c.curve([(x,20),(x-7,36)],.5,.5,c.G,.6,.6); c.curve([(x,20),(x+7,36)],.5,.5,c.G,.6,.6); c.ball(x,37,9,c.G,clip=lambda a,b:b>=37); c.ball(x,32,4.5,R)
def infinity(c,k):
    c.glow(32,32,31,c.A); pts=[(32+26*math.cos(t)/(1+math.sin(t)**2),32+26*math.sin(t)*math.cos(t)/(1+math.sin(t)**2)) for t in[i*6.2832/80 for i in range(81)]]
    for i,(x,y) in enumerate(pts): c.ball(x,y,4.6,c.A if i<40 else c.B,amb=.2,bounce=c.A if i<40 else c.B)
    c.spark(32,32,8,c.G); c.dust(k,6,18,28)
def shatter(c,k):
    c.glow(32,32,31,c.B); r=random.Random(k+40)
    for i in range(11):
        a=i*.571+r.random()*.2; d=6+r.random()*5; L=14+r.random()*9; f=lambda u,v:(32+math.cos(a)*u-math.sin(a)*v,32+math.sin(a)*u+math.cos(a)*v)
        P(c,[f(d,-1),f(d+L*.5,-4-r.random()*3),f(d+L,0),f(d+L*.5,4)],c.A if i%2 else c.B,.5+.4*math.cos(a+2.2))
    c.ball(32,32,5,c.G,amb=.6,bounce=c.G); c.spark(32,32,10,c.G)
def portal(c,k): i8(c)
def crown(c,k):
    c.glow(32,32,31,c.G); P(c,[(10,20),(21,33),(32,12),(43,33),(54,20),(49,50),(15,50)],c.G,.9,.5); P(c,[(15,46),(49,46),(48,55),(16,55)],c.G,.7,.35)
    for x,y in((10,18),(32,10),(54,18)): c.ball(x,y,3.6,c.B,amb=.25)
    for x,R in((22,c.A),(32,c.B),(42,c.A)): c.ball(x,50,3,R,amb=.2)
    c.spark(24,24,4,c.G); c.dust(k,5)
def eye(c,k):
    c.glow(32,32,31,c.A); P(c,[(4,32),(18,18),(32,14),(46,18),(60,32),(46,46),(32,50),(18,46)],c.A,.95,.6); c.ball(32,32,14,c.B); c.ball(32,32,7,c.A,lambda a,b,z:-.8); c.spark(27,27,4)
    for i in range(7): a=-2.6+i*.35; c.curve([(32+math.cos(a)*23,30+math.sin(a)*17),(32+math.cos(a)*29,30+math.sin(a)*24)],1.2,.6,c.G,.9,.7)
def lotus(c,k): i9(c)
def whale(c,k): i14(c)
def castle(c,k): i19(c)
def jelly(c,k): i13(c)
def clover(c,k):
    c.glow(32,30,31,c.A); c.curve([(32,32),(36,48),(30,60)],2,1.4,c.A,.5,.25)
    for x,y in((23,19),(41,19),(23,37),(41,37)): c.ball(x-4 if x<32 else x+4,y,8,c.A,bounce=c.B); c.ball(x,y-4 if y<28 else y+4,8,c.A,bounce=c.B)
    c.ball(32,28,4,c.G,amb=.3); c.spark(50,10,4,c.G); c.dust(k,7)
def glitch(c,k):
    r=random.Random(5); c.ball(32,32,20,c.A,amb=.15); im=dict(c.p); c.p={}
    for y in range(N):
        s=r.choice([0,0,0,5,-6,9,-3]) if y%4==0 else s if y else 0
        for x in range(N):
            if (x,y) in im: c.put(x+s,y,im[(x,y)] if y%8<6 else c.B[4])
    for _ in range(16): x,y=r.randrange(4,54),r.randrange(6,58); [c.put(x+i,y,r.choice([c.A[4],c.B[4],CREAM])) for i in range(r.randrange(3,8))]
def ramp_(h,s=.58,l=.62): q=colorsys.hls_to_rgb((h%360)/360,l,s); return ramp('#%02x%02x%02x'%tuple(round(v*255) for v in q))
M=dict(Pebble=stone,Dust=dust,Leaf=leaf,Breeze=wind,Spark=star,Rain=water,Mist=mist,Stone=stone,Bloom=flower,Flare=sun,Steam=mist,Shadow=ghost,Glint=star,Moss=leaf,Frost=snow,Drip=water,Haze=mist,Grain=dust,Seed=leaf,Root=tree,
Shale=stone,Clay=stone,Dew=water,Pollen=flower,Brook=wave,Gust=wind,Drift=snow,Embers=flame,Tide=wave,Vapor=mist,Amber=gem,Cobalt=metal,Onyx=gem,Quartz=crystal,Ruby=gem,Topaz=gem,Garnet=crystal,Jade=gem,Silver=metal,Gold=metal,
Basalt=stone,Slate=metal,Marble=stone,Geode=crystal,Cinder=flame,Sulphur=flame,Plasma=rune,Aura=halo,Prism=crystal,Lens=eye,Comet=comet,Meteor=comet,Nebula=nebula,Quasar=hole,Pulsar=sun,Nova=star,Stellar=star,Lunar=moon,Solar=sun,Cosmic=nebula,
Orbit=planet,Crater=moon,Eclipse=sun,Halo=halo,Aurora=aurora,Void=hole,Abyss=jelly,Pinnacle=mount,Nadir=hole,Apex=mount,Inferno=flame,Tsunami=wave,Cyclone=storm,Blizzard=snow,Avalanche=mount,Thunder=bolt,Lightning=bolt,Storm=storm,Hurricane=storm,Volcano=mount,
Canyon=mount,Glacier=crystal,Desert=sun,Jungle=tree,Forest=tree,Ocean=whale,Summit=mount,Cavern=portal,Rift=portal,Fault=shatter,Valkyrie=wings,Paladin=sword,Titan=sword,Dragon=beast,Phoenix=phoenix,Hydra=serpent,Behemoth=beast,Leviathan=serpent,Kraken=jelly,Centaur=sword,
Sphinx=eye,Griffin=wings,Chimera=beast,Basilisk=serpent,Wyvern=beast,Golem=rune,Spirit=ghost,Specter=ghost,Wraith=ghost,Ghost=ghost,Chronos=clock,Aether=rune,Aion=infinity,Chaos=shatter,Order=scales,Gaia=planet,Ouranos=planet,Erebus=hole,Nyx=moon,Hemera=sun,
Valor=sword,Serenity=lotus,Malice=beast,Grace=wings,Fury=flame,Solitude=moon,Wisdom=eye,Justice=scales,Mercy=heart,Liberty=wings,Oblivion=hole,Eternity=infinity,Infinity=infinity,Singularity=hole,Anomaly=glitch,Entropy=shatter,Paradox=yinyang,Dimension=portal,Universe=nebula,Multiverse=planet,
Oracle=eye,Sovereign=crown,Catalyst=rune,Absolute=star,Prime=crown,Origins=lotus,Omega=yinyang,Alpha=halo,Radiance=sun,ARCHANGEL=wings)
EX=[("Yggdrasil",tree,130,45),("Poseidon",wave,205,170),("Genesis",lotus,110,50),("Raibos",heart,340,45),("Anti Raibos",yinyang,270,330),("Clover God",clover,150,55),("Glitch",glitch,300,180)]
miss=[n for n in names if n not in M]; print(len(names),"빠진 이름",miss)
sh=Image.new("RGBA",(N*16,N*10))
for i,n in enumerate(names+[e[0] for e in EX]):
    if i<150:
        f=M[n]; h=(i*137.5)%360; c=C("#a06ae6","#7fe9dc"); c.A=ramp_(h); c.B=ramp_(h+150+(i%3)*30,.6,.7)
        if n in("Silver","Marble","Quartz","Ghost","ARCHANGEL"): c.A=ramp_(h,.12,.74)
        if n=="Gold": c.A=ramp("#f2b45e")
        if n=="Ruby": c.A=ramp_(350)
        if n=="Jade": c.A=ramp_(150)
    else: _,f,h,h2=EX[i-150]; c=C("#a06ae6","#7fe9dc"); c.A=ramp_(h); c.B=ramp_(h2,.7,.7)
    f(c,i%10); sh.paste(c.img(),(i%16*N,i//16*N))
sh.save("../pixel/auras.png",optimize=True)
bg=Image.new("RGB",sh.size,hx("#1d1440")); bg.paste(sh,(0,0),sh); bg.resize((1536,960),0).save("preview-auras.png")
KIND={}
for n,f in list(M.items())+[(e[0],e[1]) for e in EX]:
    k=f.__name__; KIND[n]={"stone":"orbit","dust":"swirl","leaf":"fall","wind":"swirl","flame":"rise","water":"rain","mist":"mist","flower":"fall","crystal":"orbit","gem":"orbit","metal":"orbit","comet":"meteor","nebula":"swirl","star":"spark","sun":"rays","moon":"spark","planet":"orbit","hole":"suck","halo":"rings","aurora":"mist","mount":"orbit","wave":"rain","storm":"swirl","snow":"fall","bolt":"bolt","tree":"fall","sword":"rays","beast":"rise","wings":"feather","phoenix":"rise","serpent":"swirl","ghost":"rise","clock":"rings","rune":"rings","yinyang":"suck","heart":"rise","scales":"rays","infinity":"rings","shatter":"suck","portal":"suck","crown":"rays","eye":"rings","lotus":"fall","whale":"rain","jelly":"mist","clover":"fall","glitch":"glitch"}[k]
open("../pixel/auras.js","w",encoding="utf8",newline="\n").write("// pixel-art/auras.py 가 만든 파일\nconst AURA_KIND = "+json.dumps(KIND)+";\n")
