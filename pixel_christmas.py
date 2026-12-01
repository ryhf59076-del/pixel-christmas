"""PIXEL CHRISTMAS — animated winter scene in Python + Pygame.
Install: py -m pip install -r requirements.txt
Run:     py pixel_christmas.py
SPACE: snow | L: lights | R: restart | click: magic burst | ESC: quit
"""
import math, random, sys
from dataclasses import dataclass
import pygame

W, H, FPS = 1100, 760, 60
pygame.init()
pygame.display.set_caption("PIXEL CHRISTMAS — A Magical Winter Night")
screen = pygame.display.set_mode((W, H), pygame.RESIZABLE)
clock = pygame.time.Clock()
canvas = pygame.Surface((W, H))
glow = pygame.Surface((W, H), pygame.SRCALPHA)
particles = pygame.Surface((W, H), pygame.SRCALPHA)
CX = W // 2

def poly(s, c, pts):
    pygame.draw.polygon(s, c, [(int(x), int(y)) for x, y in pts])

def radial(s, x, y, color, radius, power=1):
    for n in range(5, 0, -1):
        r = max(1, int(radius*n/5))
        a = min(70, int((6-n)*10*power))
        pygame.draw.circle(s, (*color, a), (int(x), int(y)), r)

def gradient(s):
    top, bottom = (7, 14, 40), (27, 48, 83)
    for y in range(H):
        q = y/H
        c = tuple(int(top[i]*(1-q)+bottom[i]*q) for i in range(3))
        pygame.draw.line(s, c, (0,y), (W,y))

@dataclass
class Flake:
    x: float; y: float; speed: float; sway: float; phase: float; size: int
    @classmethod
    def new(cls, spread=False):
        return cls(random.randrange(W), random.randrange(H) if spread else -10,
                   random.uniform(45,145), random.uniform(8,28),
                   random.random()*math.tau, random.choice((1,1,2,3)))
    def update(self, t, dt):
        self.y += self.speed*dt
        self.x += math.sin(t*.8+self.phase)*self.sway*dt
        if self.y > H+5: self.y, self.x = -random.randrange(10,80), random.randrange(W)
    def draw(self, s):
        pygame.draw.rect(s, (190,218,247), (int(self.x),int(self.y),self.size,self.size))

@dataclass
class Spark:
    x: float; y: float; vx: float; vy: float; life: float; total: float; color: tuple
    def update(self, dt):
        self.x += self.vx*dt; self.y += self.vy*dt
        self.vy += 65*dt; self.life -= dt
    def draw(self, s):
        if self.life > 0:
            pygame.draw.rect(s, self.color, (int(self.x),int(self.y),2,2))

def make_snow():
    return [Flake.new(True) for _ in range(240)]

# Stable, deliberately placed ornaments make the tree feel composed.
ornaments = []
for row, (y, spread, count) in enumerate(((225,55,5),(290,82,7),(355,112,9),(420,145,11),(480,165,12))):
    for j in range(count):
        x = CX-spread + (2*spread*j/max(1,count-1)) + random.randint(-8,8)
        yy = y + random.randint(-14,14)
        color = random.choice(((255,75,88),(255,202,91),(103,201,255),(212,139,255),(255,239,183)))
        ornaments.append((x,yy,color,random.choice((5,6,7))))

def background(t):
    gradient(canvas)
    random.seed(31)
    for i in range(150):
        x, y = random.randrange(W), random.randrange(10,390)
        tw = .55+.45*math.sin(t*1.5+i*2.1)
        c = (int(115+100*tw),int(150+90*tw),255)
        pygame.draw.rect(canvas,c,(x,y,2 if i%17==0 else 1,2 if i%17==0 else 1))
    # moon and halo
    radial(glow, 930, 120, (155,190,255), 110, .7)
    pygame.draw.circle(canvas,(222,233,255),(930,120),39)
    pygame.draw.circle(canvas,(188,207,239),(918,108),6)
    pygame.draw.circle(canvas,(188,207,239),(944,135),4)
    # layered distant mountains
    poly(canvas,(27,48,83),[(-20,470),(95,335),(190,430),(315,300),(430,430),(555,315),(680,430),(810,330),(940,435),(1040,320),(1130,440),(1130,760),(-20,760)])
    poly(canvas,(39,65,102),[(-20,510),(110,405),(225,490),(350,380),(475,500),(600,395),(735,505),(865,390),(1000,500),(1110,400),(1130,520),(1130,760),(-20,760)])
    for x,y in ((315,300),(555,315),(810,330),(1040,320),(350,380),(865,390)):
        poly(canvas,(195,216,240),((x-24,y+27),(x,y),(x+25,y+28),(x+8,y+19),(x,y+25),(x-9,y+18)))
    # pine forest silhouette
    for x in range(-20,W+40,48):
        base=570+int(8*math.sin(x*.025)); h=65+(x*13%36)
        col=(7,31,45) if x%3 else (10,43,53)
        for k in range(3):
            yy=base-h+k*22; half=19-k*4
            poly(canvas,col,((x,yy),(x-half,yy+35),(x+half,yy+35)))
        pygame.draw.rect(canvas,(30,39,52),(x-3,base-12,6,16))

