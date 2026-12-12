from pathlib import Path
from PIL import Image, ImageOps
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

out=Path('outputs/03-RewindTrail-motion-storyboard.pdf')
W,H=960,600
c=canvas.Canvas(str(out),pagesize=(W,H),pageCompression=1)
c.setTitle('RewindTrail | Motion storyboard')
c.setAuthor('RewindTrail design study')
for name in ('Baskervville','Barlow','BarlowSemi','Plex'):
    pdfmetrics.registerFont(TTFont(name,'work/'+name+'.ttf'))
PAPER='#F6F3EB'; INK='#192421'; RED='#B73E2C'; GREEN='#246256'; AMBER='#775516'
MUTE='#52605A'; RULE='#C8CDC1'; DARK='#23322E'; WHITE='#FFFFFF'; LIGHT='#CDD6C8'
def col(s): return HexColor(s)
def box(x,y,w,h,fill,stroke=None,lw=1):
    c.setFillColor(col(fill)); c.setStrokeColor(col(stroke or fill)); c.setLineWidth(lw)
    c.rect(x,H-y-h,w,h,fill=1,stroke=bool(stroke))
def line(x,y,x2,y2,color=RULE,lw=1,dash=None):
    c.saveState();c.setStrokeColor(col(color));c.setLineWidth(lw)
    if dash: c.setDash(dash)
    c.line(x,H-y,x2,H-y2);c.restoreState()
def txt(x,y,t,size=15,font='Barlow',color=INK):
    c.setFont(font,size);c.setFillColor(col(color));c.drawString(x,H-y,t)
def right(x,y,t,size=10,font='Plex',color=MUTE):
    c.setFont(font,size);c.setFillColor(col(color));c.drawRightString(x,H-y,t)
def para(x,y,s,width,size=15,leading=19,font='Barlow',color=INK):
    for i,row in enumerate(simpleSplit(s,font,size,width)):txt(x,y+i*leading,row,size,font,color)
def label(x,y,t,color=MUTE,size=9):txt(x,y,t,size,'Plex',color)
def pic(src,x,y,w,h,centering=(.5,.5),chrome=False):
    with Image.open(src) as im:
        if chrome: im=im.crop((0,int(.102*im.height),im.width,im.height))
        image=ImageOps.fit(im,(int(w*2),int(h*2)),centering=centering).convert('RGB')
        c.drawImage(ImageReader(image),x,H-y-h,w,h)
def mark(x,y,s,color):
    c.saveState(); c.translate(x,H-y); c.scale(s/32,-s/32)
    c.setStrokeColor(col(color));c.setLineWidth(3.5);c.setLineCap(1)
    a=c.beginPath();a.moveTo(30,24);a.lineTo(12,24);a.curveTo(-1,24,-1,5,12,5);a.curveTo(25,5,25,20,14,20);a.curveTo(7,20,7,10,13,10);a.curveTo(18,10,18,15,14,15);c.drawPath(a);c.restoreState()
def header(n,section,dark=False):
    bg=DARK if dark else PAPER;fg=PAPER if dark else INK; dim=LIGHT if dark else MUTE
    box(0,0,W,H,bg);mark(31,16,23,fg);txt(61,35,'RewindTrail',18,'BarlowSemi',fg)
    label(186,33,'MOTION STORYBOARD',dim);right(927,33,section,10,'Plex',dim)
    line(32,50,928,50,'#51615A' if dark else RULE)
    line(32,562,928,562,'#51615A' if dark else RULE)
    label(32,582,'FACTORY QUALITY & CHANGEOVERS',dim);right(927,582,f'{n:02d} / 06',9,'Plex',dim)
def pg():c.showPage()
def dot(x,y,r,fill,stroke=None):
    c.setFillColor(col(fill));c.setStrokeColor(col(stroke or fill));c.circle(x,H-y,r,fill=1,stroke=bool(stroke))
def pill(x,y,s,bg,fg,height=21):
    w=pdfmetrics.stringWidth(s,'BarlowSemi',11)+20;box(x,y,w,height,bg);txt(x+10,y+14.5,s,11,'BarlowSemi',fg)
