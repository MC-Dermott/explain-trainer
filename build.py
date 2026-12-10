#!/usr/bin/env python3
"""Build the single-file trainer: inlines src/data_*.js into src/template.html -> index.html.
Edit the questions in src/data_<course>.js (higher, n5, ah), then run:  python3 build.py
A new course = a new src/data_<key>.js that sets COURSES.<key>={name,short,idp,topics,alt,raw}.
Course order on the page follows ORDER below."""
import os,re,sys
ORDER=['n5','higher','ah']
here=os.path.dirname(os.path.abspath(__file__))
t=open(os.path.join(here,'src','template.html'),encoding='utf-8').read()
parts=[]
for k in ORDER:
    p=os.path.join(here,'src','data_%s.js'%k)
    if os.path.exists(p): parts.append(open(p,encoding='utf-8').read())
pio=open(os.path.join(here,'src','progress_io.js'),encoding='utf-8').read()
t=t.replace('/*__PROGIO__*/',pio).replace('/*__DATA__*/','\n'.join(parts))
data='\n'.join(parts)
open(os.path.join(here,'index.html'),'w',encoding='utf-8').write(t)
print('built index.html (%d KB) from %d course file(s)'%(len(t)//1024,len(parts)))
# flashcards page: same data and the same stylesheet
style=re.search(r'<style>(.*?)</style>',t,re.S).group(1)
f=open(os.path.join(here,'src','flash_template.html'),encoding='utf-8').read()
f=f.replace('/*__PROGIO__*/',pio).replace('/*__STYLE__*/',style).replace('/*__DATA__*/',data)
open(os.path.join(here,'flashcards.html'),'w',encoding='utf-8').write(f)
print('built flashcards.html (%d KB)'%(len(f)//1024))
# open-ended trainer page
ex=open(os.path.join(here,'src','open_extra.js'),encoding='utf-8').read()
o=open(os.path.join(here,'src','open_template.html'),encoding='utf-8').read()
o=o.replace('/*__PROGIO__*/',pio).replace('/*__STYLE__*/',style).replace('/*__DATA__*/',data).replace('/*__EXTRA__*/',ex)
open(os.path.join(here,'openended.html'),'w',encoding='utf-8').write(o)
print('built openended.html (%d KB)'%(len(o)//1024))
# mark-the-answer page
m=open(os.path.join(here,'src','markit_template.html'),encoding='utf-8').read()
m=m.replace('/*__PROGIO__*/',pio).replace('/*__STYLE__*/',style).replace('/*__DATA__*/',data)
open(os.path.join(here,'markit.html'),'w',encoding='utf-8').write(m)
print('built markit.html (%d KB)'%(len(m)//1024))