def tree(t, lights):
    # tree shadow, trunk and seven overlapping, stepped boughs
    pygame.draw.ellipse(canvas,(7,17,34),(CX-230,650,460,28))
    pygame.draw.rect(canvas,(82,47,35),(CX-24,500,48,155))
    pygame.draw.rect(canvas,(129,77,48),(CX-13,505,11,139))
    for i in range(7):
        y=112+i*70; half=43+i*26
        pts=((CX,y),(CX+15,y+25),(CX+half*.58,y+60),(CX+half,y+112),
             (CX+half*.76,y+127),(CX+half*.42,y+133),(CX,y+137),
             (CX-half*.42,y+133),(CX-half*.76,y+127),(CX-half,y+112),
             (CX-half*.58,y+60),(CX-15,y+25))
        poly(canvas,((8,51,46),(10,65,53),(12,78,61),(14,86,64),(10,68,55),(9,58,50),(13,77,58))[i],pts)
        poly(canvas,(24,103,77),((CX,y+23),(CX+half*.55,y+66),(CX+half*.79,y+120),(CX,y+130),(CX-half*.79,y+120),(CX-half*.55,y+66)))
        # snow catches on branch tips
        for side in (-1,1):
            for k in range(4):
                xx=CX+side*half*(.22+k*.17); yy=y+40+k*7
                pygame.draw.rect(canvas,(196,220,241),(int(xx-8),int(yy),16,4))
                pygame.draw.rect(canvas,(235,244,252),(int(xx-4),int(yy-2),9,3))
    # flowing red ribbon
    ribbon=[]
    for y in range(170,610,5):
        width=38+(y-170)*.34
        ribbon.append((int(CX+math.sin(y*.035)*width),y))
    pygame.draw.lines(canvas,(105,25,43),False,ribbon,9)
    pygame.draw.lines(canvas,(224,55,72),False,ribbon,4)
    # lights and glassy ornaments
    for i,(x,y,c,r) in enumerate(ornaments):
        pulse=.7+.3*math.sin(t*2.5+i*1.8)
        if lights: radial(glow,x,y,c,22,pulse)
        pygame.draw.circle(canvas,tuple(int(v*.55) for v in c),(x+2,y+2),r+2)
        pygame.draw.circle(canvas,c if lights else (93,103,110),(x,y),r)
        pygame.draw.circle(canvas,(255,246,218),(x-2,y-2),2)
    for row in range(7):
        y=215+row*57; spread=38+row*25
        for j in range(10+row):
            x=CX-spread+2*spread*j/(9+row)
            yy=y+abs(x-CX)*.16+math.sin(t*1.8+j+row)*3
            c=((255,207,112),(255,95,102),(108,205,255),(255,237,183))[(j+row)%4]
            if lights:
                radial(glow,x,yy,c,12,.6)
                pygame.draw.circle(canvas,c,(int(x),int(yy)),3)
            else: pygame.draw.circle(canvas,(90,105,110),(int(x),int(yy)),2)
    # luminous five-point star
    pulse=.9+.1*math.sin(t*3)
    radial(glow,CX,90,(255,205,100),58,pulse)
    points=[]
    for i in range(10):
        a=-math.pi/2+i*math.pi/5; r=(29 if i%2==0 else 12)*pulse
        points.append((CX+math.cos(a)*r,90+math.sin(a)*r))
    poly(canvas,(255,196,75),points)
    pygame.draw.circle(canvas,(255,244,192),(CX-5,83),5)

