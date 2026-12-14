# 아이템 30종 + 랜덤 상자 + 장비 11종 (64px)
from pixkit import *
import auras as X
P=X.P; ramp_=X.ramp_
TC=dict(Common="#b9b2d8",Uncommon="#5fcf9a",Rare="#4fa8e8",Epic="#b070f0",Legendary="#f0a848",Mythic="#f06090",Celestial="#8ff0f0")
def pouch(c): c.glow(32,36,28,c.G); c.ball(32,41,17,c.A); P(c,[(24,24),(40,24),(45,14),(36,18),(32,11),(28,18),(19,14)],c.A,.8,.5); P(c,[(23,23),(41,23),(41,27),(23,27)],c.G,.8); c.ball(32,42,7,c.G,amb=.3); P(c,[(32,38),(35,42),(32,46),(29,42)],c.G,.25); c.spark(48,20,3,c.G)
def cog(c):
    c.glow(32,32,28,c.A)
    for i in range(8):
        if i==2: continue
        a=i*math.pi/4; f=lambda u,v:(32+math.cos(a)*u-math.sin(a)*v,32+math.sin(a)*u+math.cos(a)*v); P(c,[f(14,-5),f(25,-4),f(25,4),f(14,5)],c.A,.5-.3*math.cos(a-.9))
    c.ball(32,32,18,c.A,amb=.15); c.ball(32,32,7,c.A,lambda a,b,z:-.6); c.curve([(38,14),(40,26),(35,30)],.8,.6,c.A,.05,.05); c.spark(22,22,3)
def potion(c,lv=1):
    c.glow(32,38,27,c.A); c.ball(32,41,17+min(2,lv*.6),c.A,lambda x,y,z:-.5 if y<-.15 else .12); P(c,[(27,12),(37,12),(37,27),(27,27)],c.B,.55,.3); P(c,[(25,10),(39,10),(39,14),(25,14)],c.G,.85); P(c,[(28,4),(36,4),(35,10),(29,10)],ramp("#b07a58"),.8,.5)
    c.curve([(20,36),(19,42),(23,49)],1.5,.8,c.A,1,.9); 
    for i in range(3+lv): c.ball(26+(i*7)%15,44-(i*5)%11,1.4,c.A,amb=.75)
    c.ring(32,38,15,3,0,.9,c.A,0,.95)
    if lv>1: c.spark(32,43,2+lv,c.G)
    if lv>2: c.ring(32,42,27,7,-.2,1.2,c.G,1,.8)
    if lv>3: X.star4(c,32,42,9,.4,c.G)
def leafi(c): X.clover(c,1)
def relic(c): c.glow(32,32,28,c.A); P(c,[(32,6),(48,18),(45,48),(32,58),(19,48),(16,18)],c.A,.75,.3); P(c,[(32,6),(48,18),(45,48),(32,58)],c.A,.45,.15); c.ring(32,30,8,8,0,1.2,c.B,0,.95); c.ball(32,30,3,c.B,amb=.6); c.curve([(32,40),(32,50)],1,1,c.B,.9,.7); c.spark(48,10,3)
def magnet(c):
    c.glow(32,32,28,c.A); c.ring(32,28,16,16,0,6,c.A,-1,.6)
    for x in(16,48): P(c,[(x-6,27),(x+6,27),(x+6,44),(x-6,44)],c.A,.6 if x<32 else .4); P(c,[(x-6,44),(x+6,44),(x+6,53),(x-6,53)],c.B,.9)
    c.spark(32,46,5,c.G); c.spark(26,56,2); c.spark(40,57,2)
def coin(c): c.glow(32,32,30,c.G); c.ball(34,34,23,c.G,lambda x,y,z:-.2,bounce=c.G); c.ball(31,31,22,c.G,amb=.45,bounce=c.G); c.ring(31,31,17,17,0,1,c.G,0,.35); X.star4(c,31,31,13,.42,c.A); c.spark(18,16,5,c.G)
def diamond(c): X.gem(c,3)
def candle(c): c.glow(32,18,28,c.G); P(c,[(25,26),(39,26),(39,52),(25,52)],c.A,.6); P(c,[(25,26),(30,26),(30,52),(25,52)],c.A,.95); c.ball(37,30,3,c.A); P(c,[(17,50),(47,50),(43,58),(21,58)],c.G,.8,.4); P(c,[(32,5),(38,17),(35,24),(29,24),(26,17)],c.G,1,.6); P(c,[(32,13),(35,20),(32,24),(29,20)],c.B,1); c.spark(48,14,3); c.spark(14,24,2)
def spark(c): i0(c)
def core(c): X.halo(c,0)
def tear(c): X.drop(c,32,39,16,c.A); c.glow(32,34,30,c.A); X.star4(c,32,40,9,.4,c.G); c.spark(20,18,3)
def touch(c): i9(c)
def radar(c,lv): 
    c.glow(32,30,29,c.A); c.ball(32,29,21,c.A,lambda x,y,z:-.3); 
    for r in(19,12,5): c.ring(32,29,r,r,0,.8,c.B,0,.75)
    P(c,[(32,29),(46,14),(50,24)],c.B,.95,.6); c.ball(24,22,2,c.G,amb=.6); c.ball(38,38,2,c.G,amb=.6)
    c.ring(32,29,23,23,0,1.6,c.G,0,.7); P(c,[(27,52),(37,52),(43,60),(21,60)],c.G,.7,.4)
    if lv>1: c.spark(50,10,4,c.G)
