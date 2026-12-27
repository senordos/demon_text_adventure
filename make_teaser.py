from PIL import Image, ImageDraw, ImageFont, ImageOps
import math

W,H=360,640
font='/System/Library/Fonts/Supplemental/Georgia.ttf'
bold='/System/Library/Fonts/Supplemental/Georgia Bold.ttf'
normal=ImageFont.truetype(font,22)
small=ImageFont.truetype(font,19)
heading=ImageFont.truetype(bold,25)
lines=[('Coming soon',heading),('',normal),('',normal),('35 years in the making',normal),('',normal),('',normal),('A Christian Timms and',normal),('Andrew Davies game',normal),('',normal),('',normal),('A kidnapped princess.',normal),('A villainous villain.',normal),('',normal),('One hundred gold pieces, a sword,',small),('a glass of wine and a touch of whisky.',small),('',normal),('Starring, in alphabetical order',small),('so as not to cause arguments:',small),('',normal),('Andrew',normal),('Becky',normal),('Christian',normal),('Claire',normal),('Jade',normal),('Laura',normal),('Mark',normal),('Rob',normal),('',normal),('And introducing',normal),('Sylvester and Ringo',normal)]
spacing=39
canvas=Image.new('RGB',(W,H),(15,19,25))
face=ImageOps.grayscale(Image.open('games/demon/assets/reference_assets/old/retro/Demon-front.jpeg'))
face=ImageOps.fit(face,(W-36,H-36),method=Image.Resampling.LANCZOS)
face=ImageOps.colorize(face,black=(15,19,25),white=(63,65,66))
canvas.paste(face,(18,18))
d=ImageDraw.Draw(canvas)
for x in [12,16,343,347]: d.line((x,14,x,H-15),fill=(83,57,48),width=1)
for y in [13,17,H-18,H-14]: d.line((12,y,W-13,y),fill=(83,57,48),width=1)
manual=ImageOps.exif_transpose(Image.open('games/demon/assets/original-manual/manual_1.jpeg'))
# The original cover's hand-lettered title, isolated from the creator credit.
logo=manual.crop((270,390,2650,950)).convert('RGB')
logo.thumbnail((315,100),Image.Resampling.LANCZOS)
frames=[]
fps=10
duration=45
for i in range(duration*fps):
    t=i/fps
    frame=canvas.copy()
    text_layer=Image.new('RGBA',(W,H),(0,0,0,0))
    draw=ImageDraw.Draw(text_layer)
    offset=H-35-t*43
    for j,(s,f) in enumerate(lines):
        y=offset+j*spacing
        if -40<y<H+10:
            draw.text((W/2,y),s,font=f,anchor='mt',fill=(233,220,186,255),stroke_width=0)
    frame.paste(text_layer.crop ( (18, 19, W-18, H-19) ),(18,19),text_layer.crop((18,19,W-18,H-19)))
    # Fade credits into the original cover title.
    if t>=40:
        a=min(1,(t-40)/1.5)
        frame=Image.blend(frame,canvas,a)
        if t>=41.5:
            a=min(1,(t-41.5)/1.5)
            title=canvas.copy()
            title.paste(logo,((W-logo.width)//2,(H-logo.height)//2))
            frame=Image.blend(frame,title,a)
    frames.append(frame.quantize(colors=64,method=Image.Quantize.MEDIANCUT))
frames[0].save('demon-coming-soon.gif',save_all=True,append_images=frames[1:],duration=100,loop=0,optimize=True,disposal=2)