def mini_ruler(x,y,w,maxval,pct,reverse=False):
    line(x,y,x+w,y,INK,1)
    for i in range(21):
        a=x+w*i/20;line(a,y,a,y+(9 if i%5==0 else 4),MUTE,.7)
    label(x,y+23,str(maxval)+' m' if reverse else '0',size=8)
    right(x+w,y+23,'0' if reverse else str(maxval)+' m',8,'Plex')
    mx=x+w*pct;line(mx,y-12,mx,y+10,RED,2.5)
# 1 | Cover
header(1,'ART DIRECTION / RECOMMENDED')
pic('work/material.png',416,67,512,473,(.64,.51))
label(32,96,'DIRECTION 01   /   MATERIAL STUDY',RED,10)
txt(30,180,'The light',64,'Baskervville');txt(30,244,'table.',64,'Baskervville')
para(33,292,'Trace each splice through every rewind and slit.',348,26,29,'BarlowSemi')
para(34,374,'A strip of red tape catches the light. Follow that mark from a physical web to a customer rule and the person who can sign the finding.',337,18,23)
line(34,469,370,469)
label(34,493,'CASE RT-017   /   DEMO · SIMULATED DATA',size=9)
para(34,519,'Three daughter rolls. Two known delivery ends. One open question.',342,15,18)
pg()
# 2 | Source study
header(2,'REFERENCE / TERMINAL INDUSTRIES')
txt(31,106,'What changes as the buyer scrolls',40,'Baskervville')
specs=[(6,'00:06','Introduce the physical object.','A side-on truck makes the operating environment instantly legible. Open RewindTrail on the wound edge of real-looking film.'),
       (19,'00:19','Change the way the object is seen.','Terminal turns a yard into wireframe. Keep the splice registered while our physical scene becomes a measured drawing.'),
       (50,'00:50','Let evidence hold the frame.','Aerial footage carries technical overlays beside readable copy. Pair a source ticket with the coordinate it supports.'),
       (70,'01:10','Let the buyer steer sideways.','A visible next panel, named tabs and arrows make the product rail navigable. Expose all four RewindTrail offers.')]
