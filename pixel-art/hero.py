# 별지기: 72x80, 대기 4컷 + 시전 2컷. 떠 있는 섬: 200x120
from pixkit import *
import pixkit, auras as X
P=X.P
def frame(t,cast=0):
    pixkit.N=96; globals()['N']=96; c=C("#7a5cd0","#7fe9dc"); D=ramp("#4a3a9a"); S=ramp("#e8b890"); b=[0,0,1,1][t]; sw=[0,1,1,0][t]; up=6*cast
    # 망토 뒷자락, 몸
    P(c,[(40,44+b),(56,44+b),(70+sw,84),(58,88),(48,86),(36,88),(25-sw,84)],D,.55,.2)
    P(c,[(41,45+b),(55,45+b),(60,86),(48,84),(36,86)],c.A,.66,.3); P(c,[(46,48+b),(50,48+b),(52,85),(44,85)],c.A,.95,.6)
    for i in range(5): P(c,[(46,52+i*7+b),(48,50+i*7+b),(50,52+i*7+b),(48,54+i*7+b)],c.G,.9)
    P(c,[(40,84),(46,84),(46,90),(38,90)],D,.25); P(c,[(50,84),(56,84),(58,90),(50,90)],D,.2)
    # 망토 앞
    P(c,[(40,42+b),(30,52+b),(24-sw,84),(34,87),(42,60),(44,44)],c.A,.82,.42); P(c,[(56,42+b),(66,52+b),(71+sw,84),(62,87),(54,60),(52,44)],c.A,.46,.16)
    for x in range(24-sw,35): c.put(x,83+(x%3),c.G[4])
    for x in range(62,72+sw): c.put(x,83+(x%3),c.G[3])
    # 지팡이와 손
    sx=74; c.curve([(sx,30-up+b),(sx+1,60),(sx,90)],1.5,1.5,ramp("#b07a58"),.8,.4); c.ring(sx,21-up+b,8,9,0,1.5,c.G,0,.8); c.glow(sx,21-up+b,14+4*cast,c.B); X.star4(c,sx,21-up+b,7+2*cast,.4,c.B); c.spark(sx,21-up+b,3+2*cast)
    c.curve([(58,50+b),(66,56+b-up),(sx,54-up+b)],4.5,3,c.A,.45,.4); c.ball(sx,54-up+b,3,S)
    if cast: c.curve([(38,50),(28,46),(22,36)],4.5,3,c.A,.75,.85); c.ball(21,34,3,S); c.spark(19,27,5); c.ring(48,62,30,8,0,1,c.G,1,.8)
    else: c.curve([(38,50+b),(32,60+b),(38,66+b)],4.5,3,c.A,.8,.7); c.ball(39,66+b,3,S)
    # 머리: 후드, 얼굴, 은빛 머리카락
    P(c,[(48,8+b),(60,17+b),(65,32+b),(59,47+b),(37,47+b),(31,32+b),(36,17+b)],c.A,.85,.4); P(c,[(48,8+b),(60,17+b),(65,32+b),(59,47+b),(50,46+b)],c.A,.46,.2); c.ball(48,32+b,13.5,D,lambda x,y,z:-.35,bounce=D)
    c.ball(48,34+b,10.5,S,amb=.32,bounce=S); H=ramp("#cfd4f4")
    P(c,[(37,32+b),(38,23+b),(48,19+b),(58,23+b),(59,33+b),(55,28+b),(50,30+b),(46,26+b),(42,31+b)],H,.95,.6); c.curve([(38,28+b),(36,38+b),(40,50+b)],2,1,H,.9,.6); c.curve([(58,28+b),(61,38+b),(57,49+b)],2,1,H,.6,.4)
    for x in(44,53):
        if t==3 and not cast: c.put(x,36+b,D[1]); c.put(x-1,36+b,D[1]); c.put(x+1,36+b,D[1])
        else: [c.put(x+i,y+b,D[0] if y<37 else c.B[3]) for y in(34,35,36,37) for i in(0,1)]; c.put(x,34+b,CREAM)
    c.put(41,39+b,ramp("#f08a9a")[4]); c.put(42,39+b,ramp("#f08a9a")[4]); c.put(55,39+b,ramp("#f08a9a")[4]); c.put(56,39+b,ramp("#f08a9a")[4]); c.put(48,40+b,D[1]); c.put(49,40+b,D[1])
    P(c,[(48,2+b),(50,8+b),(48,12+b),(46,8+b)],c.G,1); c.ball(48,47+b,3,c.G,amb=.4)
    return c.img()
fr=[frame(i) for i in range(4)]+[frame(0,1),frame(1,1)]
def island():
    c=C("#7d6bc0","#86e0c0"); pixkit.N=210; globals()['N']=210; R=random.Random(4)
    for x in range(5,205):    # 바위 밑동
        u=abs(x-105)/100; d=int((1-u**1.7)*66*(.75+.25*math.sin(x*.21)+.18*math.sin(x*.53)))+5
        for y in range(30,30+d):
            k=W(x*.16,y*.1); v=.62-(y-30)*.0065-(x-105)*.0025+.16*k+(.12 if (x//7+y//9)%3==0 else 0); c.put(x,y,c.q(c.A,v,x,y))
    for x,y in c.area(5,16,205,48):
        e=((x-105)/99)**2+((y-30)/13)**2
        if e<1 or(abs(x-105)<96 and 30<y<35+3*math.sin(x*.7)+2*math.sin(x*1.9)): c.put(x,y,c.q(c.B,.76-.0016*(x-105)-.022*(y-26)+.12*W(x*.2,y*.5),x,y,.9))
    for a,v in((46,.3),(43,.9),(34,.95)): c.ring(105,30,a*1.05,a*.2,0,1 if a!=46 else 2.2,c.G if a!=46 else c.A,0,v)      # 제단 마법진
    for i in range(8): a=i*.785; X.star4(c,105+math.cos(a)*41,30+math.sin(a)*7.6,3,.5,c.G)
    for x,h,s in((24,22,1),(36,32,1.2),(181,28,1.1),(169,18,.9)):   # 수정
        for dx,hh,RR in((-5*s,h*.6,c.A),(5*s,h*.55,c.A),(0,h,ramp("#e88fd8"))): P(c,[(x+dx,32-hh),(x+dx-4*s,32-hh*.75),(x+dx-3*s,33),(x+dx,33)],RR,.95,.6); P(c,[(x+dx,32-hh),(x+dx+4*s,32-hh*.75),(x+dx+3*s,33),(x+dx,33)],RR,.5,.25)
    for _ in range(26): x=R.randrange(14,196); y=int(25+R.random()*9); c.put(x,y,R.choice([c.G[5],CREAM,ramp("#f79ad6")[4]])); c.put(x,y+1,c.B[2])
    return c.img()
w=Image.new("RGBA",(96*6,96)); [w.paste(f,(i*96,0)) for i,f in enumerate(fr)]; w.save("../pixel/hero.png",optimize=True); isl=island(); isl=isl.crop((0,0,210,108)); isl.save("../pixel/island.png",optimize=True)
bg=Image.new("RGB",(96*6,230),hx("#33206a")); bg.paste(w,(0,0),w); bg.paste(isl,(60,110),isl); bg.paste(fr[0],(117,52),fr[0]); bg.resize((96*18,690),0).save("preview-hero.png")