def compass(c): c.glow(32,32,30,c.G); c.ball(32,34,24,c.G,amb=.35,bounce=c.G); c.ball(32,34,20,c.A,lambda x,y,z:-.35); P(c,[(32,17),(37,34),(27,34)],c.B,.95); P(c,[(32,51),(37,34),(27,34)],c.A,.95); c.ball(32,34,2.6,c.G,amb=.6); c.ring(32,8,5,5,0,1.2,c.G,0,.8)
def key(c): c.glow(32,26,29,c.A); c.ring(32,19,13,13,0,2.6,c.G,0,.7); c.ball(32,19,7,c.A); P(c,[(30,31),(35,31),(35,60),(30,60)],c.G,.85,.5); P(c,[(35,48),(45,48),(45,52),(35,52)],c.G,.7); P(c,[(35,55),(42,55),(42,59),(35,59)],c.G,.6); c.spark(30,17,4)
def box(c): c.glow(32,30,30,c.A); P(c,[(10,30),(32,38),(32,60),(10,50)],c.A,.6,.4); P(c,[(54,30),(32,38),(32,60),(54,50)],c.A,.35,.15); P(c,[(10,30),(32,22),(54,30),(32,38)],c.A,.9,.7); P(c,[(18,33),(23,35),(23,56),(18,54)],c.G,.8,.5); P(c,[(46,33),(41,35),(41,56),(46,54)],c.G,.5,.3); P(c,[(18,27),(40,36),(45,34),(23,25)],c.G,.95); c.curve([(32,28),(18,24),(22,12),(32,26)],2,2,c.G,.9,.7); c.curve([(32,28),(46,24),(42,12),(32,26)],2,2,c.G,.7,.5); c.spark(50,12,4)
def glove(c,g=0):
    c.glow(32,34,29,c.A); P(c,[(20,42),(44,42),(47,58),(17,58)],c.G if g else c.B,.75,.4)
    for x,h in((20,20),(27,13),(34,12),(41,18)): c.curve([(x+2,40),(x+2,h+4)],3.4,3.1,c.A,.4,.85)
    c.curve([(44,42),(52,36),(54,28)],3.6,3,c.A,.4,.7); c.ball(31,38,12,c.A); c.ball(31,37,5.5,c.G if not g else c.B,amb=.3); c.spark(18,12,3)
    if g:
        for x in(20,27,34,41): c.ball(x+2,26,2.4,c.G)
def device(c,f,k): c.ring(32,32,29,9,-.5,1.8,c.G,-1,.6); f(c,k); c.ring(32,32,29,9,-.5,1.8,c.G,1,.9); c.ball(8,44,3,c.B); c.ball(56,20,3,c.B)
IT=[(pouch,"Common"),(cog,"Common"),(lambda c:potion(c,1),"Common"),(leafi,"Common"),(relic,"Common"),(lambda c:potion(c,1),"Uncommon"),(lambda c:potion(c,2),"Uncommon"),(magnet,"Uncommon"),(lambda c:potion(c,1),"#f09a6a"),(lambda c:potion(c,2),"Rare"),(lambda c:potion(c,3),"#6f86f0"),(tear,"Rare"),(coin,"Rare"),(lambda c:potion(c,3),"Epic"),(candle,"Epic"),(lambda c:potion(c,3),"#5a4fd0"),(diamond,"Epic"),(spark,"Legendary"),(lambda c:potion(c,4),"Legendary"),(lambda c:potion(c,4),"#7a6a9a"),(lambda c:X.crown(c,1),"Mythic"),(lambda c:potion(c,4),"Mythic"),(core,"Mythic"),(lambda c:X.wings(c,1),"Celestial"),(tear,"Celestial"),(touch,"Celestial"),(lambda c:radar(c,1),"Rare"),(lambda c:radar(c,2),"Epic"),(compass,"Legendary"),(key,"Mythic"),(box,"Epic"),
(glove,"#f0a848"),(lambda c:glove(c,1),"#8fa8d8"),(lambda c:device(c,X.moon,1),"#b9c8f0"),(lambda c:device(c,X.sun,1),"#f07a50"),(lambda c:device(c,X.sun,1),"#5a4f90"),(lambda c:device(c,X.nebula,1),"#b070f0"),(X.hole,"#f0a848"),(lambda c:device(c,X.flame,1),"#e8504a"),(lambda c:device(c,X.storm,1),"#8fd8c8"),(lambda c:device(c,X.snow,1),"#7fdcf0"),(lambda c:X.wings(c,1),"#ffe0a0")]
sh=Image.new("RGBA",(N*8,N*6))
for i,(f,t) in enumerate(IT):
    c=C(TC.get(t,t),"#7fe9dc" if t not in("Uncommon","Celestial","#7fdcf0") else "#f79ad6")
    try: f(c)
    except TypeError: f(c,1)
    sh.paste(c.img(),(i%8*N,i//8*N))
sh.save("../pixel/items.png",optimize=True); bg=Image.new("RGB",sh.size,hx("#1d1440")); bg.paste(sh,(0,0),sh); bg.resize((1024,768),0).save("preview-items.png")
