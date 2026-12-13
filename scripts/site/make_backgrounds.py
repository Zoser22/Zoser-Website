import random, sys
from PIL import Image, ImageDraw, ImageFilter
W,H=720,600
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
SPEC={
 'liprone':      dict(seed=3, wall=('#F7E3D2','#EFCDB4'), acc=['#B3262E','#E58A5A','#F2B880','#8E1E24'], kids=True),
 'kids-appetite':dict(seed=5, wall=('#FBE6DA','#F4CDBA'), acc=['#E8559A','#F6B44A','#F08C5A','#FFD27A'], kids=True),
 'kids-daily-vit-sleep':dict(seed=7, wall=('#F6E6DA','#E9D3C6'), acc=['#6FA8DC','#F2B66B','#E9896A','#A9C9EC'], kids=True),
 'melatonin':    dict(seed=11,wall=('#EFDCCB','#DCC0AA'), acc=['#3A4A86','#8C6FB8','#E7A35A','#C98A5C'], kids=False),
 'eye-daily-vit':dict(seed=13,wall=('#F3E2D2','#E3C9B2'), acc=['#2F7FB8','#E59A4A','#7FB6D8','#C47A4A'], kids=False),
 'double-care':  dict(seed=17,wall=('#F5E8DA','#E6D2BE'), acc=['#D9A46B','#E4A869','#D88A5A','#C98F6A'], kids=False),
 'selenium-daily-vit':dict(seed=19,wall=('#F4E4D4','#E2C8B0'), acc=['#2B9BB8','#F0A24C','#C9773E','#7CC2D2'], kids=False),
}
def scene(key,s):
    rnd=random.Random(s['seed'])
    im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
    a,b=hexc(s['wall'][0]),hexc(s['wall'][1])
    for y in range(H): d.line([(0,y),(W,y)],fill=lerp(a,b,y/H))
    # window glow
    glow=Image.new('L',(W,H),0); gd=ImageDraw.Draw(glow)
    gx=rnd.choice([0.18,0.78])*W; gd.ellipse([gx-260,-200,gx+260,260],fill=170)
    im=Image.composite(Image.new('RGB',(W,H),(255,248,238)),im,glow.filter(ImageFilter.GaussianBlur(90)))
    d=ImageDraw.Draw(im)
    pal=[hexc(c) for c in s['acc']]+[(255,250,244),(232,210,190),(214,180,150),(246,236,224)]
    # shelves with products
    shelf_y=[150,330]
    for sy in shelf_y:
        x=-20
        while x<W+20:
            w=rnd.randint(28,64); h=rnd.randint(55,110)
            c=rnd.choice(pal); c=lerp(c,(250,238,226),rnd.uniform(.04,.3))
            r=rnd.random()
            if r<.45: d.rounded_rectangle([x,sy-h,x+w,sy],radius=4,fill=c)
            else:
                d.rounded_rectangle([x+w*.15,sy-h,x+w*.85,sy],radius=10,fill=c)
                d.rectangle([x+w*.3,sy-h-14,x+w*.7,sy-h+2],fill=lerp(c,(255,255,255),.5))
            x+=w+rnd.randint(6,22)
        d.rectangle([0,sy,W,sy+10],fill=(255,251,246)); d.rectangle([0,sy+10,W,sy+16],fill=lerp(b,(120,80,50),.25))
    im=im.filter(ImageFilter.GaussianBlur(13))
    # counter / table surface
    top=int(H*.74)
    surf=Image.new('RGB',(W,H-top)); sd=ImageDraw.Draw(surf)
    c1,c2=(255,252,248),(240,226,212)
    for y in range(H-top): sd.line([(0,y),(W,y)],fill=lerp(c1,c2,y/(H-top)))
    im.paste(surf,(0,top))
    d=ImageDraw.Draw(im); d.line([(0,top),(W,top)],fill=(255,255,255),width=2)
    sh=Image.new('L',(W,H),0); ImageDraw.Draw(sh).rectangle([0,top-26,W,top],fill=60)
    im=Image.composite(Image.new('RGB',(W,H),(150,105,70)),im,sh.filter(ImageFilter.GaussianBlur(10)))
    d=ImageDraw.Draw(im); d.rectangle([0,top,W,top+1],fill=(255,255,255))
    # soft vignette of surface edge
    im=im.filter(ImageFilter.GaussianBlur(1.2))
    # light warm overlay to keep brand tone
    im=Image.blend(im,Image.new('RGB',(W,H),(251,239,226)),.12)
    return im
out=sys.argv[1]
for k,s in SPEC.items():
    scene(k,s).save(f'{out}/bg-{k}.webp','WEBP',quality=62,method=6)
print('ok')
