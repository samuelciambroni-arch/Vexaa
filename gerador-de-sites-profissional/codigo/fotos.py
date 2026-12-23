import sys
from playwright.sync_api import sync_playwright as PW
import cv2,numpy as np
w,h=(1280,760) if sys.argv[1]=='d' else (384,700)
with PW() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.3,has_touch=sys.argv[1]!='d');er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
    g.goto('file:///CAMINHO/previa.html');g.wait_for_timeout(500);I=[]
    for a in sys.argv[2:]:
        if a[0]=='!': g.evaluate(a[1:]);g.wait_for_timeout(1500)
        elif a[0]=='#' or (a[0]=='.' and not a[1].isdigit()):
            i,_,o=a.partition('+');g.evaluate(f"document.documentElement.style.scrollBehavior='auto';scrollTo(0,document.querySelector('{i}').getBoundingClientRect().top+scrollY+{o or 0})")
        else: g.evaluate(f"document.documentElement.style.scrollBehavior='auto';scrollTo(0,{a}/4*(hist.offsetHeight-esc.offsetHeight))");g.wait_for_timeout(60);g.evaluate('__salta()')
        g.wait_for_timeout(160);I.append(cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=88),np.uint8),1))
    print('desborde',g.evaluate('document.documentElement.scrollWidth-innerWidth'),er);b.close()
sep=np.full((I[0].shape[0],8,3),128,np.uint8);o=[]
for i in I:o+=[i,sep]
cv2.imwrite('S.jpg',np.hstack(o))