def gifts(t):
    data=[(-178,625,86,66,(166,38,56),(255,209,117)),(-87,644,94,48,(40,92,130),(242,224,185)),(13,628,92,66,(183,112,42),(255,227,147)),(111,645,76,48,(143,39,62),(255,205,111))]
    for i,(ox,y,w,h,c,rib) in enumerate(data):
        y=int(y+math.sin(t*2+i)*2); x=CX+ox
        pygame.draw.ellipse(canvas,(8,18,32),(x-5,y+h-1,w+12,12))
        pygame.draw.rect(canvas,tuple(int(v*.65) for v in c),(x+5,y+9,w,h))
        pygame.draw.rect(canvas,c,(x,y,w,h))
        pygame.draw.rect(canvas,tuple(min(255,v+35) for v in c),(x,y,w,7))
        pygame.draw.rect(canvas,rib,(x+w*.43,y,9,h))
        pygame.draw.rect(canvas,rib,(x,y+20,w,7))
        pygame.draw.ellipse(canvas,rib,(x+w*.30-8,y-12,23,17))
        pygame.draw.ellipse(canvas,rib,(x+w*.51,y-12,23,17))
        pygame.draw.rect(canvas,(255,242,197),(x+w*.44,y-7,9,10))

def ground():
    pygame.draw.rect(canvas,(177,202,232),(0,690,W,70))
    pygame.draw.rect(canvas,(222,235,250),(0,690,W,7))
    for x in range(0,W,4):
        y=700+int(8*math.sin(x*.021)+4*math.sin(x*.057))
        pygame.draw.line(canvas,(204,222,244),(x,y),(x,H))
    for i in range(100):
        x=(i*83)%W; y=710+(i*29)%45
        pygame.draw.rect(canvas,(241,247,255),(x,y,2,2))

def burst(x,y,items):
    palette=((255,215,115),(255,246,210),(255,110,112),(151,218,255))
    for _ in range(100):
        a=random.random()*math.tau; speed=random.uniform(45,230); life=random.uniform(.7,1.8)
        items.append(Spark(x,y,math.cos(a)*speed,math.sin(a)*speed,life,life,random.choice(palette)))

def main():
    snow=make_snow(); sparks=[]; snowfall=True; lights=True; t=0
    font=pygame.font.SysFont("consolas",15)
    running=True
    while running:
        dt=min(clock.tick(FPS)/1000,.04); t+=dt
        for e in pygame.event.get():
            if e.type==pygame.QUIT: running=False
            elif e.type==pygame.VIDEORESIZE: screen=pygame.display.set_mode(e.size,pygame.RESIZABLE)
            elif e.type==pygame.KEYDOWN:
                if e.key==pygame.K_ESCAPE: running=False
                elif e.key==pygame.K_SPACE: snowfall=not snowfall
                elif e.key==pygame.K_l: lights=not lights
                elif e.key==pygame.K_r: snow=make_snow(); sparks.clear(); t=0
            elif e.type==pygame.MOUSEBUTTONDOWN and e.button==1:
                sw,sh=screen.get_size()
                burst(e.pos[0]*W/sw,e.pos[1]*H/sh,sparks)
        canvas.fill((7,14,40)); glow.fill((0,0,0,0)); particles.fill((0,0,0,0))
        background(t); ground(); tree(t,lights); gifts(t)
        canvas.blit(glow,(0,0),special_flags=pygame.BLEND_RGBA_ADD)
        if snowfall:
            for f in snow: f.update(t,dt); f.draw(canvas)
        for p in sparks[:]:
            p.update(dt)
            if p.life<=0: sparks.remove(p)
            else: p.draw(particles)
        canvas.blit(particles,(0,0))
        # restrained dark vignette
        for i in range(14):
            pygame.draw.rect(canvas,(5,10,27),(i*5,i*4,W-i*10,H-i*8),2)
        hint=font.render("SPACE  SNOW     L  LIGHTS     CLICK  MAGIC     R  RESET     ESC  QUIT",True,(145,169,204))
        canvas.blit(hint,(18,H-28))
        sw,sh=screen.get_size()
        screen.blit(pygame.transform.scale(canvas,(sw,sh)),(0,0))
        pygame.display.flip()
    pygame.quit(); sys.exit()

if __name__=="__main__": main()