for i,(sec,ts,title,body) in enumerate(specs):
    x=32+(i%2)*458;y=135+(i//2)*194
    pic(f'work/terminal-{sec}.jpg',x,y,197,124,chrome=True)
    label(x+209,y+12,ts,RED)
    para(x+209,y+38,title,217,17,18,'BarlowSemi')
    para(x+209,y+84,body,215,13,15,'Barlow',MUTE)
    line(x,y+160,x+434,y+160)
txt(32,540,'Frames from the supplied Terminal Industries recording. Observations are tied to the visible states.',13,'Barlow',MUTE)
c.linkURL('https://terminal-industries.com/',(31,H-547,610,H-523),relative=0)
pg()
# 3 | Hero storyboard
header(3,'DIRECTION 01 / SCROLL SEQUENCE')
txt(32,106,'Keep the red mark in sight.',43,'Baskervville')
txt(34,138,'Four frames for the first motion proof. The source and customer rule remain inspectable at every stop.',17)
xv=[32,260,488,716];cw=211;y=173;ch=171
for j,x in enumerate(xv):box(x,y,cw,ch,'#E8E8DC')
pic('work/material.png',32,y,cw,ch,(.5,.73))
# source sheet
box(274,189,182,131,'#FFFDF6',RULE);label(284,211,'T17 v2 / M17 v1',RED,8)
txt(284,240,'Parent P17',21,'Baskervville');label(284,258,'S1 AT 160 m / HEAD')
mini_ruler(284,280,153,1000,.16)
# coordinate changes
label(502,197,'960 m RETAINED',MUTE,8)
txt(502,223,'First rewind',14,'BarlowSemi');mini_ruler(502,241,180,960,.875)
txt(502,288,'Second rewind',14,'BarlowSemi');mini_ruler(502,306,180,960,.125)
# daughter labels
for j,(r,t,fc) in enumerate([('A','Restricted',RED),('B','Outside this rule',GREEN),('C','Unresolved',AMBER)]):
    yy=201+j*39;box(730,yy-12,20,20,fc);txt(737,yy+3,r,11,'Plex',WHITE);txt(761,yy+4,t,16,'BarlowSemi',INK)
    line(730,yy+17,912,yy+17)
label(730,328,'REVIEW REQUIRED',size=8)
caps=[('00–02 s','Find the splice.','One grazing reflection catches the tape. The headline and both actions are already visible.'),
('02–05 s','Fix the origin.','Match-cut from the physical mark to its parent ticket. The original head establishes zero.'),
('05–08 s','Follow the rewinds.','Remove 40 m from the head. The two verified reversals read 840 m, then 120 m.'),
('08–12 s','Open the finding.','A and B have known delivery ends. Select C to open its missing orientation field.')]
for x,(tm,title,body) in zip(xv,caps):
    label(x,374,tm,RED);txt(x,403,title,20,'BarlowSemi');para(x,431,body,203,15,19)
line(32,509,927,509);txt(32,535,'Manual stepping and a still sequence carry the same information. Scroll or replay cannot approve a finding.',15,'Barlow',MUTE)
pg()
# 4 | Workbench storyboard
header(4,'DIRECTION 02 / PRODUCT-LED')
txt(31,105,'The review desk',43,'Baskervville')
txt(32,138,'A compact, credible alternative hero. Use it as the opening screen of the self-guided demo.',17)
box(32,167,896,327,'#FFFDF7',RULE);box(32,167,896,47,INK)
txt(46,197,'Splice Disposition',20,'BarlowSemi',PAPER);label(286,195,'CASE RT-017',LIGHT)
right(912,196,'DEMO · SIMULATED DATA',10,'Plex',PAPER)
box(33,215,202,278,'#E9ECE2');label(47,240,'SHIPMENT QUEUE',MUTE)
for i,(roll,subtitle) in enumerate([('A','AL v4 · delivery end known'),('B','BE v2 · delivery end known'),('C','AL v4 · direction missing')]):
    yy=255+i*69
    if i==2:box(42,yy-2,184,60,'#FFFAEA','#C4A777')
    txt(52,yy+19,'Daughter '+roll,17,'BarlowSemi');txt(52,yy+40,subtitle,12)
line(235,215,235,493)
label(251,240,'SOURCE / DELIVERY TAG DC v1',MUTE)
txt(250,274,'Which end was delivered?',24,'Baskervville')
box(251,289,342,98,'#F3F1E7',RULE)
label(264,310,'SL17 / DAUGHTER C',MUTE,8)
txt(264,336,'Wound length',14);txt(443,336,'960 m',14,'Plex')
line(264,348,578,348)
txt(264,372,'Delivery-end mark',14);txt(443,372,'[blank]',14,'Plex',AMBER)
txt(251,415,'Possible readings',15,'BarlowSemi');txt(251,441,'120 m  /  840 m',21,'Plex')
txt(251,468,'Rule AL v4 prohibits the first 150 m.',14)
line(612,215,612,493)
label(628,240,'DECISION HISTORY',MUTE)
txt(628,273,'Direction unresolved',20,'BarlowSemi',AMBER)
para(628,302,'Both delivery ends are possible. Request the marked delivery ticket from the genealogy lead.',276,16,20)
line(628,359,907,359);label(628,382,'ASSIGNED / MIRA SHAH',MUTE,9)
txt(628,407,'Shipment quality reviewer',14)
pill(628,433,'Keep unresolved',INK,PAPER,24)
txt(32,532,'The source panel and a missing field carry the visual interest. Scrolling never supplies the missing evidence.',16,'Barlow',MUTE)
pg()
# 5 | data axis
header(5,'DIRECTION 03 / INTERACTIVE DATA',True)
txt(31,106,'Three delivery ends',44,'Baskervville',PAPER)
para(34,142,'One full-width splice is inherited by all three lanes. Each customer measures the prohibited region from the delivery end.',795,18,20,'Barlow',PAPER)
label(32,206,'DAUGHTER / RULE',LIGHT);label(254,206,'DISTANCE FROM DELIVERY END  /  METRES',LIGHT);right(924,206,'REVIEW FINDING',9,'Plex',LIGHT)
sx=254;sw=434
for j,(r,lim,status,note) in enumerate([('A / AL v4',150,'Restricted','120 m inside 150 m'),('B / BE v2',100,'Outside this rule','120 m outside 100 m'),('C / AL v4',150,'Unresolved','120 m or 840 m')]):
    yy=250+j*81;line(32,yy-26,925,yy-26,'#52625B')
    txt(32,yy+8,r,20,'Plex',PAPER)
    box(sx,yy-8,sw,16,'#3C4C45');box(sx,yy-8,sw*lim/960,16,'#A56B5C')
    for tick in range(9):
        x=sx+tick*sw/8;line(x,yy+10,x,yy+15,'#91A094',.7)
    px=sx+sw*.125
    if j==2:
        for pos in [.125,.875]:
            xx=sx+pos*sw;line(xx,yy-15,xx,yy+9,'#F6CC7C',2,[3,2]);dot(xx,yy-17,3,DARK,'#F6CC7C')
    else:line(px,yy-16,px,yy+10,'#FFF6EA',2);dot(px,yy-17,3,'#FFF6EA')
    label(sx,yy+29,'0',LIGHT,8);right(sx+sw,yy+29,'960 m',8,'Plex',LIGHT)
    txt(721,yy+1,status,19,'BarlowSemi',PAPER);txt(721,yy+22,note,14,'Barlow',LIGHT)
line(32,466,925,466,'#52625B')
box(32,485,14,9,'#A56B5C');label(55,494,'PROHIBITED INTERVAL',LIGHT)
line(294,481,294,496,'#FFF6EA',2);label(305,494,'CONFIRMED SPLICE',LIGHT)
line(519,481,519,496,'#F6CC7C',2,[3,2]);label(532,494,'POSSIBLE POSITION',LIGHT)
label(32,535,'CASE RT-017   /   DEMO · SIMULATED DATA',LIGHT)
pg()
# 6 | mobile proof and acceptance
header(6,'HANDOFF / NEXT DESIGN STEP')
txt(32,105,'Approve one sequence before the build.',40,'Baskervville')
txt(34,142,'Motion proof  ·  Desktop 1440 px  /  Mobile 390 px  /  Reduced motion',17)
box(45,167,209,372,INK);box(52,174,195,358,'#FFFCF5')
label(65,198,'REWINDTRAIL / RT-017',MUTE,8)
txt(65,224,'Daughter C',21,'Baskervville')
label(65,243,'DEMO · SIMULATED DATA',RED,7.8)
line(65,257,232,257)
label(65,278,'SOURCE / DC v1',MUTE,8)
txt(65,303,'Delivery-end mark',15,'BarlowSemi')
box(65,314,166,38,'#EEEBDD');txt(77,339,'[blank]',13,'Plex',AMBER)
label(65,376,'POSSIBLE COORDINATES',MUTE,8)
txt(65,401,'120 m / 840 m',16,'Plex')
txt(65,432,'Unresolved',16,'BarlowSemi',AMBER)
txt(65,452,'Request a marked ticket.',13)
pill(65,476,'Keep unresolved',INK,PAPER,24)
label(298,197,'NEXT ARTIFACT',RED)
txt(298,234,'A 12-second Figma motion proof',29,'BarlowSemi')
para(298,265,'Use one approved case for the material shot, ruler, lane comparison and source drawer. Deliver four keyframes, a manual step-through and two complete mobile stills.',597,18,23)
line(298,334,927,334)
label(298,363,'REVIEW WITH A SLITTER ENGINEER AND SHIPMENT REVIEWER',MUTE,9)
for i,t in enumerate(['Can they trace 120 m back to the original ticket and both rewinds?',
                      'Can they explain why A is restricted, B passes this rule and C stays open?',
                      'Can they name who approves shipment and find the paid-pilot action?']):
    yy=392+i*34;dot(302,yy-4,2.5,RED);txt(316,yy,t,16)
line(298,478,927,478)
para(298,504,'After approval, commission production imagery, lock the logo and favicon, and design the four product pages around their own evidence views.',610,15,19,'Barlow',MUTE)
pg();c.save()
